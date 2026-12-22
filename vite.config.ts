import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig, type Plugin } from 'vite'
import { eventConfig, eventTitle } from './src/config/event.ts'
import { createImagePreload } from './src/utils/assets.ts'

// Make event metadata and the hero photo available before React loads.
let base = '/'
const eventMetadata: Plugin = {
  name: 'event-metadata',
  configResolved(config) {
    base = config.base
  },
  transformIndexHtml(html) {
    return {
      html: html.replaceAll('%EVENT_TITLE%', eventTitle),
      tags: createImagePreload(eventConfig.photoUrl, base),
    }
  },
}

// https://vite.dev/config/
export default defineConfig({
  base: '/oliviaRSVP/',
  plugins: [react(), tailwindcss(), eventMetadata],
})
