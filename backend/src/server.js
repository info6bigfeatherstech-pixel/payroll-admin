import app from './app.js'
import { prisma } from './config/database.js'
import { env } from './config/env.js'

let server

async function startServer() {
  try {
    await prisma.$queryRaw`SELECT 1`
    console.log('PostgreSQL database connection established')
  } catch (error) {
    const errorName = error instanceof Error ? error.name : 'UnknownError'
    const errorCode = typeof error?.code === 'string' ? `, code ${error.code}` : ''
    console.error(`Failed to connect to PostgreSQL (${errorName}${errorCode}); API server was not started`)
    process.exitCode = 1

    try {
      await prisma.$disconnect()
    } catch {
      console.error('Failed to disconnect Prisma after startup error')
    }

    return
  }

  server = app.listen(env.port, () => {
    console.log(`API server listening on port ${env.port} (${env.nodeEnv})`)
  })

  server.on('error', (error) => {
    console.error('Failed to start API server:', error)
    process.exitCode = 1
  })
}

for (const signal of ['SIGINT', 'SIGTERM']) {
  process.once(signal, () => {
    const closeServer = (error) => {
      if (error) {
        console.error('Failed to close API server cleanly:', error)
        process.exitCode = 1
      }

      prisma.$disconnect()
        .then(() => console.log('PostgreSQL connection closed'))
        .catch((disconnectError) => {
          console.error('Failed to disconnect from PostgreSQL:', disconnectError)
          process.exitCode = 1
        })
    }

    if (server) {
      server.close(closeServer)
    } else {
      closeServer()
    }
  })
}

startServer()
