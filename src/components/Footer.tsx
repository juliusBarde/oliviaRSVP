import { eventConfig } from '../config/event'

export function Footer() {
  return (
    <footer className="border-t border-line py-16 text-center">
      <div className="container-page">
        <p className="font-serif text-2xl italic md:text-3xl">
          With love, {eventConfig.childName}’s family.
        </p>
        <p className="mt-3 text-sm text-muted">Thank you for celebrating with us.</p>
      </div>
    </footer>
  )
}
