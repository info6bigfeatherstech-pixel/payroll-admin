
import dotenv from 'dotenv'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

// Load .env from project root
dotenv.config({
  path: path.resolve(__dirname, '../../../.env'),
})

const port = Number(process.env.PORT ?? 5000)

if (!Number.isInteger(port) || port < 1 || port > 65535) {
  throw new Error('PORT must be an integer between 1 and 65535')
}

const frontendUrls = (process.env.FRONTEND_URL ?? 'http://localhost:5173')
  .split(',')
  .map((url) => url.trim())
  .filter(Boolean)

if (frontendUrls.length === 0) {
  throw new Error('FRONTEND_URL must contain at least one allowed origin')
}

const databaseUrl = process.env.DATABASE_URL

if (!databaseUrl) {
  throw new Error('DATABASE_URL is required; set it in root .env')
}

let parsedDatabaseUrl

try {
  parsedDatabaseUrl = new URL(databaseUrl)
} catch {
  throw new Error('DATABASE_URL must be a valid PostgreSQL connection URL')
}

if (!['postgres:', 'postgresql:'].includes(parsedDatabaseUrl.protocol)) {
  throw new Error('DATABASE_URL must use the postgres or postgresql protocol')
}

export const env = {
  nodeEnv: process.env.NODE_ENV ?? 'development',
  port,
  frontendUrls,
  databaseUrl,
}