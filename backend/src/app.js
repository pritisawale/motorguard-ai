import express from 'express'
import cors from 'cors'
import { testConnection } from './config/db.js'

const app = express()

// Middleware
app.use(cors())
app.use(express.json())
app.use(express.urlencoded({ extended: true }))

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.status(200).json({
    status: 'ok',
    message: 'MotorGuard AI backend is running'
  })
})

// Database health check endpoint
app.get('/api/health/db', async (req, res) => {
  const isConnected = await testConnection()
  if (isConnected) {
    res.status(200).json({
      status: 'ok',
      database: 'connected',
      message: 'PostgreSQL database connection successful'
    })
  } else {
    res.status(503).json({
      status: 'error',
      database: 'disconnected',
      message: 'PostgreSQL database connection failed'
    })
  }
})

export default app
