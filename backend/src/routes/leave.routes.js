
import { Router } from 'express'
import {
  getLeave,
  getLeaves,
  getEmployeeLeaves,
  postLeave,
  putLeave,
  patchLeaveStatus,
  removeLeave,
} from '../controllers/leave.controller.js'

import {
  validatePagination,
  validateUuidParam,
} from '../validators/common.validator.js'

import {
  validateLeaveInput,
  validateLeaveStatusInput,
} from '../validators/leave.validator.js'

const leaveRouter = Router()

leaveRouter.get('/', validatePagination, getLeaves)

leaveRouter.get(
  '/employee/:employeeId',
  validateUuidParam('employeeId', 'Employee id'),
  validatePagination,
  getEmployeeLeaves,
)

leaveRouter.get(
  '/:id',
  validateUuidParam('id', 'Leave id'),
  getLeave,
)

leaveRouter.post(
  '/',
  validateLeaveInput,
  postLeave,
)

leaveRouter.put(
  '/:id',
  validateUuidParam('id', 'Leave id'),
  validateLeaveInput,
  putLeave,
)

leaveRouter.patch(
  '/:id/status',
  validateUuidParam('id', 'Leave id'),
  validateLeaveStatusInput,
  patchLeaveStatus,
)

leaveRouter.delete(
  '/:id',
  validateUuidParam('id', 'Leave id'),
  removeLeave,
)

export default leaveRouter
