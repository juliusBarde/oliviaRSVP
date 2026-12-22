import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig, type Plugin } from 'vite'
import { eventTitle } from './src/config/event.ts'

// Puts the event name into the static HTML so shared-link previews can read it.
const eventMetadata: Plugin = {
  name: 'event-metadata',
  transformIndexHtml: (html) => html.replaceAll('%EVENT_TITLE%', eventTitle),
}

// https://vite.dev/config/
export default defineConfig({
  base: '/oliviaRSVP/',
  plugins: [react(), tailwindcss(), eventMetadata],
})
