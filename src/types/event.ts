export interface Coordinates {
  latitude: number
  longitude: number
}

export interface Venue {
  name: string
  address: string
  coordinates?: Coordinates
  /** Google Maps "Embed a map" URL, if provided. */
  googleMapsEmbedUrl?: string
  /** Leave empty until the location is confirmed. */
  googleMapsUrl: string
}

export interface EventConfig {
  childName: string
  /** Path to a photo in `public/`, such as '/baby.jpg'. Empty shows a placeholder. */
  photoUrl: string
  eventName: string
  /** ISO format: YYYY-MM-DD */
  date: string
  ceremonyTime: string
  receptionTime: string
  /** ISO format: YYYY-MM-DD */
  rsvpDeadline: string
  /** Largest party size, including the person responding. */
  maxGuests: number
  ceremony: Venue
  reception: Venue
}
