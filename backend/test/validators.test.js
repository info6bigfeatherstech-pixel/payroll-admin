import assert from 'node:assert/strict'
import test from 'node:test'
import { parsePagination, parseUuid } from '../src/validators/common.validator.js'
import { parseDepartmentInput } from '../src/validators/department.validator.js'
import {
  parseEmployeeInput,
  parseEmployeeProfileInput,
  validateEmployeeCodeParam,
} from '../src/validators/employee.validator.js'

test('employee input is trimmed, normalized, and limited to CRUD fields', () => {
  const employee = parseEmployeeInput({
    employeeCode: ' EMP-01 ',
    firstName: ' Ada ',
    lastName: ' Lovelace ',
    email: ' ADA@Example.com ',
    departmentId: null,
    ignored: 'value',
  })

  assert.deepEqual(employee, {
    employeeCode: 'EMP-01',
    firstName: 'Ada',
    lastName: 'Lovelace',
    email: 'ada@example.com',
    departmentId: null,
  })
})

test('employee input rejects invalid email addresses and department UUIDs', () => {
  const input = {
    employeeCode: 'EMP-01',
    firstName: 'Ada',
    lastName: 'Lovelace',
    email: 'not-an-email',
  }

  assert.throws(() => parseEmployeeInput(input), { code: 'VALIDATION_ERROR' })
  assert.throws(
    () => parseEmployeeInput({ ...input, email: 'ada@example.com', departmentId: 'not-a-uuid' }),
    { code: 'VALIDATION_ERROR' },
  )
})

test('employee input validates and preserves employment fields', () => {
  const employee = parseEmployeeInput({
    employeeCode: 'EMP-02',
    firstName: 'Grace',
    lastName: 'Hopper',
    email: 'grace@example.com',
    designation: ' Engineer ',
    status: 'Inactive',
    joiningDate: '2024-02-29',
    salary: '1234.50',
  })

  assert.equal(employee.designation, 'Engineer')
  assert.equal(employee.status, 'Inactive')
  assert.equal(employee.joiningDate.toISOString(), '2024-02-29T00:00:00.000Z')
  assert.equal(employee.salary, '1234.50')
  assert.throws(
    () => parseEmployeeInput({
      employeeCode: 'EMP-02',
      firstName: 'Grace',
      lastName: 'Hopper',
      email: 'grace@example.com',
      joiningDate: '2023-02-29',
    }),
    { code: 'VALIDATION_ERROR' },
  )
  assert.throws(
    () => parseEmployeeInput({
      employeeCode: 'EMP-02',
      firstName: 'Grace',
      lastName: 'Hopper',
      email: 'grace@example.com',
      salary: '12.345',
    }),
    { code: 'VALIDATION_ERROR' },
  )
})

test('employee profile input validates optional contact fields and date of birth', () => {
  const profile = parseEmployeeProfileInput({
    email: ' ADA@Example.com ',
    phone: ' 555-0100 ',
    dateOfBirth: '1990-01-02',
    bloodGroup: 'ab+',
    emergencyContactName: ' Countess Lovelace ',
  })

  assert.equal(profile.email, 'ada@example.com')
  assert.equal(profile.phone, '555-0100')
  assert.equal(profile.dateOfBirth.toISOString(), '1990-01-02T00:00:00.000Z')
  assert.equal(profile.bloodGroup, 'AB+')
  assert.equal(profile.emergencyContactName, 'Countess Lovelace')
  assert.equal(profile.emergencyContactPhone, null)
  assert.throws(
    () => parseEmployeeProfileInput({ email: 'ada@example.com', bloodGroup: 'ZZ+' }),
    { code: 'VALIDATION_ERROR' },
  )
})

test('employee code path validation rejects empty or oversized codes', () => {
  const request = { params: { employeeCode: ' EMP-01 ' } }
  let nextError
  validateEmployeeCodeParam(request, {}, (error) => {
    nextError = error
  })

  assert.equal(request.params.employeeCode, 'EMP-01')
  assert.equal(nextError, undefined)
  validateEmployeeCodeParam({ params: { employeeCode: ' '.repeat(33) } }, {}, (error) => {
    nextError = error
  })
  assert.equal(nextError.code, 'VALIDATION_ERROR')
})

test('department input trims its name and rejects empty names', () => {
  assert.deepEqual(parseDepartmentInput({ name: ' Finance ' }), { name: 'Finance' })
  assert.throws(() => parseDepartmentInput({ name: '  ' }), { code: 'VALIDATION_ERROR' })
})

test('pagination applies defaults, enforces its size limit, and rejects invalid numbers', () => {
  assert.deepEqual(parsePagination({}), { page: 1, pageSize: 20 })
  assert.deepEqual(parsePagination({ page: '3', pageSize: '50' }), { page: 3, pageSize: 50 })
  assert.throws(() => parsePagination({ page: '0' }), { code: 'VALIDATION_ERROR' })
  assert.throws(() => parsePagination({ pageSize: '101' }), { code: 'VALIDATION_ERROR' })
  assert.throws(
    () => parsePagination({ page: '9007199254740991', pageSize: '100' }),
    { code: 'VALIDATION_ERROR' },
  )
})

test('UUID parsing accepts canonical UUIDs and rejects malformed identifiers', () => {
  const id = 'a3d1b89e-3b46-4ee9-8f04-638ec45b64aa'
  assert.equal(parseUuid(id.toUpperCase()), id)
  assert.throws(() => parseUuid('1234'), { code: 'VALIDATION_ERROR' })
})
