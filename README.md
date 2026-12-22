# Christening invitation & RSVP

A single-page, mobile-first invitation built with React, TypeScript, Vite and Tailwind CSS.

## Getting started

Requires Node.js 22.13 or newer (or 20.19+).

```powershell
npm install
npm run dev
```

Open the URL Vite prints, including the `/oliviaRSVP/` path.

| Command           | Purpose                                   |
| ----------------- | ----------------------------------------- |
| `npm run dev`     | Start the development server              |
| `npm run build`   | Type-check and build into `dist/`         |
| `npm run preview` | Serve the production build locally        |
| `npm run lint`    | Run ESLint                                |

## Editing event details

Everything about the event (name, dates, times, venues, RSVP deadline, party size) lives in
[`src/config/event.ts`](src/config/event.ts). The page title and link-preview text follow it too.

To change the photo, add an optimized image to `public/` and set `photoUrl` to its
path, such as `/baby.jpg`. Aim for under 500 KB while keeping sufficient image
quality. The portrait is cropped to a 5:6 frame from the top. The configured
photo is preloaded using the deployment base path; leave `photoUrl` empty to
show the placeholder instead. The original image is retained as `public/baby.png`.

### Venue maps

To use a Google Maps **Share → Embed a map** link, copy only the iframe's `src`
URL into the venue's `googleMapsEmbedUrl`. This option does not require an API
key and takes precedence over a coordinate-based preview. Set `googleMapsUrl`
to a confirmed directions link, or provide coordinates as described below, to
enable the directions button; the embed link alone does not enable directions.

Add `coordinates: { latitude: ..., longitude: ... }` to each confirmed venue in
`src/config/event.ts`. Use signed decimal degrees, in **latitude, longitude** order:
latitude must be between -90 and 90, longitude between -180 and 180. Do not use
unconfirmed coordinates. With coordinates, the directions button opens Google Maps
without requiring an API key.

For interactive previews, enable the [Maps Embed API](https://developers.google.com/maps/documentation/embed/get-api-key)
in Google Cloud and create an API key. Restrict it to the Maps Embed API and the
website's allowed HTTP referrers (including your local development address if needed).
Create `.env.local` in the project directory:

```text
VITE_GOOGLE_MAPS_EMBED_API_KEY=your_api_key
```

Restart the development server after changing the file. Set the same variable in
your hosting provider's build environment before building for deployment. Vite
includes this key in browser code: it is **public**, not a secret, so Google Cloud
restrictions are essential. Never commit `.env.local`.

The coordinate-based map centers on the coordinates; it does not add a marker.
Guests' browsers contact Google when an embedded map loads. Without a shared
embed URL or API key, a placeholder remains but coordinate-based directions
still work. Without coordinates, an HTTPS `googleMapsUrl` enables directions;
otherwise the button says "Directions coming soon". A misconfigured API key
can cause Google to display an error inside the map; check the key restrictions
and Google Cloud settings.

The RSVP deadline is shown to guests but not enforced.

### Guest list

Manage invited names in the Supabase **Table Editor**, in the `guests` table. Replace
the sample names before sharing the invitation. Use distinct display names (add a
recognizable qualifier if two guests have the same name). Guests must select a name
from the suggestions to RSVP. Additional guest names remain optional.

## RSVP storage

RSVPs are saved to Supabase, with one response per guest. Selecting a name with an
existing response shows its details and allows editing. Concurrent changes to the
same guest use the last saved response.

**Privacy:** This shared-link design has no guest authentication. Anyone with the
site or its public Supabase configuration can read the entire guest list and all
responses, and can submit or change any guest's RSVP. The database policies are
intentionally public; do not use this design for private information.

To configure the client, add these values to `.env.local` in the project directory:

```text
VITE_SUPABASE_URL=your_project_url
VITE_SUPABASE_PUBLISHABLE_KEY=your_publishable_key
```

Find them in the Supabase project's **Connect** dialog. Restart Vite after changing
the file, and configure the same values in the hosting provider's build environment.
Vite exposes `VITE_` variables to visitors, so use only a publishable key here;
never use a secret or service-role key. Keep `.env.local` out of source control.

For a new Supabase project, run [`supabase/rsvp.sql`](supabase/rsvp.sql) once in
the SQL Editor. It creates the tables and public policies and adds sample guests.
Do not run it on a project where those tables already exist. The database limits
party size to 1–5; keep that constraint aligned with `maxGuests` in the event
configuration. Add authentication and redesign the policies if responses need
to be private or tied to individual guests.

### Family dashboard

The small **Family dashboard** link in the footer opens an email-and-password
sign-in and an attendee summary. Sign out when finished, especially on a shared
device. Closing the dashboard alone does not sign you out.

The dashboard requires an approved Supabase Auth account, but **the underlying
guest list and RSVPs are still public and editable by anyone**, as described
above. Dashboard authentication does not make the existing shared-link RSVP
data private.

To set up one administrator:

1. In Supabase **Authentication → Users**, add a user with your email and a
   new strong password and confirm the email. Do not put the password in the
   source code, environment variables, or chat. Copy the user's UUID.
2. In the SQL Editor, run [`supabase/dashboard.sql`](supabase/dashboard.sql).
   It preserves the existing tables, responses, and anonymous policies.
3. In the SQL Editor, run the following statement with the copied UUID substituted
   for `ADMIN_USER_UUID`:

   ```sql
   insert into public.dashboard_admins (user_id)
   values ('ADMIN_USER_UUID')
   on conflict (user_id) do nothing;
   ```

4. Open the dashboard and sign in with that account. Only IDs explicitly
   listed in `dashboard_admins` can use the dashboard function; other Supabase
   users are denied. Disable public sign-ups in Supabase Auth if they are not
   needed. To revoke access, delete the administrator's row in
   `dashboard_admins` or delete the Auth user.

The displayed response date is when the RSVP was first created, not when it was
last edited. An accepted party size includes the invited guest.

## Deploying

GitHub Actions builds and publishes `dist/` to GitHub Pages on pushes to `main`.
The Vite base path is `/oliviaRSVP/`; update it in `vite.config.ts` if the
repository name or hosting path changes.

In the repository settings, set **Pages → Build and deployment → Source** to
**GitHub Actions**. Under **Secrets and variables → Actions**, add repository
secrets named `VITE_SUPABASE_URL` and `VITE_SUPABASE_PUBLISHABLE_KEY`. Use the
same project URL and publishable key as the local configuration. These values
are included in the public website despite being stored as Actions secrets.
