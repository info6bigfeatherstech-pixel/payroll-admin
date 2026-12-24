import { prisma } from '../config/database.js'

export async function getHealth(_request, response) {
  try {
    await prisma.$queryRaw`SELECT 1`
  } catch (error) {
    const errorName = error instanceof Error ? error.name : 'UnknownError'
    const errorCode = typeof error?.code === 'string' ? `, code ${error.code}` : ''
    console.error(`Database health check failed (${errorName}${errorCode})`)
    return response.status(503).json({
      status: 'error',
      database: 'unavailable',
      timestamp: new Date().toISOString(),
    })
  }

  return response.status(200).json({
    status: 'ok',
    database: 'connected',
    timestamp: new Date().toISOString(),
  })
}
