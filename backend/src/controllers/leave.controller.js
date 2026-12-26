
import {
  createLeave,
  deleteLeave,
  getLeaveById,
  listLeaves,
  listLeavesByEmployee,
  updateLeave,
  updateLeaveStatus,
} from '../services/leave.service.js'

import { sendData, sendPage } from '../utils/api-response.js'

export async function getLeaves(request, response) {
  const result = await listLeaves(request.pagination)
  return sendPage(response, result.data, result.pagination)
}

export async function getLeave(request, response) {
  const leave = await getLeaveById(request.params.id)
  return sendData(response, leave)
}

export async function getEmployeeLeaves(request, response) {
  const result = await listLeavesByEmployee(
    request.params.employeeId,
    request.pagination,
  )

  return sendPage(response, result.data, result.pagination)
}

export async function postLeave(request, response) {
  const leave = await createLeave(request.body)
  return sendData(response, leave, 201)
}

export async function putLeave(request, response) {
  const leave = await updateLeave(request.params.id, request.body)
  return sendData(response, leave)
}

export async function patchLeaveStatus(request, response) {
  const leave = await updateLeaveStatus(
    request.params.id,
    request.body.status,
  )

  return sendData(response, leave)
}

export async function removeLeave(request, response) {
  const result = await deleteLeave(request.params.id)
  return sendData(response, result)
}
