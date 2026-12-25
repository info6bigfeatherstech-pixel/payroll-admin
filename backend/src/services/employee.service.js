import { prisma } from '../config/database.js'
import { ApiError } from '../utils/api-error.js'

const employeeInclude = {
  departmentInfo: {
    select: {
      id: true,
      name: true,
    },
  },
}

export async function listEmployees({ page, pageSize }) {
  const skip = (page - 1) * pageSize
  const [data, total] = await Promise.all([
    prisma.employee.findMany({
      skip,
      take: pageSize,
      orderBy: { createdAt: 'desc' },
      include: employeeInclude,
    }),
    prisma.employee.count(),
  ])

  return {
    data,
    pagination: {
      page,
      pageSize,
      total,
      totalPages: Math.ceil(total / pageSize),
    },
  }
}

export async function getEmployeeById(id) {
  const employee = await prisma.employee.findUnique({
    where: { id },
    include: employeeInclude,
  })

  if (!employee) {
    throw new ApiError(404, 'Employee not found', 'NOT_FOUND')
  }

  return employee
}

export async function getEmployeeByCode(employeeCode) {
  const employee = await prisma.employee.findUnique({
    where: { employeeCode },
    include: employeeInclude,
  })

  if (!employee) {
    throw new ApiError(404, 'Employee not found', 'NOT_FOUND')
  }

  return employee
}

export async function getEmployeeProfile(id) {
  const employee = await prisma.employee.findUnique({
    where: { id },
    select: {
      id: true,
      email: true,
      profile: true,
    },
  })

  if (!employee) {
    throw new ApiError(404, 'Employee not found', 'NOT_FOUND')
  }

  return {
    employeeId: employee.id,
    email: employee.email,
    phone: employee.profile?.phone ?? null,
    address: employee.profile?.address ?? null,
    dateOfBirth: employee.profile?.dateOfBirth ?? null,
    bloodGroup: employee.profile?.bloodGroup ?? null,
    emergencyContactName: employee.profile?.emergencyContactName ?? null,
    emergencyContactRelation: employee.profile?.emergencyContactRelation ?? null,
    emergencyContactPhone: employee.profile?.emergencyContactPhone ?? null,
  }
}

export async function updateEmployeeProfile(id, input) {
  return prisma.$transaction(async (transaction) => {
    const employee = await transaction.employee.findUnique({
      where: { id },
      select: { id: true },
    })

    if (!employee) {
      throw new ApiError(404, 'Employee not found', 'NOT_FOUND')
    }

    const { email, ...profileFields } = input
    const updatedEmployee = await transaction.employee.update({
      where: { id },
      data: { email },
      select: { id: true, email: true },
    })
    await transaction.employeeProfile.upsert({
      where: { employeeId: id },
      create: { employeeId: id, ...profileFields },
      update: profileFields,
    })

    return {
      employeeId: updatedEmployee.id,
      email: updatedEmployee.email,
      ...profileFields,
    }
  })
}

export async function createEmployee(input) {
  const departmentName = await getDepartmentName(input.departmentId)

  return prisma.employee.create({
    data: {
      ...input,
      department: departmentName,
    },
    include: employeeInclude,
  })
}

export async function updateEmployee(id, input) {
  const departmentName = await getDepartmentName(input.departmentId)

  return prisma.employee.update({
    where: { id },
    data: {
      ...input,
      department: departmentName,
    },
    include: employeeInclude,
  })
}

export async function deleteEmployee(id) {
  const employee = await prisma.employee.delete({ where: { id } })
  return { id: employee.id }
}

async function getDepartmentName(departmentId) {
  if (!departmentId) return null

  const department = await prisma.department.findUnique({
    where: { id: departmentId },
    select: { name: true },
  })

  if (!department) {
    throw new ApiError(400, 'departmentId does not reference an existing department', 'INVALID_REFERENCE')
  }

  return department.name
}
