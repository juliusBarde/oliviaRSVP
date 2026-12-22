export interface DashboardGuest {
  id: string
  fullName: string
  guestCreatedAt: string
  response: ({
    attendance: 'accept'
    guestCount: number
    guestNames: string | null
  } | {
    attendance: 'decline'
    guestCount: null
    guestNames: null
  }) & {
    message: string | null
    createdAt: string
  } | null
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null
}

export function parseDashboardRows(data: unknown): DashboardGuest[] {
  if (!Array.isArray(data)) throw new Error('Invalid dashboard data returned by Supabase.')

  return data.map((row: unknown) => {
    if (!isRecord(row) || typeof row.guest_id !== 'string' || typeof row.full_name !== 'string' ||
      typeof row.guest_created_at !== 'string') {
      throw new Error('Invalid dashboard guest returned by Supabase.')
    }

    const guest = { id: row.guest_id, fullName: row.full_name, guestCreatedAt: row.guest_created_at }
    if (row.attendance === null && row.guest_count === null && row.guest_names === null &&
      row.message === null && row.response_created_at === null) {
      return { ...guest, response: null }
    }

    if ((row.guest_names !== null && typeof row.guest_names !== 'string') ||
      (row.message !== null && typeof row.message !== 'string') ||
      typeof row.response_created_at !== 'string') {
      throw new Error('Invalid dashboard response returned by Supabase.')
    }
    const details = { message: row.message, createdAt: row.response_created_at }
    if (row.attendance === 'accept' && typeof row.guest_count === 'number' &&
      Number.isInteger(row.guest_count) && row.guest_count >= 1 && row.guest_count <= 5) {
      return { ...guest, response: { ...details, attendance: 'accept', guestCount: row.guest_count, guestNames: row.guest_names } }
    }
    if (row.attendance === 'decline' && row.guest_count === null && row.guest_names === null) {
      return { ...guest, response: { ...details, attendance: 'decline', guestCount: null, guestNames: null } }
    }
    throw new Error('Invalid dashboard response returned by Supabase.')
  })
}

export function dashboardTotals(guests: DashboardGuest[]) {
  return guests.reduce((totals, guest) => {
    totals.invited += 1
    if (!guest.response) {
      totals.pending += 1
    } else {
      totals.responded += 1
      if (guest.response.attendance === 'accept') {
        totals.accepted += 1
        totals.attendees += guest.response.guestCount
      } else {
        totals.declined += 1
      }
    }
    return totals
  }, { invited: 0, responded: 0, pending: 0, accepted: 0, declined: 0, attendees: 0 })
}
