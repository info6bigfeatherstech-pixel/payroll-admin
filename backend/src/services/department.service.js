import { prisma } from '../config/database.js'
import { ApiError } from '../utils/api-error.js'

export async function listDepartments({ page, pageSize }) {
  const skip = (page - 1) * pageSize
  const [data, total] = await Promise.all([
    prisma.department.findMany({
      skip,
      take: pageSize,
      orderBy: { name: 'asc' },
      include: { _count: { select: { employees: true } } },
    }),
    prisma.department.count(),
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

export async function getDepartmentById(id) {
  const department = await prisma.department.findUnique({
    where: { id },
    include: { _count: { select: { employees: true } } },
  })

  if (!department) {
    throw new ApiError(404, 'Department not found', 'NOT_FOUND')
  }

  return department
}

export async function createDepartment(input) {
  return prisma.department.create({ data: input })
}

export async function updateDepartment(id, input) {
  return prisma.$transaction(async (transaction) => {
    const department = await transaction.department.update({
      where: { id },
      data: input,
    })

    await transaction.employee.updateMany({
      where: { departmentId: id },
      data: { department: department.name },
    })

    return department
  })
}

export async function deleteDepartment(id) {
  return prisma.$transaction(async (transaction) => {
    await transaction.employee.updateMany({
      where: { departmentId: id },
      data: { department: null },
    })

    const department = await transaction.department.delete({ where: { id } })
    return { id: department.id }
  })
}
