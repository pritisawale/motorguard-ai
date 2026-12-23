import app from './app.js'
import { connectDB } from './config/db.js'

const PORT = process.env.PORT || 5000

app.listen(PORT, async () => {
  console.log(`MotorGuard AI backend is running on http://localhost:${PORT}`)
  console.log(`Health check available at http://localhost:${PORT}/api/health`)
  console.log(`Database health check available at http://localhost:${PORT}/api/health/db`)

  await connectDB()
})
