import { Router } from 'express'
import {
  getEmployee,
  getEmployeeByEmployeeCode,
  getEmployees,
  getEmployeeProfileDetails,
  postEmployee,
  putEmployee,
  putEmployeeProfile,
  removeEmployee,
} from '../controllers/employee.controller.js'
import { validatePagination, validateUuidParam } from '../validators/common.validator.js'
import {
  validateEmployeeCodeParam,
  validateEmployeeInput,
  validateEmployeeProfileInput,
} from '../validators/employee.validator.js'

const employeeRouter = Router()

employeeRouter.get('/', validatePagination, getEmployees)
employeeRouter.get('/code/:employeeCode', validateEmployeeCodeParam, getEmployeeByEmployeeCode)
employeeRouter.get('/:id', validateUuidParam('id', 'Employee id'), getEmployee)
employeeRouter.get('/:id/profile', validateUuidParam('id', 'Employee id'), getEmployeeProfileDetails)
employeeRouter.post('/', validateEmployeeInput, postEmployee)
employeeRouter.put(
  '/:id',
  validateUuidParam('id', 'Employee id'),
  validateEmployeeInput,
  putEmployee,
)
employeeRouter.put(
  '/:id/profile',
  validateUuidParam('id', 'Employee id'),
  validateEmployeeProfileInput,
  putEmployeeProfile,
)
employeeRouter.delete('/:id', validateUuidParam('id', 'Employee id'), removeEmployee)

export default employeeRouter
