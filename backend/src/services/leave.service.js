
import { prisma } from '../config/database.js'
import { ApiError } from '../utils/api-error.js'

const leaveInclude = {
  employee: {
    select: {
      id: true,
      employeeCode: true,
      firstName: true,
      lastName: true,
      department: true,
    },
  },
}

export async function listLeaves({ page, pageSize }) {
  const skip = (page - 1) * pageSize

  const [data, total] = await Promise.all([
    prisma.leave.findMany({
      skip,
      take: pageSize,
      orderBy: { createdAt: 'desc' },
      include: leaveInclude,
    }),
    prisma.leave.count(),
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

export async function getLeaveById(id) {
  const leave = await prisma.leave.findUnique({
    where: { id },
    include: leaveInclude,
  })

  if (!leave) {
    throw new ApiError(404, 'Leave not found', 'NOT_FOUND')
  }

  return leave
}

export async function listLeavesByEmployee(employeeId, { page, pageSize }) {
  const skip = (page - 1) * pageSize

  const [data, total] = await Promise.all([
    prisma.leave.findMany({
      where: { employeeId },
      skip,
      take: pageSize,
      orderBy: { createdAt: 'desc' },
      include: leaveInclude,
    }),
    prisma.leave.count({
      where: { employeeId },
    }),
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

export async function createLeave(input) {
  const employee = await prisma.employee.findUnique({
    where: { id: input.employeeId },
    select: { id: true },
  })

  if (!employee) {
    throw new ApiError(
      400,
      'employeeId does not reference an existing employee',
      'INVALID_REFERENCE',
    )
  }

  return prisma.leave.create({
    data: input,
    include: leaveInclude,
  })
}

export async function updateLeave(id, input) {
  const leave = await prisma.leave.findUnique({
    where: { id },
    select: { id: true },
  })

  if (!leave) {
    throw new ApiError(404, 'Leave not found', 'NOT_FOUND')
  }

  if (input.employeeId) {
    const employee = await prisma.employee.findUnique({
      where: { id: input.employeeId },
      select: { id: true },
    })

    if (!employee) {
      throw new ApiError(
        400,
        'employeeId does not reference an existing employee',
        'INVALID_REFERENCE',
      )
    }
  }

  return prisma.leave.update({
    where: { id },
    data: input,
    include: leaveInclude,
  })
}

export async function updateLeaveStatus(id, status) {
  const leave = await prisma.leave.findUnique({
    where: { id },
    select: { id: true },
  })

  if (!leave) {
    throw new ApiError(404, 'Leave not found', 'NOT_FOUND')
  }

  return prisma.leave.update({
    where: { id },
    data: { status },
    include: leaveInclude,
  })
}

export async function deleteLeave(id) {
  const leave = await prisma.leave.delete({
    where: { id },
  })

  return { id: leave.id }
}
