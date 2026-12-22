import assert from 'node:assert/strict'
import test from 'node:test'
import { dashboardTotals, parseDashboardRows } from '../src/utils/dashboard.ts'

const guest = {
  guest_id: 'guest-1',
  full_name: 'Maria Santos',
  guest_created_at: '2026-01-01T00:00:00Z',
  attendance: null,
  guest_count: null,
  guest_names: null,
  message: null,
  response_created_at: null,
}

test('counts pending guests, responses, and people in accepted parties separately', () => {
  const rows = [
    guest,
    { ...guest, guest_id: 'guest-2', attendance: 'accept', guest_count: 3, guest_names: 'Two guests', message: 'Hello', response_created_at: '2026-01-02T00:00:00Z' },
    { ...guest, guest_id: 'guest-3', attendance: 'decline', message: 'Sorry', response_created_at: '2026-01-03T00:00:00Z' },
  ]
  const parsed = parseDashboardRows(rows)
  assert.equal(parsed[0].response, null)
  assert.equal(parsed[1].response.guestNames, 'Two guests')
  assert.equal(parsed[2].response.message, 'Sorry')
  assert.deepEqual(dashboardTotals(parsed), { invited: 3, responded: 2, pending: 1, accepted: 1, declined: 1, attendees: 3 })
  assert.deepEqual(dashboardTotals([]), { invited: 0, responded: 0, pending: 0, accepted: 0, declined: 0, attendees: 0 })
})

test('rejects malformed or inconsistent RSVP rows instead of displaying incorrect totals', () => {
  assert.throws(() => parseDashboardRows(null), /invalid dashboard/i)
  for (const row of [
    { ...guest, attendance: 'accept', guest_count: 0, response_created_at: '2026-01-02' },
    { ...guest, attendance: 'accept', guest_count: 6, response_created_at: '2026-01-02' },
    { ...guest, attendance: 'decline', guest_count: 2, response_created_at: '2026-01-02' },
    { ...guest, attendance: null, message: 'Unexpected' },
  ]) {
    assert.throws(() => parseDashboardRows([row]), /invalid dashboard/i)
  }
})
