import type { ReactNode } from 'react'
import { eventConfig } from '../config/event'
import { resolvePublicAssetUrl } from '../utils/assets'
import { formatDate } from '../utils/formatDate'

export function Hero() {
  const { childName, photoUrl, eventName, date, ceremonyTime, ceremony } = eventConfig

  return (
    <section
      aria-labelledby="hero-title"
      className="container-page my-6 grid rounded-[2rem] bg-mist py-12 text-center md:my-10 md:grid-cols-2 md:gap-x-8 md:px-10 md:py-20 md:text-left lg:gap-x-12 lg:py-24"
    >
      <div className="hero-entrance md:col-start-1 md:row-start-1 md:self-end">
        <p className="eyebrow">You’re warmly invited</p>
        <h1
          id="hero-title"
          className="mt-5 font-serif text-[clamp(3.5rem,17vw,6rem)] leading-[0.92] font-medium tracking-tight break-words md:text-[4.25rem] lg:text-8xl"
        >
          <span className="block">{childName}’s</span>
          <span className="block text-accent italic">{eventName}</span>
        </h1>
      </div>

      <div className="hero-photo-entrance mt-8 md:col-start-2 md:row-span-2 md:row-start-1 md:mt-0 md:self-center">
        {photoUrl ? (
          <div className="mx-auto w-full max-w-[420px] rounded-t-full rounded-b-xl border border-line bg-mint p-2 shadow-[0_12px_28px_rgba(38,77,57,0.12)] md:max-w-[480px] md:p-3">
            <img
              src={resolvePublicAssetUrl(photoUrl, import.meta.env.BASE_URL)}
              alt={childName}
              fetchPriority="high"
              loading="eager"
              className="aspect-[5/6] w-full rounded-t-full rounded-b-md object-cover object-top"
            />
          </div>
        ) : (
          <div className="flex aspect-[6/5] w-full flex-col items-center justify-center gap-3 rounded-[10px] border border-dashed border-field bg-card text-muted">
            <Icon className="size-10">
              <rect x="3" y="4" width="18" height="16" rx="2" />
              <circle cx="9" cy="10" r="1.5" />
              <path d="m4 18 5-5 3 3 4-4 4 4" />
            </Icon>
            <p className="text-sm">{childName}’s photo goes here</p>
          </div>
        )}
      </div>

      <div className="mt-8 md:col-start-1 md:row-start-2 md:self-start">
        <p className="mx-auto max-w-md leading-relaxed text-pretty text-muted md:mx-0">
          A special day, a beautiful blessing. Join us as we celebrate a new beginning.
        </p>

        <ul className="mt-6 space-y-3 text-sm">
          <li className="flex items-center justify-center gap-3 md:justify-start">
            <Icon className="size-5 shrink-0 text-accent">
              <rect x="4" y="5" width="16" height="15" rx="2" />
              <path d="M4 10h16M8 3v4M16 3v4" />
            </Icon>
            <span>
              <time dateTime={date}>{formatDate(date, { weekday: true })}</time> · {ceremonyTime}
            </span>
          </li>
          <li className="flex items-center justify-center gap-3 md:justify-start">
            <Icon className="size-5 shrink-0 text-accent">
              <path d="M12 21s-6.500-6-6.500-11a6.500 6.500 0 0 1 13 0c0 5-6.500 11-6.500 11Z" />
              <circle cx="12" cy="10" r="2.500" />
            </Icon>
            <span>
              {ceremony.name}, {ceremony.address}
            </span>
          </li>
        </ul>

        <a href="#rsvp" className="button-primary mt-8 gap-3">
          Confirm your attendance <span aria-hidden="true">→</span>
        </a>
      </div>
    </section>
  )
}

function Icon({ className, children }: { className: string; children: ReactNode }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
    >
      {children}
    </svg>
  )
}
