import { Router } from 'express'
import {
  getDepartment,
  getDepartments,
  postDepartment,
  putDepartment,
  removeDepartment,
} from '../controllers/department.controller.js'
import { validatePagination, validateUuidParam } from '../validators/common.validator.js'
import { validateDepartmentInput } from '../validators/department.validator.js'

const departmentRouter = Router()

departmentRouter.get('/', validatePagination, getDepartments)
departmentRouter.get('/:id', validateUuidParam('id', 'Department id'), getDepartment)
departmentRouter.post('/', validateDepartmentInput, postDepartment)
departmentRouter.put(
  '/:id',
  validateUuidParam('id', 'Department id'),
  validateDepartmentInput,
  putDepartment,
)
departmentRouter.delete('/:id', validateUuidParam('id', 'Department id'), removeDepartment)

export default departmentRouter
