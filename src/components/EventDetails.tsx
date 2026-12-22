import { eventConfig } from '../config/event'
import { formatDate } from '../utils/formatDate'
import { LocationCard } from './LocationCard'

export function EventDetails() {
  const { childName, date, ceremonyTime, receptionTime, ceremony, reception } = eventConfig

  return (
    <section aria-labelledby="details-title" className="border-t border-line py-20 lg:py-28">
      <div className="container-page">
        <div data-scroll-reveal className="mx-auto max-w-xl text-center">
          <h2 id="details-title" className="section-title">
            One special day.
          </h2>
          <p className="mt-5 leading-relaxed text-pretty text-muted">
            We’d love to celebrate {childName}’s baptism with you, followed by a gathering with
            family and friends.
          </p>
        </div>

        <div className="mt-12 grid gap-6 md:grid-cols-2 lg:mt-16 lg:gap-8">
          <LocationCard
            label="01 / Ceremony"
            venue={ceremony}
            date={formatDate(date)}
            time={ceremonyTime}
          />
          <LocationCard label="02 / Reception" venue={reception} time={receptionTime} />
        </div>
      </div>
    </section>
  )
}
