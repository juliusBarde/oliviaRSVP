import { EventDetails } from './components/EventDetails'
import { Footer } from './components/Footer'
import { GiftSection } from './components/GiftSection'
import { Header } from './components/Header'
import { Hero } from './components/Hero'
import { RSVPForm } from './components/RSVPForm'

function App() {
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
