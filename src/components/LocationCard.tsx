import type { Venue } from '../types/event'
import { getMapUrls } from '../utils/maps'

interface LocationCardProps {
  label: string
  venue: Venue
  date?: string
  time: string
}

export function LocationCard({ label, venue, date, time }: LocationCardProps) {
  const maps = getMapUrls(venue.coordinates, import.meta.env.VITE_GOOGLE_MAPS_EMBED_API_KEY)
  const embedUrl = venue.googleMapsEmbedUrl || maps?.embed
  const directionsUrl = maps?.directions || (venue.googleMapsUrl.startsWith('https://') ? venue.googleMapsUrl : undefined)
  const directionsClass =
    'mt-8 flex min-h-12 w-full items-center justify-center rounded-full border px-4 text-sm font-medium tracking-wide'

  return (
    <article className="flex flex-col overflow-hidden rounded-[10px] border border-line bg-card">
      {embedUrl ? (
        <iframe
          title={`Map of ${venue.name}`}
          src={embedUrl}
          loading="lazy"
          referrerPolicy="strict-origin-when-cross-origin"
          allowFullScreen
          className="h-56 w-full border-0 border-b border-line"
        />
      ) : (
        <MapPreview unavailable={Boolean(maps)} />
      )}
      <div className="flex grow flex-col p-6 md:p-8">
        <p className="eyebrow">{label}</p>
        <h3 className="mt-4 font-serif text-3xl leading-tight font-medium break-words">{venue.name}</h3>
        <address className="mt-2 text-muted not-italic">{venue.address}</address>

        <dl className="mt-6 grow space-y-3 border-t border-line pt-6 text-sm">
          {date && (
            <div className="flex justify-between gap-4">
              <dt className="text-muted">Date</dt>
              <dd className="text-right">{date}</dd>
            </div>
          )}
          <div className="flex justify-between gap-4">
            <dt className="text-muted">Time</dt>
            <dd className="text-right">{time}</dd>
          </div>
        </dl>

        {directionsUrl ? (
          <a
            href={directionsUrl}
            target="_blank"
            rel="noopener noreferrer"
            className={`${directionsClass} border-accent bg-mist text-accent hover:bg-accent hover:text-white motion-safe:transition-colors`}
          >
            Get directions
            <span className="sr-only">
              {' '}
              to {venue.name} (opens Google Maps in a new tab)
            </span>
          </a>
        ) : (
          <button type="button" disabled className={`${directionsClass} cursor-not-allowed border-dashed border-line text-muted`}>
            Directions coming soon
          </button>
        )}
      </div>
    </article>
  )
}

/** Decorative stand-in for a map; it does not depict the real location. */
function MapPreview({ unavailable }: { unavailable: boolean }) {
  return (
    <div className="relative">
      <svg
        aria-hidden="true"
        viewBox="0 0 400 160"
        preserveAspectRatio="xMidYMid slice"
        className="h-40 w-full border-b border-line bg-paper"
      >
        <path
          d="M-10 45L410 25M-10 120L410 105M70-10L100 170M290-10L260 170M100 75L270 68M180 34L190 170"
          fill="none"
          stroke="var(--color-line)"
          strokeWidth="6"
        />
        <path
          d="M200 98c-10-12-16-20-16-28a16 16 0 0 1 32 0c0 8-6 16-16 28Z"
          fill="var(--color-ink)"
        />
        <circle cx="200" cy="70" r="5" fill="var(--color-paper)" />
      </svg>
      {unavailable && (
        <p className="absolute inset-x-0 bottom-2 mx-auto w-fit rounded bg-card px-2 py-1 text-xs text-ink">
          Map preview unavailable
        </p>
      )}
    </div>
  )
}
