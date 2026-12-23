import { useEffect, useRef, useState, type SubmitEvent } from 'react'
import { eventConfig } from '../config/event'
import { loadGuests, loadRsvp, submitRsvp } from '../services/submitRsvp'
import type { Attendance, Guest, RsvpErrors, RsvpFormValues } from '../types/rsvp'
import { formatDate } from '../utils/formatDate'
import { toFormValues, toSubmission, validateRsvp } from '../utils/rsvp'
import { GuestNameInput } from './GuestNameInput'

const initialValues: RsvpFormValues = {
  fullName: '',
  attendance: '',
  guestCount: 1,
  guestNames: '',
  message: '',
}

const attendanceOptions: { value: Attendance; label: string }[] = [
  { value: 'accept', label: "Yes, I'll be there!" },
  { value: 'decline', label: "Sorry, I can't make it." },
]

const guestOptions = Array.from({ length: eventConfig.maxGuests }, (_, index) => index + 1)

type Status = 'unselected' | 'checking' | 'new' | 'summary' | 'editing' | 'submitting' | 'lookup-error'
type GuestListStatus = 'loading' | 'ready' | 'failed'

export function RSVPForm() {
  const [values, setValues] = useState(initialValues)
  const [guest, setGuest] = useState<Guest | null>(null)
  const [guests, setGuests] = useState<Guest[]>([])
  const [guestListStatus, setGuestListStatus] = useState<GuestListStatus>('loading')
  const [guestLoadAttempt, setGuestLoadAttempt] = useState(0)
  const [savedValues, setSavedValues] = useState<RsvpFormValues | null>(null)
  const [errors, setErrors] = useState<RsvpErrors>({})
  const [status, setStatus] = useState<Status>('unselected')
  const [saveError, setSaveError] = useState(false)
  const [confirmation, setConfirmation] = useState('')
  // A ref blocks repeat submits that arrive before React re-renders.
  const isSending = useRef(false)
  const lookupVersion = useRef(0)
  const nameRef = useRef<HTMLInputElement>(null)
  const attendanceRef = useRef<HTMLInputElement>(null)
  const summaryRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    let active = true
    loadGuests().then((result) => {
      if (!active) return
      setGuests(result)
      setGuestListStatus('ready')
    }).catch((error: unknown) => {
      console.error('Unable to load the guest list.', error)
      if (active) setGuestListStatus('failed')
    })
    return () => { active = false }
  }, [guestLoadAttempt])

  useEffect(() => () => { lookupVersion.current += 1 }, [])

  useEffect(() => {
    if (status === 'summary') summaryRef.current?.focus()
  }, [status])

  function selectGuest(nextGuest: Guest | null) {
    const version = ++lookupVersion.current
    setGuest(nextGuest)
    setValues({ ...initialValues, fullName: nextGuest?.fullName ?? '' })
    setSavedValues(null)
    setErrors({})
    setSaveError(false)
    setConfirmation('')
    if (!nextGuest) {
      setStatus('unselected')
      return
    }

    setStatus('checking')
    loadRsvp(nextGuest.id).then((saved) => {
      if (version !== lookupVersion.current) return
      if (saved) {
        const loaded = toFormValues(nextGuest.fullName, saved)
        setValues(loaded)
        setSavedValues(loaded)
        setStatus('summary')
      } else {
        setStatus('new')
      }
    }).catch((error: unknown) => {
      console.error('Unable to load the RSVP.', error)
      if (version === lookupVersion.current) setStatus('lookup-error')
    })
  }

  function update<K extends keyof RsvpFormValues>(field: K, value: RsvpFormValues[K]) {
    const next = { ...values, [field]: value }
    setValues(next)

    // Typing can clear an error that is already shown, but never adds one.
    const latest = validateRsvp(next, guest)
    setErrors((shown) => ({
      fullName: shown.fullName && latest.fullName,
      attendance: shown.attendance && latest.attendance,
    }))
  }

  async function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault()
    if (isSending.current) return

    if (status !== 'new' && status !== 'editing') return
    const found = validateRsvp(values, guest)
    setErrors(found)
    if (found.fullName) return nameRef.current?.focus()

    const submission = toSubmission(values, guest)
    if (!submission) return attendanceRef.current?.focus()

    isSending.current = true
    const wasEditing = status === 'editing'
    setStatus('submitting')
    setSaveError(false)
    try {
      const saved = await submitRsvp(submission)
      const loaded = toFormValues(values.fullName, saved)
      setValues(loaded)
      setSavedValues(loaded)
      setConfirmation(wasEditing ? 'Your changes have been saved.' : 'Your RSVP has been saved.')
      setStatus('summary')
    } catch (error) {
      console.error('Unable to save the RSVP.', error)
      setSaveError(true)
      setStatus(wasEditing ? 'editing' : 'new')
    } finally {
      isSending.current = false
    }
  }

  const isSubmitting = status === 'submitting'

  return (
    <section id="rsvp" aria-labelledby="rsvp-title" className="border-t border-line py-20 lg:py-28">
      <div className="container-page">
        <div className="mx-auto max-w-[500px]">
          <div data-scroll-reveal className="text-center">
            <h2 id="rsvp-title" className="section-title">
              Kindly RSVP.
            </h2>
            <p className="mt-5 text-muted">
              Please respond by {formatDate(eventConfig.rsvpDeadline)}.
            </p>
          </div>

          {guestListStatus === 'loading' && (
            <p role="status" className="mt-10 text-sm text-muted">Loading the guest list…</p>
          )}
          {guestListStatus === 'failed' && (
            <div role="alert" className="mt-10 text-sm text-error">
              <p>We couldn’t load the guest list. Please try again.</p>
              <button type="button" className="mt-3 underline" onClick={() => {
                setGuestListStatus('loading')
                setGuestLoadAttempt((attempt) => attempt + 1)
              }}>Try again</button>
            </div>
          )}

          {guestListStatus === 'ready' && (
            <form noValidate onSubmit={handleSubmit} className="mt-10">
              <fieldset disabled={isSubmitting} className="min-w-0 space-y-7">
                <GuestNameInput
                  inputRef={nameRef}
                  error={errors.fullName}
                  guests={guests}
                  onSelect={selectGuest}
                />

                {status === 'checking' && (
                  <p role="status" className="text-sm text-muted">Checking your RSVP…</p>
                )}
                {status === 'lookup-error' && (
                  <div role="alert" className="text-sm text-error">
                    <p>We couldn’t check your RSVP. Please try again.</p>
                    <button type="button" className="mt-3 underline" onClick={() => selectGuest(guest)}>
                      Try again
                    </button>
                  </div>
                )}
                {status === 'summary' && savedValues && (
                  <div ref={summaryRef} tabIndex={-1} aria-live="polite" className="rounded-[10px] border border-line bg-card p-6">
                    <h3 className="font-serif text-2xl font-semibold">
                      {confirmation || 'You’ve already responded.'}
                    </h3>
                    <dl className="mt-5 space-y-3 text-sm">
                      <div><dt className="font-medium">Attendance</dt><dd>{savedValues.attendance === 'accept' ? 'Joyfully accept' : 'Regretfully decline'}</dd></div>
                      {savedValues.attendance === 'accept' && (
                        <>
                          <div><dt className="font-medium">Number of guests</dt><dd>{savedValues.guestCount}</dd></div>
                          {savedValues.guestNames && <div><dt className="font-medium">Additional guest names</dt><dd className="whitespace-pre-wrap break-words">{savedValues.guestNames}</dd></div>}
                        </>
                      )}
                      {savedValues.message && <div><dt className="font-medium">Message for the family</dt><dd className="whitespace-pre-wrap break-words">{savedValues.message}</dd></div>}
                    </dl>
                    <button type="button" className="button-primary mt-6" onClick={() => {
                      setConfirmation('')
                      setStatus('editing')
                    }}>Edit response</button>
                  </div>
                )}

                {(status === 'new' || status === 'editing' || status === 'submitting') && (
                  <>
                <fieldset aria-describedby={errors.attendance ? 'attendance-error' : undefined}>
                  <legend className="mb-2 text-sm font-medium">Attendance</legend>
                  <div className="space-y-3">
                    {attendanceOptions.map((option, index) => (
                      <label
                        key={option.value}
                        className={`flex min-h-12 cursor-pointer items-center gap-3 rounded-lg border bg-card px-4 py-3 hover:border-ink has-checked:border-ink motion-safe:transition-colors ${errors.attendance ? 'border-error' : 'border-field'}`}
                      >
                        <input
                          ref={index === 0 ? attendanceRef : undefined}
                          type="radio"
                          name="attendance"
                          value={option.value}
                          required
                          checked={values.attendance === option.value}
                          onChange={() => update('attendance', option.value)}
                          className="size-5 shrink-0 accent-ink"
                        />
                        {option.label}
                      </label>
                    ))}
                  </div>
                  <FieldError id="attendance-error" message={errors.attendance} />
                </fieldset>

                {values.attendance === 'accept' && (
                  <>
                    <div>
                      <label htmlFor="guest-count" className="mb-2 block text-sm font-medium">
                        Number of guests <span className="font-normal text-muted">(including you)</span>
                      </label>
                      <select
                        id="guest-count"
                        name="guestCount"
                        value={values.guestCount}
                        onChange={(e) => update('guestCount', Number(e.target.value))}
                        className="field"
                      >
                        {guestOptions.map((count) => (
                          <option key={count} value={count}>
                            {count}
                          </option>
                        ))}
                      </select>
                    </div>
                    <TextArea
                      id="guest-names"
                      label="Additional guest names"
                      value={values.guestNames}
                      onChange={(value) => update('guestNames', value)}
                    />
                  </>
                )}
                {values.attendance === 'decline' && status === 'editing' && (
                  <p className="text-sm text-muted">Guest details won’t be included in your saved response.</p>
                )}

                <TextArea
                  id="message"
                  label="Message for the family"
                  value={values.message}
                  onChange={(value) => update('message', value)}
                />

                {saveError && (
                  <p role="alert" className="text-sm text-error">
                    We couldn’t save your RSVP. Please try again.
                  </p>
                )}

                <button type="submit" className="button-primary disabled:cursor-wait md:w-full">
                  {isSubmitting ? 'Saving…' : savedValues ? 'Save changes' : 'Send RSVP'}
                </button>
                {savedValues && !isSubmitting && (
                  <button type="button" className="block text-sm underline" onClick={() => {
                    setValues(savedValues)
                    setErrors({})
                    setSaveError(false)
                    setStatus('summary')
                  }}>Cancel</button>
                )}
                  </>
                )}
              </fieldset>
            </form>
          )}
        </div>
      </div>
    </section>
  )
}

function FieldError({ id, message }: { id: string; message?: string }) {
  if (!message) return null

  return (
    <p id={id} role="alert" className="mt-2 text-sm text-error">
      {message}
    </p>
  )
}

interface TextAreaProps {
  id: string
  label: string
  value: string
  onChange: (value: string) => void
}

function TextArea({ id, label, value, onChange }: TextAreaProps) {
  return (
    <div>
      <label htmlFor={id} className="mb-2 block text-sm font-medium">
        {label} <span className="font-normal text-muted">(optional)</span>
      </label>
      <textarea
        id={id}
        name={id}
        rows={3}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="field resize-y"
      />
    </div>
  )
}
