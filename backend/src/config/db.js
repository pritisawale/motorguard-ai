import pg from 'pg'
import dotenv from 'dotenv'

dotenv.config()

const { Pool } = pg

const poolConfig = process.env.DATABASE_URL
  ? { connectionString: process.env.DATABASE_URL }
  : {
      host: process.env.DB_HOST || 'localhost',
      port: parseInt(process.env.DB_PORT || '5432', 10),
      database: process.env.DB_NAME || 'motorguard_db',
      user: process.env.DB_USER || 'postgres',
      password: process.env.DB_PASSWORD || '',
    }

export const pool = new Pool(poolConfig)

// Safe connectivity check that logs status without crashing server initialization
export const testConnection = async () => {
  try {
    const client = await pool.connect()
    console.log('PostgreSQL: Connected successfully to database')
    client.release()
    return true
  } catch (error) {
    console.warn(`PostgreSQL: Database connection pending (${error.message})`)
    return false
  }
}

export default pool
