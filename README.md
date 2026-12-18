# Co.Society V6 · Soho Home styling with liquid glass

Restyle of V4 in the manner of sohohome.com, with Apple-style liquid glass. V4 is untouched.

Run: `python3 -m http.server 4323 --bind 127.0.0.1 --directory V6` → http://127.0.0.1:4323/

## Look
- Warm cream ground (#F6F1EB), brand beige band (#DED9D4) for results, espresso footer.
- Black announcement bar, centered logo nav with small links left and right.
- Cardo serif headlines (free, Google Fonts) centered over full-bleed imagery; Hanken Grotesk body (free, Google Fonts) at 13–15px light. Both self-hosted in assets/fonts (latin + latin-ext). Maison Neue (paid) is removed.
- Square-cornered images with small captions underneath: category row, editorial staggered collage for How it works, live cases carousel.
- Underlined text links instead of secondary buttons. Bronze only on hairlines, list dividers, stat dividers and the ring on solid CTAs.

## Liquid glass (css/system.css, js/main.js)
- `.lg` clear, over photography, white text. `.lg--smoke` over bright or busy areas where white text must stay readable. `.lg--milk` over cream, ink text.
- Strong blur with raised saturation, specular rim brightest top left and bottom right, sheen in the upper half, soft lift shadow, springy press.
- Chromium only: real edge refraction. main.js draws a displacement map per pane and applies it via an SVG filter inside backdrop-filter. Safari and Firefox get the same glass without the bending.
- The nav turns into a smoked glass capsule once you scroll past the top.

## Placeholders
Case names and stats, the hero film (modal shows a still), and client data in the dashboard mock.

## Walk-in section (added)
A pinned section after the category row. An arched doorway in the cream wall opens to full screen as you scroll, the room comes closer more slowly than the doorway (it is further away), then the camera keeps walking forward while detail tags pin to the furniture and the live guide card arrives. Image: coastal-long-room.webp. Logic in main.js (`renderWalk`).

New images: living-arches, coastal-long-room, lounge-gallery, atrium-stair, kitchen-marble (.webp). Three of the supplied images were already in the site (villa-concrete, villa-stone, lounge-oak).

## Clickable dashboard (platform section)
Sidebar switches between four views; space cards, "Join in 3D" and "Step inside" jump between them.
- Spaces: Villa Lindhagen opens the unit selector, Hall Nineteen and Loft 31 open a live meeting.
- Unit selector: four homes drawn on the villa-concrete facade (SVG polygons in image coordinates, A-101/102 ground, A-201/202 upper). Click a home to update the detail panel (status, rooms, area, floor, price, floor plan, interior thumbnails). Sold homes disable Step inside. Data in main.js (`units`).
- Meetings: room view with Anna's cursor and a note, four participant tiles with a rotating active speaker, room arrows cycling five views (`rooms` in main.js).
- Analytics: four KPIs, visits chart, most visited rooms.
All figures are example data for a fictional project; the dashboard says so in its sidebar. Daniel and Sara use initials, not photos.
