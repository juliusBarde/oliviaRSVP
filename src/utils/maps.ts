import type { Coordinates } from '../types/event'

export function getMapUrls(coordinates: Coordinates | undefined, apiKey: string | undefined) {
  if (!coordinates) return null

  const { latitude, longitude } = coordinates
  if (
    !Number.isFinite(latitude) || latitude < -90 || latitude > 90 ||
    !Number.isFinite(longitude) || longitude < -180 || longitude > 180
  ) {
    throw new Error('Invalid venue coordinates: latitude must be between -90 and 90, and longitude between -180 and 180.')
  }

  const position = `${latitude},${longitude}`
  const directions = new URL('https://www.google.com/maps/dir/')
  directions.searchParams.set('api', '1')
  directions.searchParams.set('destination', position)

  let embed: string | undefined
  if (apiKey?.trim()) {
    const url = new URL('https://www.google.com/maps/embed/v1/view')
    url.searchParams.set('key', apiKey.trim())
    url.searchParams.set('center', position)
    url.searchParams.set('zoom', '16')
    embed = url.toString()
  }

  return { directions: directions.toString(), embed }
}
