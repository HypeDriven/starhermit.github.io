# starhermit.com — running specification

> **This is the running specification: it describes what this site is today.** It is loaded into every
> Claude Code session at start. Any task that changes the site must update this document in the same
> change — see [Keeping this document current](#keeping-this-document-current).

The public marketing site for StarHermit, served at **starhermit.com** (GitHub Pages; `CNAME` carries
the hostname). It is the front door: it pitches the platform to players and to developers, hands out the
Windows, Linux and macOS clients, and links to the web dashboard and the developer wiki. It holds no account state and
calls no API of its own; the only third-party runtime dependency is Google Analytics.

## What's in the repo

| Path | What it is |
|---|---|
| `index.html` | The player-first homepage, with game discovery, publishing and optional downloads |
| `privacy.html` | The privacy policy, linked from the footer — same shell (nav, background, styles), prose only |
| `style.css` | Shared styling and the privacy page shell |
| `home.css` | Homepage layout, art-led hero, game cards, publishing panel and responsive styling |
| `robots.txt` | Allows public pages and assets to search engines and AI search crawlers; excludes development tools and workspace documentation, and advertises the sitemap. |
| `sitemap.xml` | Lists the English homepage/privacy policy and all 134 translated URLs (68 languages, 136 URLs). Excludes prototypes, downloads, fragment links and authenticated subdomains. |
| `llms.txt` | A concise public site guide with factual playing/publishing information and official links, including sign-in, age requirements and the payment roadmap. Supplementary discovery information, not an indexing or ranking guarantee. |
| `img/observatory.webp`, `img/observatory-mobile.webp`, `img/observatory-mark.svg` | Wide hero artwork, a closer mobile crop, and the observatory mark used for navigation and favicons. |
| `img/starhermit-social.svg`, `img/starhermit-social.png` | The observatory artwork and StarHermit wordmark composed into a 1200 × 630 social preview. Regenerate with `rsvg-convert img/starhermit-social.svg -o img/starhermit-social.png`. |
| `main.js` | UI behaviour only: a `js` class stamped on `<html>` as its first act (see below), reveal-on-scroll via `IntersectionObserver` (with a no-observer fallback that reveals everything), a `scrolled` class on the nav past the hero fold, and the footer year |
| `bg.js` | The deep-space background: a single fullscreen WebGL shader pass — Hubble-palette nebula, parallax starfields, a spiral galaxy, and a black hole with accretion disk and gravitational lensing. The camera pans as the page scrolls and keeps gliding while idle. A **lite mode** for coarse-pointer or small screens uses a cheaper shader, a smaller render target and a capped frame rate that drops further when idle. Absent WebGL, the canvas simply stays out of the way. |
| `img/*.webp` | Original game covers and retained artwork for older homepage experiments. |
| `img/games/*.webp` | Optimized local covers from game artwork and screenshots. |
| `tools/game-library.json` | Catalog snapshot with public game IDs, display names, copy, launch availability, creation dates, total stars and vote counts. |
| `tools/game-library.mjs` | Filters and ranks the snapshot, then renders the English cards, default feature and search metadata before localization. |
| `trailers/*.mp4` | Twelve-second trailers made from game footage, screenshots and published artwork, with original instrumental music and a branded title card. Each 960 × 540, 24 fps H.264/AAC file uses the card's `data-feature-arm` value with hyphens in place of underscores. |
| `localization/trailers.json` | Three English caption lines per game, keyed by `data-feature-arm`. The localization build embeds the translated lines in each homepage's `#locale-data`. |
| `trailers.js` | Connects the selected game to a shared native video dialog, its timed subtitles, description and localized play link. Runs after `experiment.js`. |
| `downloads/StarHermit.exe` | Frozen at Windows 0.3.17: only for the self-update of Windows clients built before 2026-11-18, which accept only starhermit.com URLs (see `version.json`). The build they take reads `https://engine.starhermit.com/clients/version.json` from then on, so this file is never replaced. The download button links to the asset of the `windows` release on this repo (https://github.com/HypeDriven/starhermit.github.io/releases/download/windows/StarHermit.exe). |
| `downloads/starhermit-client-linux-x86_64` | Frozen at Linux 0.1.17, as `StarHermit.exe`: the bare executable the self-updater of Linux clients built before 2026-11-18 swaps in. Not linked from the page. |
| `downloads/version.json` | The frozen self-update manifest of clients built before 2026-11-18: `{"version","url","size","sha256"}` for `StarHermit.exe` at the top level (all the older Windows clients can read), plus `windows-x86_64` and `linux-x86_64` under `platforms`. Those builds had no macOS app self-update, so it has no `macos-app` entry. |
| `.well-known/assetlinks.json` | Digital Asset Links for the Android client (`com.starhermit.client`): the SHA-256 of the StarHermit release key's certificate, which makes `https://starhermit.com/app/oauth-callback` a verified app link. A new or rotated signing key (or Play App Signing's key) must be added here, or the sign-in link stops opening the app. |
| `app/oauth-callback.html` | Where the Android client's browser sign-in ends (the API's `OAuth:FrontendRedirectUris:android` redirect, tokens in the fragment). Android normally opens the app on this address without showing the page; when the browser shows it anyway, its button hands the tokens to the app with an `intent://` link and the script drops the fragment from the address bar. No analytics or other third-party scripts, `noindex`, no referrer. |
| `app/link.html` | Where a Starhermit client's QR sign-in code points (`https://starhermit.com/app/link#r=<request id>`). The Android app opens this address itself (an app link: the same `assetlinks.json` covers it); any other browser lands here and is sent on to the web client at `https://dashboard.starhermit.com/#qr=<request id>`, which asks for the number shown beside the code before approving. The id travels only after `#`, so no server logs it, and the script drops it from the address bar. No analytics or other third-party scripts, `noindex`, no referrer. |
| `tools/stamp_client_version.py` | Compatibility entry point for the production deploy script. Validates arguments without stamping the homepage. |
| `StarHermit_Terms_of_Service.docx` | The authoritative Terms of Service document. The web dashboard's `terms.txt` is generated from this file (`../starhermit-com-dashboard/tools/extract_terms.py`) — changing the terms here changes the dashboard's hash and re-prompts every user. |

Client builds are never committed here. The download buttons link to GitHub release assets on this repo (`windows`, `linux`, `macos` and `android`), and current clients self-update from `https://engine.starhermit.com/clients/` (`../starhermit-client/tools/publish-*.sh`, or the production deploy script).

## Sections

1. **Hero** — a remote observatory tower takes its cues from a lighthouse keeper’s station. Midnight blue,
   ivory serif headings and the warmth of the tower’s amber window carry through to the library and publishing panel.
   “Free online games” and **Browse Games** lead into the library. The featured game has artwork, a description, **Watch trailer** and **Play free**.
   The header offers Games, Developers, Sign In, and the language picker.
2. **Game library** (`#play`) — the top five games followed by a native disclosure for the remaining 49.
   Each card shows its rank, average rating and description. Live games have a play link and a separate trailer button.
   Video loads only after a visitor requests it. The dialog offers native controls, the game description and a play link that stays available if playback fails.
   Closing the dialog releases the video and returns focus to the button. Without JavaScript the descriptions and game links remain available.
   The December 19, 2026 production snapshot includes 54 public games with at least one vote and an
   average of 3 stars or higher. The order uses the unrounded average, then catalog creation time
   (newest first), then game ID. Updates and redeployments do not change the creation date.
   Viper 11, SagaForge Red and TERRAIN RIDER have failed deployments and appear as unavailable.
   They keep their ranks but have no launch links, trailer buttons or featured placements.
   Each playable card, featured game and trailer links to `https://dashboard.starhermit.com/play/<game-id>`.
   The featured games in the structured data use the same URLs.
3. **Publishing** (`#developers`) — a short pitch for vibe-coded games, free server access, and creator-chosen
   monetization. The steps are sign in and click **Add Game**. Platform and integration details live in the wiki.
4. **Native Clients for Better Framerates!** (`#download`) — an initially expanded disclosure with amber Windows, Linux, macOS and Android download buttons and platform requirements.

The footer links to the dashboard, developer wiki, native clients, Discord, and legal and security pages.

### Search and AI discoverability

Both English production pages and their translations have unique titles/descriptions, absolute HTTPS canonical URLs, index/follow
directives with large image previews, Open Graph/Twitter metadata and static JSON-LD. The homepage
describes the Organization, WebSite, CollectionPage and five featured VideoGame items in an ItemList;
the privacy page describes the same Organization/WebSite and its WebPage. The ItemList mirrors the top five cards, including average ratings and vote counts.
No invented ratings, offers or unsupported rich-result claims are included.

The canonical homepage is `https://starhermit.com/`; the privacy policy remains
`https://starhermit.com/privacy.html`. Privacy-page home links use `/` rather than `index.html`.
Primary content and JSON-LD are present in the initial HTML and need no JavaScript to read.
The sitemap and `llms.txt` remain static files, without build dependencies. The wildcard robots policy
allows AI search crawling along with conventional search; it does not introduce separate training
permissions. Google AI search uses the same SEO fundamentals rather than special AI markup.

### Dashboard handoff

Account and publishing links open the dashboard root. Game links use the new dashboard's
`/play/<game-id>` route. The site appends `?lang=<language>` to both kinds of links.
The dashboard handles sign-in and Terms acceptance and retains the selected game through those steps.
The public homepage does not call the catalog API.

**Discord lives in the footer, never the hero.** It was a hero button once, on an invite
(`discord.gg/shugC9fMg`) that had expired — so the loudest control on the page led to Discord's
"Invite Invalid" screen, and nothing in this repo could notice.

The current invite is `discord.gg/pJ9QPGW9Tt`, verified against the Discord API as permanent:
`expires_at: null`, `max_uses: null`, guild `1531881098232070165` ("Starhermit.com"). **Verify any
replacement the same way before committing** — a default Discord invite lasts 7 days, and neither
GitHub Pages nor anything else here will ever fail a build over a dead one:

```
curl -s "https://discord.com/api/v10/invites/<CODE>?with_expiration=true"
```

It must return a guild object with `"expires_at": null` — not a non-null date, and not
`{"code": 50270}` ("Invite is expired").

## Homepage A/B experiment

The homepage uses navy surfaces with amber accents and a filled amber Sign In button.
The remastered layout keeps a compact library and publishing panel. The privacy page retains the WebGL background.

The rotating hero is separate from the ranked library. `experiment.js` selects among the 51 playable games.
Eligible browsers keep their assignment while other visitors get a random pick on each page load. The art, title, description, trailer and direct play link change as a unit while the rest of the page
is fixed. The dashboard copy must ship first to record new-account conversion and game launches.
The historical `hero_v2` enrollment closed November 9, 2026. See `experiments.md` for the current
test window, preview URLs, GA4 events, rollout and analysis. Standard GA4 remains active.

## Localization

The homepage and privacy policy have 68 language editions. English keeps `/` and `/privacy.html`;
67 translated pairs live at `/<language>/` and `/<language>/privacy.html`. Existing URLs remain stable,
including Brazilian Portuguese at `/pt/` and shared Spanish at `/es/` for Spain, Colombia, Chile,
Argentina and Ecuador. Shared French, Dutch and German also cover Belgium; Singapore has English,
Simplified Chinese, Malay and Tamil. Finnish and Swedish cover Finland. Hong Kong has separate
Traditional Chinese (`zh-HK`) and written Cantonese (`yue-HK`) editions, alongside English and the
existing Simplified Chinese edition. Taiwan Mandarin has a Traditional Chinese edition at `/zh-TW/`.
Taiwanese Hokkien (Taigi) is pending a dedicated translation. Japanese is available at `/ja/`.
Other national-language editions include German, Dutch, Italian, Finnish, Swedish, Estonian,
Vietnamese and Ukrainian (`uk`).

Coverage for Ukraine's diplomatic supporters uses the 20 highest-scoring European countries in the
April 2026 Razumkov Centre expert survey that endorsed the September 2026 joint declaration on
Ukraine. The survey measures overall support and the declaration establishes diplomatic backing.
In survey order, the countries are the United Kingdom, Germany, Lithuania, Estonia, Denmark, France,
Latvia and Norway (tied), Poland, Sweden, the Netherlands, Finland, Czechia, Romania, Italy, Spain,
Ireland, Bulgaria, Switzerland and Belgium.
[Razumkov Centre survey, pp. 13–14](https://razumkov.org.ua/images/2026/04/28/2026_European_integration_April_ENGL.pdf#page=13) ·
[September 2026 joint declaration](https://www.eeas.europa.eu/eeas/ukraine-press-stakeout-hrvp-kaja-kallas-eu27-member-states-andrii-sybiha-ukrainian-minister-foreign_en)

This adds Lithuanian (`lt`), Latvian (`lv`), Norwegian Bokmål (`nb`), Polish (`pl`),
Czech (`cs`), Romanian (`ro`), Irish (`ga`) and Bulgarian (`bg`). Norway also shares the
Northern Sámi edition, Ireland shares English, and Switzerland shares German, French and Italian.
Norwegian Nynorsk and Romansh are pending dedicated translations.

Recognized regional and Indigenous language editions include Catalan/Valencian, Basque, Galician,
Occitan, West Frisian, Limburgish, Danish, Breton, Corsican, Friulian, Slovenian, Greek, Albanian,
Croatian, Romani, Northern Sámi, Javanese, Sundanese, Madurese, Minangkabau, Balinese, Acehnese,
Batak Toba, Makassarese, Betawi, Hmong, Khmer, Quechua, Guaraní, Aymara, Venetian, Ligurian,
Lombard, Sicilian and Luxembourgish. Russian is also available for Estonia’s recognized Russian
minority. Hindi, Arabic, Bengali and Urdu remain available.

`localization/regions.json` records 32 regions, available shared language editions,
primary sources, and outstanding dedicated translations. Recognition includes national/co-official
status and regional, minority or heritage protection; these are not equivalent legal statuses.
The configured service does not cover every recognized language: examples include Low German,
Sorbian, Sardinian, Ladin, Mapudungun, Wayuunaiki, Ecuadorian Kichwa and Shuar. Those languages are
explicitly pending rather than published with English copy or a neighboring language. General Occitan
does not claim Aranese localization, general Quechua does not claim Ecuadorian Kichwa localization,
and standard Albanian/Greek/Croatian are not dialect-specific Arbëresh/Griko/Molise Croatian editions.
The regional inventory prioritizes widely used written languages rather than listing every protected
or endangered language. All generated translations are machine translations, not human-reviewed copy.

The header uses a keyboard-accessible disclosure dropdown with local SVG flags under `img/flags/`.
It works without JavaScript. Language switching preserves the current page, query parameters
and section anchor. `localization.js` saves the selection; an early script
restores it on the English homepage before analytics initialization. Explicit deep links
retain their language. Translated footers identify machine translation and link to the English original.
Arabic and Urdu use right-to-left layouts; country flags are image assets, independent of emoji fonts.

`localization/languages.json` supplies native names, directions, flag paths, localized play labels,
Open Graph locales, and translation-service identifiers when they differ from the public BCP 47 tag.
`tools/localize.mjs` generates static translated prose, metadata, JSON-LD, canonical and hreflang links,
and a sitemap of all 136 homepage and privacy URLs. English HTML outside the generated game library supplies the remaining copy. Generated locale additions have
`localization` comment markers.
`tools/localization-cache.json` stores translations, and `localization/manifest.json` records clean
English source hashes and the experiment script's hash. Game titles, brands, IDs, dashboard play links,
client downloads, and the authoritative Terms document retain their original values.
The translation fetcher masks game and brand names with opaque tokens, validates that the service
preserved them, and restores their exact spelling. A cache protection hash refreshes older unprotected
entries on the next online translation run. `localization/overrides.json` holds explicit UI corrections
and Hong Kong terminology; offline generation applies these after the service cache.
The separately deployed developer wiki still has the original ten language editions. Links use its
existing localized routes for those languages and its English root for other editions; this change
does not invent missing wiki routes or add translations to the dashboard/client repositories.

All 68 editions share the same artwork and video files. The player displays a native subtitle track in
the page language, with lines starting at 0, 3 and 6 seconds and ending at the title card at 9.5 seconds.
The chess subtitles sit beside the board. Game names and captured game interfaces remain as recorded.
The site translates the captions, card descriptions and trailer controls at build time.
The generated dictionaries retain the historical hero strings. No browser translation service is needed.

Development tooling uses Node.js 22+, Python 3, and `npm ci`. `npm run localize` rebuilds offline from
the cache; `npm run localize:refresh` sends changed public prose to Google Translate and updates it.
Missing cache entries fail generation instead of falling back to English. Translation work uses the
configured service identifier (Traditional Chinese uses `zh-TW`; Cantonese uses `yue`) while generated
URLs, document language, preferences, dashboard handoff and hreflang retain `zh-HK` and `yue-HK`.
`npm test` checks all pages, links, anchors, downloads, metadata, game names, source freshness, and
unchanged analytics/experiment code, plus region coverage, locale metadata, picker entries and sitemap
parity. `npm run test:browser` checks desktop/mobile, all languages, the homepage, privacy, image flags, keyboard controls, saved preferences, no-JavaScript access and playback for each featured game assignment.
Commit generated translations with any public copy changes. The site still publishes static files
through GitHub Pages without an application build.

The test command also runs offline translation-service regression checks for opaque name tokens,
altered identifiers, dropped-name recovery, and unsupported-language errors without network calls.
Translated legal copy allows long compound words to wrap on mobile screens. Browser checks can be
narrowed with `LOCALES=se,ru`, `WIDTHS=390`, or
`PRIVACY_ONLY=1` for focused regression checks; the default covers every locale.

## Constraints

- **No build step and no dependencies.** Plain HTML/CSS/JS, deployed as-is by GitHub Pages. The site
  calls no StarHermit API at runtime; the game artwork it shows is committed to `img/`.
- **Google Analytics (GA4 `G-W4D9C5NP9G`) is the one third-party script**, the standard `gtag.js`
  snippet in the `<head>` of *both* `index.html` and `privacy.html` — a page added later that omits it
  is a page with no traffic data. It loads `async` and nothing else depends on it, so a blocked tag
  costs measurement and nothing else. The privacy policy already discloses analytics cookies and
  analytics service providers; keep it that way if the tag is ever replaced or removed.
- **The page must be readable without JavaScript.** `.reveal` starts hidden only under
  `html.js`, and `main.js` adds that class as its first statement — so a blocked, 404'd or failed
  `main.js` leaves every word and every CTA visible instead of a blank starfield. `main.js` also
  loads *before* `bg.js`, and both are `defer`red, so the WebGL shader compile never delays the
  content. Do not reintroduce a bare `.reveal { opacity: 0 }`.
- **Outbound links rot silently.** Nothing here has a build step that could fail on a dead link —
  an expired Discord invite shipped as the hero's loudest button and stayed there. Re-check every
  outbound link whenever the site is touched.
- **Refresh the catalog snapshot as ratings change.** Match public, enabled games to aggregate
  ratings by `github:<id>`. Update `tools/game-library.json` using the original `CreatedAt`, sum of stars,
  vote count and hosted deployment status. Use `live: true` only for games with an active deployment.
  Add each new game's cover, MP4 and caption lines in `localization/trailers.json` before rebuilding.
  Run `npm run localize:refresh` for new copy or `npm run localize` for ranking changes, then `npm test`.
  The homepage is static and does not fetch ratings at runtime.
- **Keep search and AI-facing copy factual.** Planned checkout, payment methods, refunds and payouts
  must remain labelled as planned in visible copy. Metadata, structured data and `llms.txt` describe
  available functionality. Keep the *platform's* specs (`../starhermit/spec.md` and the sibling clients')
  strictly descriptive, and never cite marketing intent as evidence a feature exists.
- The client binaries are **published artefacts**: replace them by publishing new builds from
  `../starhermit-client` (the production deploy script does this), not by hand-editing anything here.

## Keeping this document current

**Every task that changes the site updates this file as part of the same change** — a new or removed
section, a changed download or link target, a change to the background renderer's modes, a new asset
committed for distribution. A change is not done until the spec matches it.

1. Describe the site's structure and what each part is for; the copy itself lives in `index.html` and
   does not need mirroring here.
2. When the Terms of Service document changes, say so in the same pass in
   `../starhermit-com-dashboard/spec.md` — the dashboard's gate re-prompts every user off its hash.
3. Edit in place, don't append a changelog; delete what stopped being true.
