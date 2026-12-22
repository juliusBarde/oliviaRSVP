import assert from 'node:assert/strict'
import test from 'node:test'
import viteConfig from '../vite.config.ts'
import { eventConfig } from '../src/config/event.ts'
import { createImagePreload, resolvePublicAssetUrl } from '../src/utils/assets.ts'

test('resolves public photos under the deployment base', () => {
  assert.equal(resolvePublicAssetUrl('/baby.png', '/oliviaRSVP/'), '/oliviaRSVP/baby.png')
  assert.equal(resolvePublicAssetUrl('/baby.png', '/'), '/baby.png')
})

test('preserves external, relative, and empty photo URLs', () => {
  for (const url of ['https://example.com/photo.png', '//example.com/photo.png', 'baby.png', '']) {
    assert.equal(resolvePublicAssetUrl(url, '/oliviaRSVP/'), url)
  }
})

test('preloads the configured photo under the deployment base', () => {
  assert.deepEqual(createImagePreload('/baby-optimized.jpg', '/oliviaRSVP/'), [{
    tag: 'link',
    injectTo: 'head-prepend',
    attrs: {
      rel: 'preload',
      as: 'image',
      href: '/oliviaRSVP/baby-optimized.jpg',
      fetchpriority: 'high',
    },
  }])
})

test('preload respects external and missing photos', () => {
  assert.equal(createImagePreload('https://example.com/photo.jpg', '/oliviaRSVP/')[0].attrs.href, 'https://example.com/photo.jpg')
  assert.deepEqual(createImagePreload('', '/oliviaRSVP/'), [])
})

test('HTML preload follows the configured image and resolved base', () => {
  const plugin = viteConfig.plugins.find((item) => item.name === 'event-metadata')
  const originalPhoto = eventConfig.photoUrl
  try {
    plugin.configResolved({ base: '/preview/' })
    eventConfig.photoUrl = '/baby.jpg'
    assert.equal(plugin.transformIndexHtml('<title>%EVENT_TITLE%</title>').tags[0].attrs.href, '/preview/baby.jpg')
    eventConfig.photoUrl = 'https://example.com/photo.jpg'
    assert.equal(plugin.transformIndexHtml('').tags[0].attrs.href, eventConfig.photoUrl)
    eventConfig.photoUrl = ''
    assert.deepEqual(plugin.transformIndexHtml('').tags, [])
  } finally {
    eventConfig.photoUrl = originalPhoto
    plugin.configResolved({ base: '/oliviaRSVP/' })
  }
})
