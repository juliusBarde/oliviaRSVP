import { eventTitle } from '../config/event'

export function Header() {
  return (
    <header className="border-b border-line">
      <nav aria-label="Main" className="container-page flex min-h-18 items-center justify-between gap-4">
        <a href="#top" className="flex min-h-11 items-center font-serif text-xl font-semibold md:text-2xl">
          {eventTitle}
        </a>
        <a
          href="#rsvp"
          className="flex min-h-11 items-center rounded-full border border-line bg-card px-5 text-xs font-medium tracking-[0.22em] text-accent uppercase hover:bg-mist motion-safe:transition-colors"
        >
          RSVP
        </a>
      </nav>
    </header>
  )
}
