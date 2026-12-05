# getrostrum.dev

The website for [Rostrum](https://github.com/rostrum-audio/rostrum), a stream mix console for
Linux. It is plain hand-written HTML and CSS with a little JavaScript: no framework, no build
step and no tracking code. The home page's two scripts run the interactive demo (sample data, no
network or storage) and add copy and pause buttons and scroll effects; the other pages have
none. Scripts, styles, fonts and images are self-hosted. Cloudflare processes serving/security
requests; deployed responses also advertise Network Error Logging. Web Analytics (RUM) injection
is turned off for this zone (2026-11-11). See [privacy.html](privacy.html) for these
distinctions.

Bugs and feature requests for the app go to the
[app repository](https://github.com/rostrum-audio/rostrum/issues).

## Files

| File | Purpose |
| --- | --- |
| `index.html` | Landing page |
| `changelog.html` | Release notes by version. Cloudflare Pages pretty URLs serve it at `/changelog` (same as `/privacy`); do not add a `/changelog` → `changelog.html` rewrite in `_redirects` or it loops with the `.html` strip. Keep in sync with the app's `CHANGELOG.md` |
| `privacy.html` | Privacy summary, linking to the app's full `docs/privacy.md` |
| `404.html` | Not found page (Cloudflare Pages serves it automatically); uses root-absolute paths |
| `style.css` | Shared stylesheet; light and dark follow `prefers-color-scheme`, while the header, hero, closing band and footer stay dark |
| `signal-flow.css` | The home page's signal-flow diagram |
| `demo.js`, `demo.css` | The home page's interactive demo: an HTML copy of the app window with sample apps and simulated levels. No network, storage, microphone or speakers |
| `site.js` | Home page only: scroll reveals, copy buttons, pause buttons for the looping animations, opening a linked folded guide (such as `#vod`), and closing the small-screen menu. The page works without it |
| `fonts/` | Geist and Geist Mono variable fonts, SIL Open Font License 1.1 (license files alongside) |
| `images/` | Logo lockups, release screenshots and the social preview |
| `favicon.svg`, `apple-touch-icon.png` | Icons |
| `_redirects` | Cloudflare Pages redirects, including the updater feed (below) |
| `_headers` | Security headers: a strict Content-Security-Policy and friends |
| `robots.txt` | Allows all crawlers |

## Hosting: Cloudflare Pages

Connect this repository in Cloudflare under **Workers & Pages → Create → Pages → Connect to Git**
with these build settings:

- Framework preset: **None**
- Build command: *(empty)*
- Build output directory: **`/`**

Every push to `main` deploys. Other branches get preview deployments.

Custom domains: `getrostrum.dev` and `www.getrostrum.dev`.

Web Analytics injection is a hosting setting, not authored site code. It is currently
disabled for getrostrum.dev (zone RUM off, site auto_install off). Do not weaken CSP.
Disabling Web Analytics does not itself disable Network Error Logging or request
processing. Re-check delivered HTML on both custom domains after hosting changes.

## The updater feed redirect

Rostrum's update checker fetches `https://getrostrum.dev/releases/latest.json` once a day. The
app's release workflow attaches `latest.json` to every GitHub release that is not a pre-release,
so the first line of `_redirects` sends that path to the newest one:

```
/releases/latest.json  https://github.com/rostrum-audio/rostrum/releases/latest/download/latest.json  301
```

Keep that line first and keep the path unchanged: released versions of the app have the URL built
in. Rostrum 0.5.0 is published; the redirect reaches a feed whose AppImage hash
and size match the public download. Do not change
this redirect to point at a local fixture or manually edit the public feed.

`/github` and `/download` are short links to the repository and the latest release.

Test after deploying:

```sh
curl -sI https://getrostrum.dev/releases/latest.json
```

Expect `HTTP/2 301` with
`location: https://github.com/rostrum-audio/rostrum/releases/latest/download/latest.json`. To
follow it all the way to the feed:

```sh
curl -sL https://getrostrum.dev/releases/latest.json
```

## Editing

Open `index.html` in a browser or serve it locally; there is nothing to build.
For release-content changes, inspect narrow and desktop layouts in light/dark mode.
Match download links and compatibility claims to the published release, and keep
source-build minimums separate from the tested AppImage environment. OBS captures
Stream Mix, VOD Mix and Rostrum Mic separately. Recording tracks 3–6 are optional;
readiness and matching assignments do not verify recorded sound.

The app screenshots in `images/` are source-build captures taken with the app repository's
isolated screenshot harness (`tools/ci/apps-screenshot.py --docs`): private PipeWire, WirePlumber
and D-Bus, offscreen. `mixer.png` was retaken for the Headphones and Stream faders (2026-11-18,
released in 0.4.0); the others come from the 0.3.0 release commit. Devices and app names are demo
fixtures. OBS is closed in the OBS page shot, so recording tracks show as unavailable. Never
capture the user’s live session. The home page shows only `mixer.png`, as the demo's no-JavaScript
fallback; the other screenshots stay for existing links. Replace the image URL’s `?v=` value with
the new image’s SHA-256 prefix when updating a screenshot, and update its dimensions, alt text and
caption. Stylesheets and scripts carry the same kind of `?v=` value: when `style.css`,
`signal-flow.css`, `demo.css`, `site.js` or `demo.js` changes, update its value in every page that
links it. Cloudflare lets browsers keep CSS and JavaScript for four hours, so an unchanged URL can
pair a new page with an old stylesheet. Preserve CSP and static assets. Keep everything
self-hosted: the Content-Security-Policy in `_headers` only allows scripts, styles, fonts and
images from this site, so inline `style` attributes, inline scripts and external resources will
not load (scripts can still set styles through `element.style`). Feature and privacy wording
follows the app's `README.md` and `docs/privacy.md`; update them together.

The demo follows the app: bus colours, default destinations, page layout and result strings
such as Check Mic's. Update `demo.js` when those change in the app. The demo also drives the
signal-flow figure through its `data-route` and `data-src` attributes, so keep them when
editing the figure.

## License

Apache-2.0. See [LICENSE](LICENSE).
