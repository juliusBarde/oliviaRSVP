import { useEffect } from 'react'
import { EventDetails } from './components/EventDetails'
import { Footer } from './components/Footer'
import { GiftSection } from './components/GiftSection'
import { Header } from './components/Header'
import { Hero } from './components/Hero'
import { RSVPForm } from './components/RSVPForm'

function App() {
  useEffect(() => {
    if (!('IntersectionObserver' in window) || !window.matchMedia) return

    const preference = window.matchMedia('(prefers-reduced-motion: reduce)')
    const targets = Array.from(document.querySelectorAll<HTMLElement>('[data-scroll-reveal]'))
    const revealed = new Set<Element>()
    let observer: IntersectionObserver | undefined

    function updateMotion() {
      observer?.disconnect()
      targets.forEach((target) => target.classList.remove('reveal-pending'))
      if (preference.matches) return

      observer = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            revealed.add(entry.target)
            entry.target.classList.remove('reveal-pending')
            observer?.unobserve(entry.target)
          }
        })
      }, { rootMargin: '0px 0px -24px 0px' })

      targets.forEach((target) => {
        if (!revealed.has(target) && target.getBoundingClientRect().top >= window.innerHeight) {
          target.classList.add('reveal-pending')
          observer?.observe(target)
        } else {
          revealed.add(target)
        }
      })
    }

    updateMotion()
    preference.addEventListener?.('change', updateMotion)
    return () => {
      preference.removeEventListener?.('change', updateMotion)
      observer?.disconnect()
      targets.forEach((target) => target.classList.remove('reveal-pending'))
    }
  }, [])

  return (
    <div id="top">
      <Header />
      <main>
        <Hero />
        <EventDetails />
        <GiftSection />
        <RSVPForm />
      </main>
      <Footer />
    </div>
  )
}

export default App
