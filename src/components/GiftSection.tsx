import { eventConfig } from '../config/event'

export function GiftSection() {
  return (
    <section aria-labelledby="gifts-title" className="border-t border-line py-20 text-center lg:py-28">
      <div data-scroll-reveal className="container-page">
        <h2 id="gifts-title" className="section-title">
          Gifts &amp; wishes.
        </h2>
        <p className="mx-auto mt-6 max-w-lg leading-loose text-pretty text-muted">
          Your presence and prayers are more than enough. If you’d like to give something more, a
          small contribution toward {eventConfig.childName}’s future would be appreciated, but never
          expected.
        </p>
      </div>
    </section>
  )
}
