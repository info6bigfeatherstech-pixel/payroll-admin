import {
  createEmployee,
  deleteEmployee,
  getEmployeeByCode,
  getEmployeeById,
  getEmployeeProfile,
  listEmployees,
  updateEmployeeProfile,
  updateEmployee,
} from '../services/employee.service.js'
import { sendData, sendPage } from '../utils/api-response.js'

export async function getEmployees(request, response) {
  const result = await listEmployees(request.pagination)
  return sendPage(response, result.data, result.pagination)
}

export async function getEmployee(request, response) {
  const employee = await getEmployeeById(request.params.id)
  return sendData(response, employee)
}

export async function getEmployeeByEmployeeCode(request, response) {
  const employee = await getEmployeeByCode(request.params.employeeCode)
  return sendData(response, employee)
}

export async function getEmployeeProfileDetails(request, response) {
  const profile = await getEmployeeProfile(request.params.id)
  return sendData(response, profile)
}

export async function putEmployeeProfile(request, response) {
  const profile = await updateEmployeeProfile(request.params.id, request.body)
  return sendData(response, profile)
}

export async function postEmployee(request, response) {
  const employee = await createEmployee(request.body)
  return sendData(response, employee, 201)
}

export async function putEmployee(request, response) {
  const employee = await updateEmployee(request.params.id, request.body)
  return sendData(response, employee)
}

export async function removeEmployee(request, response) {
  const result = await deleteEmployee(request.params.id)
  return sendData(response, result)
}
