import { Router } from 'express'
import departmentRouter from './department.routes.js'
import employeeRouter from './employee.routes.js'
import healthRouter from './health.routes.js'

const apiRouter = Router()

apiRouter.use(healthRouter)
apiRouter.use('/departments', departmentRouter)
apiRouter.use('/employees', employeeRouter)

export default apiRouter
