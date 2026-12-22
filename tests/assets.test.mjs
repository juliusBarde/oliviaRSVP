import assert from 'node:assert/strict'
import test from 'node:test'
import { resolvePublicAssetUrl } from '../src/utils/assets.ts'

test('resolves public photos under the deployment base', () => {
  assert.equal(resolvePublicAssetUrl('/baby.png', '/oliviaRSVP/'), '/oliviaRSVP/baby.png')
  assert.equal(resolvePublicAssetUrl('/baby.png', '/'), '/baby.png')
})

test('preserves external, relative, and empty photo URLs', () => {
  for (const url of ['https://example.com/photo.png', '//example.com/photo.png', 'baby.png', '']) {
    assert.equal(resolvePublicAssetUrl(url, '/oliviaRSVP/'), url)
  }
})
