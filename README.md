# Oasis Delight

A housewarming invitation for Mishal and Lubna. The project uses static HTML, TypeScript, CSS and Vite. It runs without a backend. All fonts, photos and graphics are local.

## Review privately

After installing dependencies, run `npm run standalone` to generate **Oasis-Delight-Preview.html**. Open it in a browser to see the animated invitation offline. Tapping the date jumps to the reception. The circular arrow leads to the invitation. The bottom arrow returns to the beginning.

Directions and WhatsApp require an internet connection. The footer share link opens a draft in WhatsApp. On a local preview the draft contains the event details and the Google Maps pin. On the live HTTPS site it also includes the invitation link. WhatsApp needs a publicly reachable HTTPS page to generate its preview.

## Build from source

Use Node.js 22.12 or newer in the 22.x line, or Node.js 24. The project was checked with Node.js 24. If PowerShell blocks npm scripts, use `npm.cmd` in place of `npm`.

```sh
git clone https://github.com/asif-chittengadan/house-warming.git
cd house-warming
npm ci
npm run dev
```

Open the local URL printed by Vite. Stop it with Ctrl+C. To type-check the project, produce the production build in `dist` and serve it locally, run the following commands.

```sh
npm run build
npm run preview
```

The preview server serves the built website on a loopback address. The standalone file is for local review only. The hosting service should build the project from source so the social metadata has the right domain.

## Publish on Vercel after approval

1. Sign in to Vercel and select the intended Hobby team. To keep the existing production URL, open the existing **oasis-delight** project and connect `asif-chittengadan/house-warming` under **Settings → Git**. For a separate site, [import the repository](https://vercel.com/new) into a new project.
2. Use `main` for production. Choose the **Vite** preset and leave Root Directory set to the repository root.
3. Set Install Command to `npm ci`, Build Command to `npm run build` and Output Directory to `dist`. Choose Node.js 24 if asked.
4. Leave Vercel's automatic system environment variables enabled. The build picks the production hostname for the Open Graph links. To use a specific domain, set `SITE_URL` to the full HTTPS origin of that domain in Production, then redeploy. No API keys are needed. See [Vercel system environment variables](https://vercel.com/docs/environment-variables/system-environment-variables).
5. Choose **Deploy** only when ready to make the invitation available to anyone with the link. Copy the resulting production URL. Future pushes to the production branch can republish the site.
6. Open the URL in a private browser window without a Vercel login. Make sure the house loads, open Get Directions and check the reception time. Check the page source for `og:url` and `og:image` on the correct HTTPS domain. The image should open directly at `/facade.jpg`.
7. Paste the production URL into a WhatsApp draft to check the title and photograph. Check the share text from the website before sending. WhatsApp controls preview rendering and may cache earlier results. Share the production link with guests.

The HTML robots directive and Vercel's X-Robots-Tag header ask search engines to skip the page. Anyone with the URL can still view or forward the invitation. The public assets include two exterior images, the monogram, the line illustration, calligraphy and local fonts with licenses.

## Repeat the checks

With Chrome installed, run `npm test`. To include WebKit, install the browser engines first with `npx playwright install chromium webkit`. Tests use local files and intercept outbound links. They check the production metadata with a test domain, wording and family names, screen sizes, motion preferences, accessibility, navigation and the WhatsApp and Maps targets.

The countdown starts the reception at **30 December 2026, 17:00 IST** (11:30 UTC). It switches to an in-progress message until 21:00 IST (15:30 UTC), then thanks guests. The tests run with a simulated clock outside India.

## Content and assets

- `index.html` holds the copy, date, machine-readable start and end times, links and social metadata.
- `src/main.ts` handles the countdown, WhatsApp draft, parallax and reveal effects. If the event changes, update the draft text as well as the HTML and tests.
- `src/style.css` controls typography, responsive layout and motion.
- `public/facade.jpg` is the embedded front view from page one of the supplied PDF. The cover fits the architecture proportionally and extends the outer trees to fill wide screens.
- `public/oasis-delight.jpg` is the original WhatsApp JPEG, unchanged. The layout crops it responsively.
- `public/fonts` contains Cormorant Garamond, DM Sans and a Pinyon Script subset for “House Warming”. If that phrase changes, refresh its font subset. Font licenses are included in the folder and standalone preview.
- `public/bismillah.svg` uses [Bismillah Calligraphy by Asadwarraich and Mdktb](https://commons.wikimedia.org/wiki/File:Bismillah_Calligraphy.svg) (CC0) in walnut brown. The custom lettering in `public/insha.svg` reuses stems and marks from the same work.
- The other five Arabic phrases use local SVG outlines shaped right-to-left with HarfBuzz using [Changa](https://github.com/eliheuer/changa-vf) ExtraBold. The compound vowel marks are positioned without introducing gaps between letters. When changing a phrase, replace its SVG and corresponding Arabic alternative text in `index.html`.

