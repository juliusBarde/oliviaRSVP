import type { EventConfig } from '../types/event.ts'

export const eventConfig: EventConfig = {
  childName: 'Olivia',
  photoUrl: '/baby-optimized.jpg',
  eventName: 'Christening',
  date: '2027-03-14',
  ceremonyTime: '10:00 AM',
  receptionTime: '12:00 PM',
  rsvpDeadline: '2027-03-07',
  maxGuests: 5,

  ceremony: {
    name: 'Archdiocesan Shrine of St. Francis of Assisi',
    address: 'Address to be confirmed',
    coordinates: { latitude: 10.2086835, longitude: 123.7585002 },
    googleMapsEmbedUrl: 'https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d12966.140542846313!2d123.7400461154713!3d10.208682981619395!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x33a9784e6d04b1df%3A0xb331f66ddf9ccff5!2sArchdiocesan%20Shrine%20of%20St.%20Francis%20of%20Assisi!5e1!3m2!1sen!2sph!4v1797908337068!5m2!1sen!2sph',
    googleMapsUrl: '',
  },

  reception: {
    name: 'Our Home',
    address: 'Address to be confirmed',
    coordinates: { latitude: 10.232097, longitude: 123.7663296 },
    googleMapsEmbedUrl: 'https://www.google.com/maps/embed?pb=!4v1797908587076!6m8!1m7!1sJfumc7ybXHS6T_CT7nO3mw!2m2!1d10.23258478423354!2d123.7682718514823!3f261.18795394899144!4f-0.2587530526105297!5f0.7820865974627469',
    googleMapsUrl: '',
  },
}

export const eventTitle = `${eventConfig.childName}'s ${eventConfig.eventName}`
