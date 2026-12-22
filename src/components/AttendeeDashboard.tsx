import { useEffect, useRef, useState, type SubmitEvent } from 'react'
import type { Session } from '@supabase/supabase-js'
import { dashboardClient, loadDashboard } from '../services/dashboard'
import { dashboardTotals, type DashboardGuest } from '../utils/dashboard'

export function AttendeeDashboard({ onClose }: { onClose: () => void }) {
  const [session, setSession] = useState<Session | null>(null)
  const [initializing, setInitializing] = useState(true)
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [busy, setBusy] = useState(false)
  const [authError, setAuthError] = useState('')
  const [guests, setGuests] = useState<DashboardGuest[] | null>(null)
  const [loadError, setLoadError] = useState(false)
  const [attempt, setAttempt] = useState(0)
  const headingRef = useRef<HTMLHeadingElement>(null)
  const hadSession = useRef(false)
  const userId = useRef<string | null>(null)
  const signingOut = useRef(false)

  useEffect(() => {
    headingRef.current?.focus()
    const { data: { subscription } } = dashboardClient.auth.onAuthStateChange((event, nextSession) => {
      if (userId.current !== (nextSession?.user.id ?? null)) {
        setGuests(null)
        setLoadError(false)
        userId.current = nextSession?.user.id ?? null
      }
      if (event === 'SIGNED_OUT' && hadSession.current && !signingOut.current) {
        setAuthError('Your session ended. Please sign in again.')
      }
      hadSession.current = nextSession !== null
      setSession(nextSession)
      setInitializing(false)
    })
    return () => subscription.unsubscribe()
  }, [])

  useEffect(() => {
    if (!session) return
    let active = true
    loadDashboard().then((result) => {
      if (active) {
        setGuests(result)
        setLoadError(false)
      }
    }).catch((error: unknown) => {
      console.error('Unable to load the attendee dashboard.', error)
      if (active) {
        setGuests(null)
        setLoadError(true)
      }
    })
    return () => { active = false }
  }, [session, attempt])

  async function signIn(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault()
    setBusy(true)
    setAuthError('')
    try {
      const { error } = await dashboardClient.auth.signInWithPassword({ email: email.trim(), password })
      if (error) throw error
    } catch (error) {
      console.error('Dashboard sign-in failed.', error)
      setAuthError('Could not sign in. Check your email and password and try again.')
    } finally {
      setPassword('')
      setBusy(false)
    }
  }

  async function signOut() {
    setBusy(true)
    setAuthError('')
    signingOut.current = true
    try {
      const { error } = await dashboardClient.auth.signOut()
      if (error) throw error
      setGuests(null)
      setLoadError(false)
    } catch (error) {
      console.error('Dashboard sign-out failed.', error)
      setAuthError('Could not sign out. Please try again.')
    } finally {
      signingOut.current = false
      setBusy(false)
    }
  }

  function retry() {
    setGuests(null)
    setLoadError(false)
    setAttempt((value) => value + 1)
  }

  return (
    <section aria-labelledby="dashboard-title" className="mx-auto mt-10 max-w-4xl rounded-xl border border-line bg-card p-5 text-left sm:p-8">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <h2 id="dashboard-title" ref={headingRef} tabIndex={-1} className="font-serif text-3xl font-semibold">
          Family dashboard
        </h2>
        <button type="button" className="text-sm underline underline-offset-4" onClick={onClose}>Close</button>
      </div>
      {initializing ? (
        <p role="status" className="mt-6 text-sm text-muted">Checking your session…</p>
      ) : !session ? (
        <form onSubmit={signIn} className="mt-6 max-w-md space-y-4">
          <p className="text-sm text-muted">Sign in with the family administrator account.</p>
          <div>
            <label htmlFor="dashboard-email" className="mb-2 block text-sm font-medium">Email</label>
            <input id="dashboard-email" type="email" autoComplete="username" required value={email} onChange={(event) => setEmail(event.target.value)} className="field" />
          </div>
          <div>
            <label htmlFor="dashboard-password" className="mb-2 block text-sm font-medium">Password</label>
            <input id="dashboard-password" type="password" autoComplete="current-password" required value={password} onChange={(event) => setPassword(event.target.value)} className="field" />
          </div>
          {authError && <p role="alert" className="text-sm text-error">{authError}</p>}
          <button type="submit" disabled={busy} className="button-primary disabled:cursor-wait disabled:opacity-60">
            {busy ? 'Signing in…' : 'Sign in'}
          </button>
        </form>
      ) : (
        <div className="mt-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <p className="text-sm text-muted">Signed in as {session.user.email}</p>
            <button type="button" disabled={busy} className="text-sm underline underline-offset-4 disabled:opacity-60" onClick={signOut}>
              {busy ? 'Signing out…' : 'Sign out'}
            </button>
          </div>
          {authError && <p role="alert" className="mt-4 text-sm text-error">{authError}</p>}
          {loadError ? (
            <div role="alert" className="mt-6 text-sm text-error">
              <p>Couldn’t load the dashboard. Check that this account has been approved and the dashboard setup is complete, then try again.</p>
              <button type="button" className="mt-3 underline" onClick={retry}>Try again</button>
            </div>
          ) : !guests ? (
            <p role="status" className="mt-6 text-sm text-muted">Loading attendees…</p>
          ) : (
            <DashboardContents guests={guests} onRefresh={retry} />
          )}
        </div>
      )}
    </section>
  )
}

function DashboardContents({ guests, onRefresh }: { guests: DashboardGuest[]; onRefresh: () => void }) {
  const totals = dashboardTotals(guests)
  const summaries = [
    ['Invited', totals.invited], ['Responded', totals.responded], ['Pending', totals.pending],
    ['Accepted', totals.accepted], ['Declined', totals.declined], ['People attending', totals.attendees],
  ] as const

  return (
    <>
      <dl className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3">
        {summaries.map(([label, count]) => (
          <div key={label} className="rounded-lg border border-line p-3">
            <dt className="text-xs text-muted">{label}</dt>
            <dd className="mt-1 text-2xl font-medium">{count}</dd>
          </div>
        ))}
      </dl>
      <p className="mt-3 text-xs text-muted">Accepted and declined count responses; people attending includes each accepted party.</p>
      <div className="mt-8 flex items-center justify-between gap-3">
        <h3 className="font-serif text-2xl font-semibold">Guests</h3>
        <button type="button" className="text-sm underline underline-offset-4" onClick={onRefresh}>Refresh</button>
      </div>
      {guests.length === 0 ? <p className="mt-4 text-sm text-muted">No guests have been added yet.</p> : (
        <ul className="mt-4 space-y-3">
          {guests.map((guest) => (
            <li key={guest.id} className="rounded-lg border border-line p-4">
              <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
                <h4 className="font-medium break-words">{guest.fullName}</h4>
                <span className="text-sm text-muted">{!guest.response ? 'Pending' : guest.response.attendance === 'accept' ? 'Accepted' : 'Declined'}</span>
              </div>
              {guest.response && (
                <dl className="mt-3 space-y-2 text-sm">
                  {guest.response.attendance === 'accept' && (
                    <>
                      <div><dt className="font-medium">Party size</dt><dd>{guest.response.guestCount}</dd></div>
                      {guest.response.guestNames && <div><dt className="font-medium">Additional guest names</dt><dd className="whitespace-pre-wrap break-words">{guest.response.guestNames}</dd></div>}
                    </>
                  )}
                  {guest.response.message && <div><dt className="font-medium">Message</dt><dd className="whitespace-pre-wrap break-words">{guest.response.message}</dd></div>}
                  <div><dt className="font-medium">First response saved</dt><dd>{new Date(guest.response.createdAt).toLocaleString()}</dd></div>
                </dl>
              )}
              <p className="mt-3 text-xs text-muted">Guest added: {new Date(guest.guestCreatedAt).toLocaleString()}</p>
            </li>
          ))}
        </ul>
      )}
    </>
  )
}
