# Suav Digital website

Three connected pages: `index.html` (landing), `about.html`, `portfolio.html`. Plain HTML, CSS and JavaScript. No build step, no dependencies.

## Open it
Double-click `index.html`, or host the whole folder on any static host (Netlify, Vercel, GitHub Pages, cPanel). The host must allow video "range requests" (all common hosts do).

## Edit content: `assets/js/data.js`
Everything editable is in this one file: Instagram link, location, client names (trust strip), the four service groups, the team and the portfolio videos.

Placeholders still to fill in:
- Founding story paragraph in `about.html` (`[ADD_FOUNDING_STORY]`)

## Add a portfolio video
1. Put the MP4 in `assets/video/` (H.264, about 720 px wide is plenty; see `tools/optimize-video.sh`).
2. Add one line to `projects` in `data.js`: file path and `t` (the second of the video to use as the still preview).
3. The portfolio shows the first 12 videos three across and the rest two across, followed by a Contact us button (Instagram).

## Rules built into the player
Videos load only near the screen and start paused. Hover (desktop) or the small play button (touch) previews one at a time, with sound when the browser allows it (the first hover before any click may start silent; the speaker button fixes that). Clicking a video opens it full screen with sound, with previous/next, Esc to close. The three videos at the top of About all play together, silent, and open full screen on click. Reduced-motion users get no autoplay.

## Theme
Light and dark, toggle in the header, one toggle for the whole site, remembered across pages. Colours and sizes are variables at the top of `assets/css/site.css`.
