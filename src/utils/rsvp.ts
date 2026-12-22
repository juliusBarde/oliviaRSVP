import type { Guest, RsvpErrors, RsvpFormValues, RsvpSubmission, SavedRsvp } from '../types/rsvp'

export function validateRsvp(values: RsvpFormValues, guest: Guest | null): RsvpErrors {
  const errors: RsvpErrors = {}
  if (!guest || values.fullName !== guest.fullName) {
    errors.fullName = 'Please select your full name from the guest list.'
  }
  if (!values.attendance) errors.attendance = 'Please let us know if you can attend.'
  return errors
}

/** Builds the payload, dropping guest details from declined responses. */
export function toSubmission(values: RsvpFormValues, guest: Guest | null): RsvpSubmission | null {
  if (!guest || values.fullName !== guest.fullName) return null
  const base = { guestId: guest.id, message: values.message.trim() }

  if (values.attendance === 'accept') {
    return {
      ...base,
      attendance: 'accept',
      guestCount: values.guestCount,
      guestNames: values.guestNames.trim(),
    }
  }

  return values.attendance === 'decline' ? { ...base, attendance: 'decline' } : null
}

export function toFormValues(fullName: string, saved: SavedRsvp): RsvpFormValues {
  return {
    fullName,
    attendance: saved.attendance,
    guestCount: saved.attendance === 'accept' ? saved.guestCount : 1,
    guestNames: saved.attendance === 'accept' ? saved.guestNames : '',
    message: saved.message,
  }
}
