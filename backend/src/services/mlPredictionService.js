import { spawn } from 'node:child_process'
import { existsSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { ApiError } from '../utils/api.js'

const mlDirectory = fileURLToPath(new URL('../../ml/', import.meta.url))
const predictionScript = path.join(mlDirectory, 'prediction_service.py')
const virtualEnvironmentPython = path.join(
  mlDirectory,
  '.venv',
  process.platform === 'win32' ? 'Scripts' : 'bin',
  process.platform === 'win32' ? 'python.exe' : 'python'
)
const maximumOutputBytes = 1024 * 1024

const getPythonExecutable = () => (
  process.env.ML_PYTHON_EXECUTABLE
  || (existsSync(virtualEnvironmentPython) ? virtualEnvironmentPython : process.platform === 'win32' ? 'python' : 'python3')
)

export function runAi4iPrediction(inputReadings) {
  return new Promise((resolve, reject) => {
    const child = spawn(getPythonExecutable(), [predictionScript], {
      cwd: mlDirectory,
      windowsHide: true,
      stdio: ['pipe', 'pipe', 'pipe']
    })
    let stdout = ''
    let settled = false

    const finish = (error, result) => {
      if (settled) return
      settled = true
      clearTimeout(timeout)
      if (error) reject(error)
      else resolve(result)
    }

    const timeout = setTimeout(() => {
      child.kill()
      finish(new ApiError(503, 'ML_SERVICE_TIMEOUT', 'The prediction service timed out'))
    }, 30000)

    child.stdout.on('data', (chunk) => {
      stdout += chunk.toString('utf8')
      if (Buffer.byteLength(stdout, 'utf8') > maximumOutputBytes) {
        child.kill()
        finish(new ApiError(502, 'ML_SERVICE_INVALID_RESPONSE', 'The prediction service returned an oversized response'))
      }
    })

    child.on('error', () => {
      finish(new ApiError(503, 'ML_RUNTIME_UNAVAILABLE', 'The configured Python runtime could not be started'))
    })

    child.on('close', (exitCode) => {
      if (settled) return
      if (exitCode === 2) {
        finish(new ApiError(400, 'INVALID_PREDICTION_INPUT', 'Prediction input was rejected by the model service'))
        return
      }
      if (exitCode === 3) {
        finish(new ApiError(503, 'MODEL_UNAVAILABLE', 'The trained prediction model is unavailable'))
        return
      }
      if (exitCode !== 0) {
        finish(new ApiError(503, 'ML_SERVICE_FAILED', 'The prediction service failed'))
        return
      }

      try {
        const result = JSON.parse(stdout)
        if (
          !Number.isFinite(result.failureProbability)
          || result.failureProbability < 0
          || result.failureProbability > 1
          || !Number.isFinite(result.decisionThreshold)
          || result.decisionThreshold < 0
          || result.decisionThreshold > 1
          || !['Failure', 'No Failure'].includes(result.predictedStatus)
        ) {
          throw new TypeError('Invalid prediction result')
        }
        finish(null, result)
      } catch {
        finish(new ApiError(502, 'ML_SERVICE_INVALID_RESPONSE', 'The prediction service returned an invalid response'))
      }
    })

    child.stdin.on('error', () => {
      finish(new ApiError(503, 'ML_SERVICE_FAILED', 'The prediction service did not accept its input'))
    })
    child.stdin.end(JSON.stringify(inputReadings))
  })
}
