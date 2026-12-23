import mongoose from 'mongoose'
import dotenv from 'dotenv'
import dns from 'node:dns'
import { fileURLToPath } from 'node:url'

dotenv.config({ path: fileURLToPath(new URL('../../.env', import.meta.url)) })

export const classifyConnectionError = (error) => {
  const serverErrors = error?.reason?.servers
    ? [...error.reason.servers.values()].map((server) => server.error).filter(Boolean)
    : []
  const errors = [error, ...serverErrors]
  const details = errors.map((item) => `${item?.name || ''} ${item?.code || ''} ${item?.message || ''}`).join(' ')

  if (
    errors.some((item) => Number(item?.code) === 18 || Number(item?.code) === 8000)
    || /authentication failed|bad auth|sasl/i.test(details)
  ) return 'authentication'
  if (/querySrv|getaddrinfo|ENOTFOUND|ESERVFAIL|EAI_AGAIN|ENODATA/i.test(details)) return 'dns'
  if (
    errors.some((item) => ['MongooseServerSelectionError', 'MongoNetworkError'].includes(item?.name))
    || /ECONNREFUSED|ECONNRESET|ETIMEDOUT|server selection|network|socket|tls|ssl/i.test(details)
  ) return 'network'
  return 'configuration'
}

export const connectDB = async () => {
  const uri = process.env.MONGODB_URI
  if (!uri) {
    console.warn('MongoDB Atlas: MONGODB_URI environment variable is missing or empty in .env')
    return false
  }

  try {
    const dnsServers = (process.env.MONGODB_DNS_SERVERS || '')
      .split(',')
      .map((server) => server.trim())
      .filter(Boolean)
    if (dnsServers.length) dns.setServers(dnsServers)

    const conn = await mongoose.connect(uri, {
      dbName: 'motorguard_db'
    })
    console.log(`MongoDB Atlas Connected: ${conn.connection.host} / Database: ${conn.connection.name}`)
    return true
  } catch (error) {
    const errorCode = /^[A-Z0-9_]+$/i.test(String(error.code || '')) ? ` (${error.code})` : ''
    console.warn(`MongoDB Atlas connection failed [${classifyConnectionError(error)}]: ${error.name}${errorCode}`)
    return false
  }
}

export const checkDBHealth = () => {
  const readyState = mongoose.connection.readyState
  const stateMap = {
    0: 'disconnected',
    1: 'connected',
    2: 'connecting',
    3: 'disconnecting'
  }
  const isConnected = readyState === 1

  return {
    isConnected,
    status: stateMap[readyState] || 'unknown',
    database: 'MongoDB Atlas',
    dbName: mongoose.connection.name || 'motorguard_db',
    host: mongoose.connection.host || null
  }
}

export default connectDB
