import { eventConfig } from '../config/event'
import type { Guest, RsvpSubmission, SavedRsvp } from '../types/rsvp'
import { supabase } from '../utils/supabase'

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null
}

function parseRsvp(row: unknown): SavedRsvp {
  if (!isRecord(row) || (row.message !== null && typeof row.message !== 'string')) {
    throw new Error('Invalid RSVP data returned by Supabase.')
  }

  const message = row.message ?? ''
  if (row.attendance === 'decline' && row.guest_count === null && row.guest_names === null) {
    return { attendance: 'decline', message }
  }
  if (
    row.attendance === 'accept' &&
    typeof row.guest_count === 'number' &&
    Number.isInteger(row.guest_count) &&
    row.guest_count >= 1 &&
    row.guest_count <= eventConfig.maxGuests &&
    (row.guest_names === null || typeof row.guest_names === 'string')
  ) {
    return {
      attendance: 'accept',
      guestCount: row.guest_count,
      guestNames: row.guest_names ?? '',
      message,
    }
  }
  throw new Error('Invalid RSVP data returned by Supabase.')
}

export async function loadGuests(): Promise<Guest[]> {
  const { data, error } = await supabase.from('guests').select('id, full_name').order('full_name')
  if (error) throw error
  if (!Array.isArray(data)) throw new Error('Invalid guest list returned by Supabase.')
  return data.map((guest: unknown) => {
    if (!isRecord(guest) || typeof guest.id !== 'string' || typeof guest.full_name !== 'string') {
      throw new Error('Invalid guest list returned by Supabase.')
    }
    return { id: guest.id, fullName: guest.full_name }
  })
}

export async function loadRsvp(guestId: string): Promise<SavedRsvp | null> {
  const { data, error } = await supabase
    .from('rsvps')
    .select('attendance, guest_count, guest_names, message')
    .eq('guest_id', guestId)
    .maybeSingle()
  if (error) throw error
  return data === null ? null : parseRsvp(data)
}

export async function submitRsvp(submission: RsvpSubmission): Promise<SavedRsvp> {
  const { data, error } = await supabase
    .from('rsvps')
    .upsert({
      guest_id: submission.guestId,
      attendance: submission.attendance,
      guest_count: submission.attendance === 'accept' ? submission.guestCount : null,
      guest_names: submission.attendance === 'accept' ? submission.guestNames : null,
      message: submission.message,
    }, { onConflict: 'guest_id' })
    .select('attendance, guest_count, guest_names, message')
    .single()
  if (error) throw error
  return parseRsvp(data)
}
