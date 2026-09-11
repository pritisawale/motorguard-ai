import dotenv from 'dotenv'
import app from './app.js'
import { testConnection } from './config/db.js'

dotenv.config()

const PORT = process.env.PORT || 5000

app.listen(PORT, async () => {
  console.log(`MotorGuard AI backend is running on http://localhost:${PORT}`)
  console.log(`Health check available at http://localhost:${PORT}/api/health`)
  await testConnection()
})
