export type Attendance = 'accept' | 'decline'

export interface Guest {
  id: string
  fullName: string
}

export interface RsvpFormValues {
  fullName: string
  attendance: Attendance | ''
  guestCount: number
  guestNames: string
  message: string
}

export type RsvpErrors = Partial<Record<'fullName' | 'attendance', string>>

export type RsvpSubmission = { guestId: string; message: string } & (
  | { attendance: 'accept'; guestCount: number; guestNames: string }
  | { attendance: 'decline' }
)

export type SavedRsvp = { message: string } & (
  | { attendance: 'accept'; guestCount: number; guestNames: string }
  | { attendance: 'decline' }
)
