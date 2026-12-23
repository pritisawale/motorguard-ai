import assert from 'node:assert/strict'
import { once } from 'node:events'
import test from 'node:test'
import mongoose from 'mongoose'
import app from '../src/app.js'
import Motor from '../src/models/Motor.js'
import Alert from '../src/models/Alert.js'
import Prediction from '../src/models/Prediction.js'
import MaintenanceRecord from '../src/models/MaintenanceRecord.js'
import { classifyConnectionError } from '../src/config/db.js'
import { evaluateMotorRules } from '../src/utils/predictionRules.js'
import { createPredictionAlert } from '../src/services/predictionAlertService.js'

test('models validate expected records without a database connection', async () => {
  const motor = new Motor({
    Motor_ID: 'MTR-TEST',
    name: 'Test Motor',
    Temperature: 60,
    Vibration: 1.2,
    RPM: 1800,
    Voltage: 415,
    Current: 20,
    Health: 95
  })
  assert.equal(await motor.validate().then(() => true), true)

  const invalidMotor = new Motor({ ...motor.toObject(), Health: 101 })
  await assert.rejects(invalidMotor.validate())

  const alert = new Alert({
    motorId: 'MTR-TEST',
    severity: 'High',
    type: 'Vibration Spike',
    description: 'Test alert'
  })
  assert.equal(await alert.validate().then(() => true), true)

  const invalidPrediction = new Prediction({
    motorId: 'MTR-TEST',
    source: 'trained-model',
    riskLevel: 'Low',
    recommendation: 'Test'
  })
  await assert.rejects(invalidPrediction.validate())

  const maintenance = new MaintenanceRecord({
    motorId: 'MTR-TEST',
    type: 'Inspection',
    priority: 'Medium',
    scheduledDate: '2026-11-01'
  })
  assert.equal(await maintenance.validate().then(() => true), true)
})

test('rule-based assessment is labeled and does not report ML metrics', () => {
  const result = evaluateMotorRules({ Temperature: 92, Vibration: 7.2, Health: 38 })
  assert.equal(result.riskLevel, 'Critical')
  assert.equal(result.findings.length, 3)
  assert.equal('confidence' in result, false)
  assert.equal('failureProbability' in result, false)
  assert.equal('rulDays' in result, false)
})

test('ML failure alerts persist prediction details once and skip non-qualifying predictions', async () => {
  const storedAlerts = new Map()
  const originalFindOne = Alert.findOne
  const originalCreate = Alert.create
  Alert.findOne = async ({ sourcePredictionId }) => storedAlerts.get(String(sourcePredictionId)) || null
  Alert.create = async (record) => {
    const alert = new Alert(record)
    await alert.validate()
    storedAlerts.set(String(record.sourcePredictionId), alert)
    return alert
  }

  const evaluatedAt = new Date('2026-12-22T08:00:00.000Z')
  const prediction = new Prediction({
    _id: new mongoose.Types.ObjectId(),
    motorId: 'M001',
    motorName: 'Motor 001',
    source: 'uci-ai4i-2020-rf',
    riskLevel: 'Critical',
    failureProbability: 0.5913,
    decisionThreshold: 0.1903,
    predictedStatus: 'Failure',
    recommendation: 'Arrange an inspection.',
    evaluatedAt
  })
  let createCalls = 0
  const createAlert = Alert.create
  Alert.create = async (record) => {
    createCalls += 1
    return createAlert(record)
  }

  try {
    const alert = await createPredictionAlert(prediction)
    const duplicate = await createPredictionAlert(prediction)

    assert.equal(createCalls, 1)
    assert.equal(duplicate._id.toString(), alert._id.toString())
    assert.equal(alert.motorId, 'M001')
    assert.equal(alert.value, 59.13)
    assert.equal(alert.threshold, 19.03)
    assert.equal(alert.severity, 'Critical')
    assert.equal(alert.status, 'Active')
    assert.equal(alert.occurredAt.toISOString(), evaluatedAt.toISOString())
    assert.equal(alert.sourcePredictionId.toString(), prediction._id.toString())

    const belowThreshold = new Prediction({
      ...prediction.toObject(),
      _id: new mongoose.Types.ObjectId(),
      failureProbability: 0.19
    })
    assert.equal(await createPredictionAlert(belowThreshold), null)

    const noFailure = new Prediction({
      ...prediction.toObject(),
      _id: new mongoose.Types.ObjectId(),
      predictedStatus: 'No Failure'
    })
    assert.equal(await createPredictionAlert(noFailure), null)
  } finally {
    Alert.findOne = originalFindOne
    Alert.create = originalCreate
  }
})

test('database connection diagnostics classify nested DNS, network, and authentication failures', () => {
  assert.equal(classifyConnectionError({
    name: 'MongooseServerSelectionError',
    reason: { servers: new Map([['atlas', { error: { name: 'MongoNetworkError', message: 'TLS handshake failed' } }]]) }
  }), 'network')
  assert.equal(classifyConnectionError({
    reason: { servers: new Map([['atlas', { error: { name: 'MongoServerError', code: 18 } }]]) }
  }), 'authentication')
  assert.equal(classifyConnectionError({ name: 'Error', message: 'querySrv ECONNREFUSED' }), 'dns')
})

test('HTTP health and validation responses reflect the actual database state', async () => {
  const server = app.listen(0)
  await once(server, 'listening')
  const address = server.address()
  const baseUrl = `http://127.0.0.1:${address.port}`

  try {
    const health = await fetch(`${baseUrl}/api/health`)
    assert.equal(health.status, 200)
    assert.equal((await health.json()).success, true)

    const dbHealth = await fetch(`${baseUrl}/api/health/db`)
    const dbHealthPayload = await dbHealth.json()
    const databaseConnected = mongoose.connection.readyState === 1
    assert.equal(dbHealth.status, databaseConnected ? 200 : 503)
    assert.equal(dbHealthPayload.success, databaseConnected)

    const invalidCreate = await fetch(`${baseUrl}/api/motors`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ Motor_ID: 'MTR-TEST' })
    })
    assert.equal(invalidCreate.status, 400)
    assert.equal((await invalidCreate.json()).success, false)

    const invalidPagination = await fetch(`${baseUrl}/api/motors?page=0`)
    assert.equal(invalidPagination.status, 400)
    assert.equal((await invalidPagination.json()).success, false)

    const unknown = await fetch(`${baseUrl}/api/not-a-route`)
    assert.equal(unknown.status, 404)
    assert.equal((await unknown.json()).success, false)
  } finally {
    await new Promise((resolve, reject) => server.close((error) => error ? reject(error) : resolve()))
  }
})

test('resource routes are registered and CORS permits frontend requests', async () => {
  const originalBufferTimeout = mongoose.get('bufferTimeoutMS')
  mongoose.set('bufferTimeoutMS', 50)

  const server = app.listen(0)
  await once(server, 'listening')
  const address = server.address()
  const baseUrl = `http://127.0.0.1:${address.port}`

  try {
    const preflight = await fetch(`${baseUrl}/api/motors`, {
      method: 'OPTIONS',
      headers: {
        Origin: 'http://localhost:5173',
        'Access-Control-Request-Method': 'PATCH'
      }
    })

    assert.equal(preflight.status, 204)
    assert.equal(preflight.headers.get('access-control-allow-origin'), '*')

    const routes = ['/api/motors', '/api/predictions', '/api/alerts', '/api/maintenance']
    const responses = await Promise.all(routes.map((route) => fetch(`${baseUrl}${route}`)))
    const expectedStatus = mongoose.connection.readyState === 1 ? 200 : 503
    for (const response of responses) {
      assert.equal(response.status, expectedStatus)
      const payload = await response.json()
      assert.equal(payload.success, expectedStatus === 200)
      if (expectedStatus === 503) assert.equal(payload.error.code, 'DATABASE_UNAVAILABLE')
    }
  } finally {
    mongoose.set('bufferTimeoutMS', originalBufferTimeout)
    await new Promise((resolve, reject) => server.close((error) => error ? reject(error) : resolve()))
  }
})

test('Motor CRUD endpoints support in-memory create, read, replace, and delete', async () => {
  const documents = new Map()
  const originalMethods = {
    find: Motor.find,
    findOne: Motor.findOne,
    findById: Motor.findById,
    countDocuments: Motor.countDocuments,
    save: Motor.prototype.save,
    deleteOne: Motor.prototype.deleteOne
  }

  Motor.find = () => ({
    sort() { return this },
    skip() { return this },
    limit() { return this },
    lean: async () => [...documents.values()].map((document) => document.toObject())
  })
  Motor.findOne = async ({ Motor_ID: motorId }) => documents.get(motorId) || null
  Motor.findById = async (id) => [...documents.values()].find((document) => document.id === String(id)) || null
  Motor.countDocuments = async () => documents.size
  Motor.prototype.save = async function saveInMemory() {
    documents.set(this.Motor_ID, this)
    return this
  }
  Motor.prototype.deleteOne = async function deleteInMemory() {
    documents.delete(this.Motor_ID)
    return this
  }

  const server = app.listen(0)
  await once(server, 'listening')
  const address = server.address()
  const baseUrl = `http://127.0.0.1:${address.port}`
  const createPayload = {
    Motor_ID: 'MTR-CRUD-TEST',
    name: 'Motor CRUD Test',
    location: 'Test Bay',
    plant: 'Test Plant',
    Temperature: 61,
    Vibration: 1.4,
    RPM: 1780,
    Voltage: 415,
    Current: 24,
    Health: 94
  }

  try {
    const created = await fetch(`${baseUrl}/api/motors`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify(createPayload)
    })
    assert.equal(created.status, 201)
    assert.equal((await created.json()).data.Motor_ID, createPayload.Motor_ID)

    const listed = await fetch(`${baseUrl}/api/motors`)
    const listPayload = await listed.json()
    assert.equal(listed.status, 200)
    assert.equal(listPayload.data.length, 1)
    assert.equal(listPayload.data[0].Motor_ID, createPayload.Motor_ID)

    const read = await fetch(`${baseUrl}/api/motors/${createPayload.Motor_ID}`)
    assert.equal(read.status, 200)
    assert.equal((await read.json()).data.name, createPayload.name)

    const patched = await fetch(`${baseUrl}/api/motors/${createPayload.Motor_ID}`, {
      method: 'PATCH',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ Temperature: 72 })
    })
    assert.equal(patched.status, 200)
    assert.equal((await patched.json()).data.Temperature, 72)

    const invalidReplacement = await fetch(`${baseUrl}/api/motors/${createPayload.Motor_ID}`, {
      method: 'PUT',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ Motor_ID: createPayload.Motor_ID, name: 'Incomplete replacement' })
    })
    assert.equal(invalidReplacement.status, 400)

    const replacement = {
      ...createPayload,
      name: 'Replaced Motor',
      Temperature: 68
    }
    delete replacement.location
    delete replacement.plant
    const updated = await fetch(`${baseUrl}/api/motors/${createPayload.Motor_ID}`, {
      method: 'PUT',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify(replacement)
    })
    const updatedPayload = await updated.json()
    assert.equal(updated.status, 200)
    assert.equal(updatedPayload.data.name, 'Replaced Motor')
    assert.equal(updatedPayload.data.Temperature, 68)
    assert.equal(updatedPayload.data.location, undefined)
    assert.equal(updatedPayload.data.plant, undefined)

    const deleted = await fetch(`${baseUrl}/api/motors/${createPayload.Motor_ID}`, { method: 'DELETE' })
    assert.equal(deleted.status, 200)
    assert.equal((await deleted.json()).success, true)

    const missing = await fetch(`${baseUrl}/api/motors/${createPayload.Motor_ID}`)
    assert.equal(missing.status, 404)
    assert.equal((await missing.json()).error.code, 'RESOURCE_NOT_FOUND')
  } finally {
    Motor.find = originalMethods.find
    Motor.findOne = originalMethods.findOne
    Motor.findById = originalMethods.findById
    Motor.countDocuments = originalMethods.countDocuments
    Motor.prototype.save = originalMethods.save
    Motor.prototype.deleteOne = originalMethods.deleteOne
    await new Promise((resolve, reject) => server.close((error) => error ? reject(error) : resolve()))
  }
})

test('ML prediction endpoint rejects missing, unknown, and invalid AI4I readings', async () => {
  const server = app.listen(0)
  await once(server, 'listening')
  const address = server.address()
  const baseUrl = `http://127.0.0.1:${address.port}`
  const validReadings = {
    type: 'M',
    airTemperatureK: 300,
    processTemperatureK: 310,
    rotationalSpeedRpm: 1500,
    torqueNm: 42,
    toolWearMin: 100
  }
  const invalidBodies = [
    {},
    { inputReadings: { type: 'M' } },
    { inputReadings: { ...validReadings, torqueNm: '42' } },
    { inputReadings: { ...validReadings, unexpected: 1 } },
    { inputReadings: { ...validReadings, processTemperatureK: 299 } }
  ]

  try {
    for (const body of invalidBodies) {
      const response = await fetch(`${baseUrl}/api/predictions/ml/M101`, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify(body)
      })
      assert.equal(response.status, 400)
      assert.equal((await response.json()).error.code, 'INVALID_PREDICTION_INPUT')
    }
  } finally {
    await new Promise((resolve, reject) => server.close((error) => error ? reject(error) : resolve()))
  }
})

test('ML prediction endpoint runs the trained model and persists its result', async () => {
  const motor = {
    Motor_ID: 'MTR-ML-TEST',
    name: 'ML Integration Test Motor',
    location: 'Test Bay',
    plant: 'Test Plant',
    Temperature: 61,
    Vibration: 1.4,
    RPM: 1780,
    Voltage: 415,
    Current: 24,
    Health: 94
  }
  const savedPredictions = []
  const savedAlerts = new Map()
  const originalFindOne = Motor.findOne
  const originalCreate = Prediction.create
  const originalAlertFindOne = Alert.findOne
  const originalAlertCreate = Alert.create
  const originalAlertFind = Alert.find
  const originalAlertCountDocuments = Alert.countDocuments
  Motor.findOne = () => ({ lean: async () => motor })
  Prediction.create = async (record) => {
    const prediction = new Prediction(record)
    await prediction.validate()
    savedPredictions.push(prediction.toObject())
    return prediction
  }
  Alert.findOne = async ({ sourcePredictionId }) => savedAlerts.get(String(sourcePredictionId)) || null
  Alert.create = async (record) => {
    const alert = new Alert(record)
    await alert.validate()
    savedAlerts.set(String(record.sourcePredictionId), alert)
    return alert
  }
  Alert.find = () => ({
    sort() { return this },
    skip() { return this },
    limit() { return this },
    lean: async () => [...savedAlerts.values()].map((alert) => alert.toObject())
  })
  Alert.countDocuments = async () => savedAlerts.size

  const server = app.listen(0)
  await once(server, 'listening')
  const address = server.address()
  const baseUrl = `http://127.0.0.1:${address.port}`

  try {
    const response = await fetch(`${baseUrl}/api/predictions/ml/${motor.Motor_ID}`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({
        inputReadings: {
          type: 'M',
          airTemperatureK: 300,
          processTemperatureK: 310,
          rotationalSpeedRpm: 1500,
          torqueNm: 42,
          toolWearMin: 100
        }
      })
    })
    const payload = await response.json()

    assert.equal(response.status, 201)
    assert.equal(payload.success, true)
    assert.equal(payload.data.motorId, motor.Motor_ID)
    assert.equal(payload.data.source, 'uci-ai4i-2020-rf')
    assert.ok(['Failure', 'No Failure'].includes(payload.data.predictedStatus))
    assert.ok(payload.data.failureProbability >= 0 && payload.data.failureProbability <= 1)
    assert.equal(savedPredictions.length, 1)
    assert.equal(savedPredictions[0].predictedStatus, payload.data.predictedStatus)
    assert.equal(savedPredictions[0].failureProbability, payload.data.failureProbability)
    assert.equal(savedPredictions[0].inputReadings.type, 'M')

    const shouldCreateAlert = payload.data.predictedStatus === 'Failure'
      && payload.data.failureProbability > payload.data.decisionThreshold
    assert.equal(savedAlerts.size, shouldCreateAlert ? 1 : 0)
    if (shouldCreateAlert) {
      const alert = [...savedAlerts.values()][0]
      assert.equal(alert.motorId, motor.Motor_ID)
      assert.equal(alert.value, Number((payload.data.failureProbability * 100).toFixed(2)))
      assert.equal(alert.threshold, Number((payload.data.decisionThreshold * 100).toFixed(2)))
      assert.equal(alert.status, 'Active')
      assert.equal(alert.sourcePredictionId.toString(), payload.data._id)
    }

    const listedAlerts = await fetch(`${baseUrl}/api/alerts`)
    const listedPayload = await listedAlerts.json()
    assert.equal(listedAlerts.status, 200)
    assert.equal(listedPayload.data.length, shouldCreateAlert ? 1 : 0)
  } finally {
    Motor.findOne = originalFindOne
    Prediction.create = originalCreate
    Alert.findOne = originalAlertFindOne
    Alert.create = originalAlertCreate
    Alert.find = originalAlertFind
    Alert.countDocuments = originalAlertCountDocuments
    await new Promise((resolve, reject) => server.close((error) => error ? reject(error) : resolve()))
  }
})