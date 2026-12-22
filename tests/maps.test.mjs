import assert from 'node:assert/strict'
import test from 'node:test'
import { getMapUrls } from '../src/utils/maps.ts'

test('missing coordinates leave the existing placeholder in place', () => {
  assert.equal(getMapUrls(undefined, 'key'), null)
})

test('valid coordinates create directions without requiring an API key', () => {
  const result = getMapUrls({ latitude: -12.34, longitude: 123.45 }, '')
  const directions = new URL(result.directions)
  assert.equal(directions.origin + directions.pathname, 'https://www.google.com/maps/dir/')
  assert.equal(directions.searchParams.get('api'), '1')
  assert.equal(directions.searchParams.get('destination'), '-12.34,123.45')
  assert.equal(result.embed, undefined)
})

test('configured key creates an embedded map centered on the same coordinates', () => {
  const result = getMapUrls({ latitude: 0, longitude: -180 }, ' key ')
  const embed = new URL(result.embed)
  assert.equal(embed.origin + embed.pathname, 'https://www.google.com/maps/embed/v1/view')
  assert.equal(embed.searchParams.get('center'), '0,-180')
  assert.equal(embed.searchParams.get('key'), 'key')
})

test('invalid coordinates fail explicitly', () => {
  for (const coordinates of [
    { latitude: 91, longitude: 0 },
    { latitude: 0, longitude: -181 },
    { latitude: NaN, longitude: 0 },
  ]) {
    assert.throws(() => getMapUrls(coordinates, 'key'), /Invalid venue coordinates/)
  }
})
