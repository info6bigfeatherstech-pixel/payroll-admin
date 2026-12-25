import {
  createDepartment,
  deleteDepartment,
  getDepartmentById,
  listDepartments,
  updateDepartment,
} from '../services/department.service.js'
import { sendData, sendPage } from '../utils/api-response.js'

export async function getDepartments(request, response) {
  const result = await listDepartments(request.pagination)
  return sendPage(response, result.data, result.pagination)
}

export async function getDepartment(request, response) {
  const department = await getDepartmentById(request.params.id)
  return sendData(response, department)
}

export async function postDepartment(request, response) {
  const department = await createDepartment(request.body)
  return sendData(response, department, 201)
}

export async function putDepartment(request, response) {
  const department = await updateDepartment(request.params.id, request.body)
  return sendData(response, department)
}

export async function removeDepartment(request, response) {
  const result = await deleteDepartment(request.params.id)
  return sendData(response, result)
}
