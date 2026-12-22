import assert from 'node:assert/strict'
import test from 'node:test'
import { toFormValues, toSubmission, validateRsvp } from '../src/utils/rsvp.ts'

const guest = { id: 'guest-1', fullName: 'Maria Santos' }
const response = {
  fullName: guest.fullName,
  attendance: 'accept',
  guestCount: 2,
  guestNames: 'A guest',
  message: '',
}

test('requires a selected guest and rejects a changed name', () => {
  assert.match(validateRsvp(response, null).fullName, /select.*guest list/i)
  assert.equal(toSubmission(response, null), null)
  for (const fullName of ['', 'A different person', guest.fullName.toLowerCase()]) {
    const values = { ...response, fullName }
    assert.match(validateRsvp(values, guest).fullName, /select.*guest list/i)
    assert.equal(toSubmission(values, guest), null)
  }
})

test('accepts a listed guest and still validates attendance', () => {
  assert.deepEqual(validateRsvp(response, guest), {})
  assert.equal(toSubmission(response, guest).guestId, guest.id)
  assert.ok(validateRsvp({ ...response, attendance: '' }, guest).attendance)
})

test('declined responses omit guest details', () => {
  const submission = toSubmission({ ...response, attendance: 'decline' }, guest)
  assert.equal(submission.attendance, 'decline')
  assert.equal('guestCount' in submission, false)
  assert.equal('guestNames' in submission, false)
})

test('restores saved responses and clears declined guest details', () => {
  assert.deepEqual(toFormValues(guest.fullName, {
    attendance: 'accept', guestCount: 2, guestNames: 'A guest', message: '',
  }), response)
  assert.deepEqual(toFormValues(guest.fullName, { attendance: 'decline', message: 'Sorry' }), {
    fullName: guest.fullName, attendance: 'decline', guestCount: 1, guestNames: '', message: 'Sorry',
  })
})
