import { useRef, useState } from 'react'
import { eventConfig } from '../config/event'
import { AttendeeDashboard } from './AttendeeDashboard'

export function Footer() {
  const [dashboardOpen, setDashboardOpen] = useState(false)
  const dashboardButton = useRef<HTMLButtonElement>(null)

  function closeDashboard() {
    setDashboardOpen(false)
    requestAnimationFrame(() => dashboardButton.current?.focus())
  }

  return (
    <footer className="border-t border-line py-16 text-center">
      <div className="container-page">
        <p className="font-serif text-2xl italic md:text-3xl">
          With love, {eventConfig.childName}’s family.
        </p>
        <p className="mt-3 text-sm text-muted">Thank you for celebrating with us.</p>
        {!dashboardOpen && (
          <button ref={dashboardButton} type="button" className="mt-8 text-xs text-muted underline underline-offset-4" onClick={() => setDashboardOpen(true)}>
            Family dashboard
          </button>
        )}
        {dashboardOpen && <AttendeeDashboard onClose={closeDashboard} />}
      </div>
    </footer>
  )
}
