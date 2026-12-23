import express from 'express'
import cors from 'cors'
import { checkDBHealth } from './config/db.js'
import motorsRouter from './routes/motors.js'
import predictionsRouter from './routes/predictions.js'
import alertsRouter from './routes/alerts.js'
import maintenanceRouter from './routes/maintenance.js'
import { errorHandler, notFoundHandler } from './utils/api.js'

const app = express()

// Middleware
app.use(cors())
app.use(express.json())
app.use(express.urlencoded({ extended: true }))

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'MotorGuard AI Backend is running'
  })
})

// Database health check endpoint
app.get('/api/health/db', (req, res) => {
  const dbHealth = checkDBHealth()
  if (dbHealth.isConnected) {
    res.status(200).json({
      success: true,
      database: dbHealth.database,
      status: dbHealth.status,
      dbName: dbHealth.dbName,
      message: 'MongoDB database connection successful'
    })
  } else {
    res.status(503).json({
      success: false,
      database: dbHealth.database,
      status: dbHealth.status,
      message: 'MongoDB database connection pending or failed. Please check MONGODB_URI in backend/.env'
    })
  }
})

app.use('/api/motors', motorsRouter)
app.use('/api/predictions', predictionsRouter)
app.use('/api/alerts', alertsRouter)
app.use('/api/maintenance', maintenanceRouter)

app.use(notFoundHandler)
app.use(errorHandler)

export default app


