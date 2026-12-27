# CLAUDE.md

Project guidance for Come Hang (`come-hang`). The user-level CLAUDE.md (pointing to
`~/projects/claude-rules/CLAUDE.md`) holds every coding, formatting,
naming, comment, copy, testing, and commit rule; this file only adds what's
specific to this project.

## What this is

A progressive web app for planning a group get-together: group chat, an
event scheduler, notes on who's bringing what, and opt-in location
sharing on the day of an event. People can belong to more than one group.

**Read [ARCHITECTURE.md](ARCHITECTURE.md) before designing or building
anything.** It's the decision record from the planning conversations: the
Firebase setup, the data model, encryption, retention, invites, join
approval, billing, and every open question. It always reflects the
current decisions:
- **A new or changed decision updates it in the same change**, including
  every earlier passage the decision affects. Search the whole document for
  the topic (the data it touches, the section numbers that discuss it) and
  rewrite each passage that no longer holds, a Pros/Cons entry included, so
  nothing contradicts the latest decision. A new section never sits beside
  an old passage it overturns.
- **Passages are rewritten in place, never marked superseded**: git keeps
  the history, and the document stays a description of the present.
- **The header's "Last updated" line** moves to the date of the change,
  naming what changed.

## Status

Scaffolded: the app shell answering at one address, the global stylesheet, the
accessibility, interaction, and security suites, and the Firebase Emulator
harness with a rules suite and a functions suite. The security rules are
complete, each walked through with the user: `firestore.rules` covers every
Firestore collection in ARCHITECTURE.md's data model, `database.rules.json`
covers chat and presence, and `storage.rules` covers event and profile
photos. The
Cloud Functions so far are the membership mirror, group deletion, the removal
and offer notices, the offer decline, the daily run, the daily cleanup of
unused identities, the billing cutoff, the event retention's rewrite of a
group's events, and the pushes, with the
push token rules, including the activity pushes for chat, join requests,
and key requests, and the purchase's Polar checkout and
webhook. The app has its Firebase services, created on first use, the identity
bootstrap, the group key encryption, group creation and the group list,
joining through an invite with a member's approval, the membership changes
(names, activity, leaving, removal, link rotation, and settings), and
ownership offers and notices, events with their bring-lists, chat with its
on-device history, presence, location sharing, push
notifications, Google linking and recovery with the group keys shared again,
and buying the upgrade. The first screens are built: the landing page, which a
phone holding no identity sees, with its trust section, its route through a
get-together whose pins drop in and whose group gathers as the page scrolls,
and its free tier beside the upgrade, the group frame with no group, which a
phone holding an identity in no group sees, its group tabs turned off, saying
why, its content the welcome, and its Settings the phone's and account's
parts, the form for starting a group, the group frame with its rail, its switcher and sheet, and
the group chat with its next event, pinned as a card that opens a sheet below
1,100px and shown in a panel beside the chat from 1,100px, each with the live
bring-list, the section tabs, the Events section with its form for planning,
changing, and cancelling events, whose place field suggests the group's
earlier places kept on the device, and which lists events to come under
"Upcoming Events" and keeps ended events under "Previous Events" until
they're deleted, each event's photos in its details,
shared from its start, shown as a grid that opens a viewer to save or
delete them, a saved WebP photo converted to JPEG, and announced in the chat once a burst of uploads ends, the
People section with the invite link, the
people waiting to join, whom any member approves, declines, or blocks, the
members waiting on a new phone for the group's key, which any other member
shares, and the members, and the Settings section. There the owner renames the
group, sets its chat retention and how long ended events stay, 1 day, 3
days, or a week, which moves the group's events still to go, offers the group to a member, who accepts or
declines, and deletes it by name, a member leaves, and anyone picks light or
dark and turns notifications on or off for their device, links Google, buys
the upgrade, and reads About, with the maker's note, the version, links to the
maker's website and the source code, a tip on Ko-fi, and a support form
posting to Netlify Forms. The landing page and the welcome get a linked
member's groups back on a new device.
The Map section, drawn without a street map, shares a member's location for an
event from 3 hours before it starts, lists everyone sharing with their
distance, direction, and freshness around a plot, and posts "I'm on my way"
and "I've arrived" to the chat as status lines, the sharing running across
sections and resuming after a reload. An invite link opens the join screen,
branded with the app's mark, name, and headline and a "What is Come Hang?"
that opens the landing page and leads back, which asks for a joiner's name
and an optional note, waits for a member's
approval, offers to withdraw the request, and opens the group once they're let
in. A new joiner or a new device sees a group's chat from its arrival on,
since chat from before isn't sent between devices.
The landing page, the welcome, and the group list also join with a pasted
invite link. In another app's built-in browser, such as Facebook's or
Messenger's, a screen leading out comes first, its button opening the same
address in the installed app or the browser on Android and in Safari on an
iPhone or iPad, with the menu steps, the link to copy, and a way to carry on
there. On an
iPhone or iPad in Safari an install screen comes first, keeping an invite's
link to copy, with a way to carry on in Safari, and where a browser offers its
own install prompt, a note on the first screens and Settings offer it. The
privacy policy and terms are written, as static pages at `/privacy` and
`/terms` and in a sheet from Settings, and the landing page, the welcome, and
the join form link both. Settings, with or without a group, deletes someone's
data, handing each group they own to its earliest member. A sheet titled
"While you were away" opens over any screen when notices are waiting, or
arrive, such as a removal or an answered offer, and "Got it" or any other
way of closing it dismisses them all. Its "Waiting on you" part lists what
a member can act on, such as a join request, a key request, or an
offer of a group, each once per device, with a Review that opens the section
at the item and flashes it, and a coral dot marks the tabs, the rail, the
switcher, and the group sheet while anything waits. Adding to or claiming
from a bring-list posts a quiet line to the chat, which opens the event at
its list, and a card above the chat offers notifications on a device until it's answered.
A member's one profile photo, set in Settings' "Your profile", shows in every
group's avatars, each group keeping its own encrypted copy. A chat message can carry
one photo, shrunk, encrypted, counted against daily limits that follow the
owner's plan, fetched by each member's device before its message leaves the
server, and deleted from the server with it, or sent to a running event's
photos instead. Each device keeps its chat photos for 3 months by default,
changed or cleared in Settings' "Storage on this device", and a card above
the chat says when space runs low. Offline, a banner
says so, chat messages wait on the device and send once back online, and
other changes are paused with a note saying they have to wait. Online but with
the chat unable to reach its database, the banner says that instead, messages
wait the same way, and the Map's status lines are paused.
The app's one service worker opens it offline and shows pushes, a tap on one opening its
group at the section its news is in, and a new version of it takes over without
waiting for the app to close. An open app then reloads into it while hidden
once nothing would be lost, such as a draft, a picked photo, an open sheet, or
a message on its way, and otherwise offers a Reload note above the screen. In development, a member switcher on the
screen's edge acts as the members of a demo group it seeds, one tab per
member. Next steps are in ARCHITECTURE.md's Section 14.

**Design tokens**: the chosen design's colors, fonts, and text widths are
in `src/styles/styles.css`, with no placeholders left.

## Commands

```
npm run dev                  # Vite dev server, against the emulators
npm run emulators            # the Emulator Suite the dev server uses
npm run icons                # rebuild public/'s icons from design/brand
npm run build                # type check what ships, then production build to dist/
npm run lint                 # ESLint across the repo
npm run og-image             # rebuild public/og-image.png from design/og-image
npm run screenshots          # rebuild the landing page's app screenshots, in the emulators
npm run typecheck            # tsc -b, plus the Cloud Functions
npm test                     # every suite, browser suites in all three engines
npm run test:accessibility   # the pre-commit accessibility scan
npm run test:client          # the app's own code, in all three engines
npm run test:functions       # Cloud Functions, end to end in the emulators
npm run test:interaction     # navigation and interaction feedback
npm run test:rules           # Firestore, Realtime Database, and Storage rules
npm run test:security        # headers policy, build secrets, npm audit
npm run test:seo             # the head, its card and icons, the manifest, crawler files
npm run test:worker          # the service worker, offline, in the build
```

The suites start their own dev server on port 5200, and the security and
worker suites a production build served by `vite preview` on 5201 (sibling projects use
5190 through 5199), so they never touch a dev server already running.
`npm test`, `npm run test:rules`, and the accessibility and interaction suites
run inside `firebase emulators:exec`, which starts the Firestore emulator on
8200 (ease-my-life's uses 8080), the Realtime Database emulator on 8210, and
the Storage emulator on 8220, under the `demo-come-hang` project, which can't
reach a real one. The browser suites add the Auth emulator on 8240 and the
Functions emulator on 8230, built first, since their states reach a group by
creating one through the app (`steRunFun` in `tests/support/states.ts`) and its
chat needs the membership mirror a function writes; the rules suite runs in a
session of its own, so no trigger reacts to its seeds. The security suite's
policy check skips the states with a group, since its production build has no
Firebase project.
`npm run test:client` builds the functions and runs in its own session,
with the Auth emulator on 8240 and the Functions emulator on 8230 beside
Firestore, the Realtime Database, and Storage, since the app calls callables and the
triggers' notices are part of what it checks, and `npm test` runs it after
the browser and rules suites. The Storage
emulator's rules read that project's Firestore alone, so the Storage spec
seeds it, and the Firestore spec keeps its data under projects of its own.
`npm run test:functions` builds the functions and runs them in their
own emulator session, with the Functions emulator on 8230 and the Auth
emulator on 8240 for callers' sign-ins, since their triggers write data the
other suites clear, and `npm test` runs it last. Its specs run one
at a time, since each clears the data the next one's triggers write.
Playwright's loader can't link the HTTP functions' module, so the purchase
spec runs the checkout and webhook in a Node process of their own,
`tests/support/purchase-child.ts`, which loads the functions' build, and the
App Check spec serves the callables' build over a local HTTP server in
`tests/support/app-check-child.ts`, calling each without a token. It
can't link the Admin SDK's Auth module either, so the identity cleanup spec
runs the cleanup in `tests/support/cleanup-child.ts` the same way. The
Admin SDK's default Storage bucket there is `demo-come-hang.appspot.com`. The
emulator can't fire a v2 scheduled function, by itself or on request, so
the daily run's spec imports it and calls its handler through its `run`
method, in the test process, against the same emulators. There's no FCM
emulator either, so pushes under the emulator land in an `emulatorPushes`
collection the specs read, and `npm run test:functions` sets
`FUNCTIONS_EMULATOR=true` for the test process so the in-process run does
the same. The app, the functions, and the specs share the Realtime Database's default
instance, `demo-come-hang-default-rtdb`, where the emulator loads
`database.rules.json`; `functions/src/setup.ts` names it under the emulator,
and specs open it through `DBS_URL_STR` in `tests/support/database.ts`. Under WSL2 the system clock steps back by a couple of seconds now and then
during heavy test runs (measured 2026-10-29), so a spec never relies on two
times stamped seconds apart landing in order: `joiWaiFun` in
`tests/support/client.ts` waits until the clock is 3 seconds past a join
before sending messages the member must read, and other checks set their
times explicitly. The
emulators need Java, 21 installed.

## Project facts

- **Kind of site** (per the SEO rules): a web app. Its public addresses (the
  root, which a signed-out visitor meets as the landing, and the legal
  pages) are indexed; every screen behind identity or holding personal data
  carries `noindex`. Live URL: https://comehang.app (domain
  registered 2026-10-22, live since 2026-11-09). Since the app answers at one
  address, `index.html` holds the one title, description, and canonical
  (decided 2026-10-30): "Come Hang: plan get-togethers with your group",
  described as "Plan get-togethers with your group in one place: chat, set
  the date, see who's bringing what, and find each other on the day." The
  sitemap lists the root and the legal pages.
  The social preview card is `public/og-image.png`, rendered from
  `design/og-image/card.html` by `npm run og-image`.
- **Support email**: support@comehang.app.
- **Device, not phone** (decided 2026-11-07): the app's copy, its documents,
  and its pushes say device wherever they mean the device someone uses, since
  phone reads wrongly, even like a bug, on a tablet or a computer. "Phone"
  stays only where it means a phone-sized layout, or names the iPhone.
- **Stack**: Vite, React, React Router, TypeScript (`strict` on from the
  first file), and `vite-plugin-pwa`, building the app's one service
  worker, `src/service-worker.ts`, which caches the app for offline use and
  shows pushes, type checked through `tsconfig.sw.json`.
- **Backend**: Firebase on the Blaze plan (Auth, Firestore, Realtime
  Database, Cloud Messaging, Storage, Cloud Functions, App Check). No
  other server.
- **Hosting**: Netlify.
- **Location** (decided 2026-10-28): every Firebase service in us-central1.
- **Cloud Functions** (decided 2026-10-28): Firebase's standard `functions/`
  folder with its own `package.json`, compiled from TypeScript to the
  git-ignored `functions/lib` on Node 24. Its entry, `functions/src/main.ts`,
  imports each function from its module and exports them all, an exception
  to the no-barrel-files rule, since Firebase deploys exactly what that one
  file exports. Every function spreads `FUN_OPT_OBJ` from
  `functions/src/setup.ts` into its options (us-central1, at most 10
  instances).
- **Environments**: the Firebase Emulator Suite for development and
  automated tests, plus two real Firebase projects, live and staging
  (staging backs Netlify deploy previews).
- **Client storage**: raw IndexedDB, no wrapper library.
- **Security suite** (per the security testing rule): the baseline lives in
  `tests/security/`, checking `public/_headers` and the production build. The
  build fills in `_headers` and `_redirects` for its own Firebase project
  (`deploy-files.ts`, from `VITE_FIREBASE_CONFIG`), so the policy opens only
  that project's addresses, and the suite checks the files filled in for a
  stand-in project and for none, as its own build has none. Its secret search
  runs on that project-less build, so the Firebase web config's browser key,
  public by design, never meets its Google key pattern.
  Location sharing opened `geolocation` to the app's own origin
  (`geolocation=(self)`), and keeping the screen on while sharing opened the
  screen wake lock the same way (`screen-wake-lock=(self)`), both of which
  the headers spec checks.
- **Firestore SDK override**: the Firestore SDK's Node build pins
  `@grpc/grpc-js` to 1.9, which carries a high advisory and failed the
  security suite's audit, so `package.json` overrides it to 1.14.6 under
  `@firebase/firestore` only. The browser build never loads gRPC; the rules
  suite runs on the override. Drop it once the SDK moves past 1.13.5 itself.
- **UI**: built in-house, no component library.
- **Section links** (per the section links rule): the rule doesn't apply,
  since the app moves between screens and has no links to sections of a
  page. If the public landing page gains in-page links, the rule applies
  to that page then.
- **Main content** (per the skip link rule): each screen holds its content
  in `<main>`, rendered by `MaiAreCom` in `src/ui/main-area.tsx`. On the
  form for starting a group that's the whole screen; in the group frame it's
  the open section, or with no group the welcome or Settings, past the rail,
  the bar, and the section tabs.
- **Breakpoints** (per the breakpoint rule): 720px, where the group frame
  switches from the phone's bar, sheet, and bottom tabs to the wide screen's
  rail and column of sections, and 1100px (decided 2026-10-30), where the
  next-event panel joins beside the chat, replacing the event pinned above
  it. Layout queries measure the app container, `appRooDiv` in
  `src/app.module.css`.
- **Scroll restoring** (an addition to the scroll position rule, decided
  2026-10-30): a screen renders once the app has checked for groups, a
  moment after load, so a reload's restore waits for the screen host's ready
  signal (`scrReaFun` in `src/ui/scroll-top.ts`) as well as the fonts before
  its second jump. While the check runs, the waiting screen
  (`src/screens/loading.tsx`) shows the mark's three typing dots, but only
  once the wait passes 300ms, so a quick launch never flashes them.
- **Layout** (decided 2026-10-29, ARCHITECTURE.md Section 14): wide screens
  get a rail of groups, the group's sections, its content, and a next-event
  panel; phones get a group switcher in the header, the sections as bottom
  tabs, and the next event pinned above the chat, which leads on the day of
  an event.
- **Visual design** (decided 2026-10-29, from the design pass's canvas):
  Dusk's colors, a periwinkle main accent (`#4A4FC9`) with a coral spark on
  cool off-white (`#DD6248` in light mode, deepened from the canvas's
  `#E9735D` to reach 3:1 on the page); every member gets their own color,
  `--mem-001-col` to `--mem-050-col`, carried by their avatar, their claims,
  and their status lines; Bricolage Grotesque for headings and Figtree for
  text, self-hosted in `src/assets/fonts/`. Every color token holds its light
  and dark values in one `light-dark()`, and `src/platform/color-mode.ts`
  keeps a light or dark choice that overrides the phone's setting.
- **Brand artwork** (decided 2026-10-29): the source files live in
  `design/brand/`. The mark is a map pin tilted 35 degrees so its point reads
  as a speech bubble's tail, with a subtle inward cut just above the tip and
  three typing dots, the middle one coral (`icon.svg`); smaller sizes drop to
  one coral dot (`icon-small.svg`) and then the outline alone
  (`icon-tiny.svg`). Android's launcher icon, the manifest's maskable one,
  draws the mark in periwinkle on a pale tile instead (`icon-light.svg`,
  decided 2026-11-10), since Android's themed icons are built from an icon's
  own light and dark parts and the periwinkle tile came out inverted beside
  other apps; every other icon keeps the periwinkle tile. The wordmark is
  "Come Hang" in Bricolage Grotesque,
  extra bold. `monogram.svg`, a "ch" monogram, wasn't chosen and is kept
  unused in case it's useful later.
- **Routing** (decided 2026-10-25, an app rather than a website): the app
  answers at one address, its root. React Router stays, with a single path:
  - **Unknown addresses** render a redirect that replaces the address with
    the root, so the bar never keeps a path the app doesn't use and back
    doesn't return to it. There's no 404 page (the "Required Pages: 404"
    rule's app exception).
  - **Screens are history entries, not paths**: moving to a screen adds an
    entry that records the screen in its state, so the back gesture walks
    back through screens while the address stays the root. Built with the
    first screens.
  - **Entry addresses** carry something in from outside, such as an invite
    link (`/join/<token>`) or a notification's target: the app reads one as
    it starts, acts on it, then replaces the address with the root. Both
    are built: a tapped push leads to `/open/<group>/<section>`, which
    opens the group at the section, and when the app is already open the
    service worker sends it that address instead.
- **Legal pages** (decided 2026-10-25, built 2026-11-03, following
  ease-my-life): the privacy policy and terms have fixed addresses,
  `/privacy` and `/terms`, which Google's sign-in verification and app
  listings ask for. The text lives once, in `src/legal/text.tsx`.
  `privacy.html` and `terms.html` at the repo root are Vite build inputs
  using the app's fonts and colors, the build rendering each document into
  its page so it reads without JavaScript, and `_redirects` serves each at
  its extensionless address ahead of the every-path rewrite. Settings opens
  each in a sheet, offline too, where a link from one document to the other
  switches the sheet, and the landing page, the welcome, and the join form
  link both
  under their first step. Their facts: Gary S. Walton, an individual in
  Missouri, runs Come Hang; Missouri law governs the terms; users must be
  18 or older; the upgrade is refunded in full on request within 14 days;
  support@comehang.app is the contact for privacy too. A change to how
  data is kept or shared updates the policy in the same change.
- **Text fields are 16px** (decided 2026-11-14, an exception to the type
  scale and the rem-first rule): iPhone Safari zooms the page in when a text
  field set below 16px takes focus and leaves it zoomed, which pushed
  controls off screen, while the body's step is about 14.6px and the next is
  19.3px. So every text field, text area, and dropdown reads
  `--fon-siz-fie`, `max( var( --fon-siz-p01 ), 16px )`, in
  `src/styles/styles.css`'s Font Size Tokens beside the scale rather than
  as a step of it. The literal 16px is iPhone's own threshold, and the
  `max()` keeps a field growing with the body when someone raises their
  browser's text size. An audit leaves both as they are. Stopping the zoom
  through the viewport tag (`maximum-scale=1`) was ruled out, since it
  also blocks pinch zoom on Android.
- **Horizontal sizing** (decided 2026-10-25): every horizontal size, widths
  and spacing alike, reads the horizontal rhythm, `--hor-rhy-*` (the
  viewport width divided by powers of the core design number). There's no
  `--spa-hor-*` family. A value that gets too small or too big on some
  screens becomes fluid, `clamp()` with a `--hor-rhy-*` step in the middle
  and fixed ends written as a vertical rhythm step times `1rem`, as the
  gutter, the skip link's padding, and the horizontal spacing tiers do.
- **Layout and spacing** (per the global grid-first and spacing tier
  rules): grid with areas named after each child's class, and five
  spacing tiers, each two rhythm steps below the one above it, starting
  from p04 vertically and horizontal rhythm step 14 horizontally (decided
  2026-10-22, horizontal moved to the horizontal rhythm 2026-10-25). Each
  horizontal tier is clamped between its vertical step and the next step up
  (decided 2026-10-30), since the horizontal rhythm alone shrank them to 1 to
  10px on a phone:

  | Tier | Tokens | Vertical | Horizontal | Separates |
  |---|---|---|---|---|
  | 1 | `--tie-ver-001` / `--tie-hor-001` | p04, ~44.9px | step 14, ~44.9px - 59.4px | The page frame: the tab bar or header and a screen's content |
  | 2 | `--tie-ver-002` / `--tie-hor-002` | p02, ~25.6px | step 12, ~25.6px - 33.9px | Sections of one screen |
  | 3 | `--tie-ver-003` / `--tie-hor-003` | bas, ~14.6px | step 10, ~14.6px - 19.3px | Items in a list; a heading and its content |
  | 4 | `--tie-ver-004` / `--tie-hor-004` | m02, ~8.3px | step 8, ~8.3px - 11px | The parts of one item (title, details, actions) |
  | 5 | `--tie-ver-005` / `--tie-hor-005` | m04, ~4.7px | step 6, ~4.7px - 6.3px | The pieces of one part (an icon and its label, a label and its field) |

## Page speed

Added 2026-12-27, from PageSpeed's phone report on the landing page (87 for
performance, with 520ms of blocking time). Each finding was measured with
Lighthouse 13 against the build, served with compression and the year's
cache, five runs each.
- **Fixed**:
  - **Long tasks**: the landing route found each pin's place along its line
    by sampling the whole line every 4px, once per pin, which held the page
    for two tasks of about 300ms each in Lighthouse's slowed phone, once per
    measure as fonts and images arrived. Since each curve ends on a pin, it
    now measures the line drawn up to each pin, which took blocking time from
    about 430ms to 0 to 20ms. `tests/interaction/landing.spec.ts` checks the
    pins drop in order.
  - **Images**: the screenshot script saves each screen at 280, 330, 420,
    and 585px (`src/screens/landing/shot-widths.ts`), and the hero and the
    route offer them through `srcSet` and `sizes`, measured in all three
    engines: PageSpeed's test phone takes the 280 and 330px copies, a 3x
    phone the 420 and 585px ones.
  - `_headers` caches `/assets/*` for a year, immutable.
  - `public/llms.txt` sums up the app and links its three pages, which the
    SEO suite checks against the sitemap, and `_redirects` answers every
    `/.well-known/` address with a 404 above the fallback. The service worker
    leaves both, and `robots.txt` and `sitemap.xml`, to the network.
  - `build.sourcemap` is on, since the repository is public. The security
    suite's secret search reads the maps, and its development tools search
    skips them, since a map holds the tools' unused source as text.
  - **Layout shift** (found in the report after that deploy, 0.063 on the
    phone and 0.068 on the desktop): the landing page's text first drew in a
    fallback font, and Figtree swapping in moved the hero's screenshots down.
    A build-only plugin (`fonPreFun` in `vite.config.ts`) preloads Figtree's
    Latin file from every built page, ahead of its stylesheets, which took the
    shift to 0 in Lighthouse's desktop run and in a throttled phone. Bricolage
    Grotesque isn't preloaded, since adding it changed nothing more, and the
    preload placed after the stylesheets, where Vite puts a plugin's tags,
    moved the desktop's first paint from about 310ms to 640ms.
    `tests/seo/preloads.spec.ts` checks the preload and its place, and that
    the page fetches the font once (in Chromium and Firefox, since WebKit
    reuses a preload only when the file may be cached, as Netlify allows and
    the preview server doesn't).
  - **The largest paint's priority**: the hero's Map screenshot, the desktop's
    largest paint, is fetched at high priority, which the landing spec checks.
    It isn't preloaded from `index.html`, which every launch loads, since
    someone with a group never sees the landing page.
- **Accepted, with their measured cost**:
  - **Unused JavaScript and CSS** (about 244 KB and 11 KB): the landing page
    loads the whole app, Firebase about 560 KB of its 1.24 MB, through the
    screen host's imports, `main.tsx`'s photo pruning, and the offline
    banner. A landing-only build of 287 KB (92 KB compressed) scored 97 in
    every run, its paint at 1.0s to 1.5s, where the full build alternates
    between about 91 (paint at 2.6s) and 100 (1.0s). Splitting the app
    would take that, and is left for later, planned below.
  - **Render-blocking CSS** (about 300ms in Lighthouse's estimate): the rule
    keeps stylesheets as files.
- **Hosts add nothing**: Netlify's badge and Cloudflare's measurements
  weren't on any page, fetched live with a browser's user agent on
  2026-12-27. Cloudflare's Email Address Obfuscation was injecting its
  decoding script into `/privacy` and `/terms`, which name the support
  address.
- **Where it stands**: after the layout shift fix deployed on 2026-12-27,
  PageSpeed scored 100 in every category on mobile and desktop, with no
  layout shift, so the split below was left undone.
- **The Firebase split, planned and not built** (2026-12-27), for when the
  scores slip or the landing page grows:
  - **The steps**:
    1. Move the identity check (`ideHasFun`) and the deletion note's key
       (`DEL_STO_STR`) out of `src/state/deletion.ts` into a file with no
       Firebase in it.
    2. Split the screen host in two: a light shell that checks for an
       identity and shows the landing page, and a file of its own, loaded
       with `import()`, holding every other screen and the watchers the host
       starts. With an identity, the shell starts loading that file at once,
       while the waiting screen shows.
    3. Load `main.tsx`'s photo pruning only when there's an identity.
    4. Turn the chat's connection state into a small store without Firebase,
       which the offline banner reads through `src/ui/online.ts`, filled by
       the watcher in `src/state/chat-link.ts` from the app's file.
    5. Load the landing page's Google recovery (`group-recovery.ts`) only
       when it's pressed.
    6. Reload once when the app's file fails to load after a deploy, through
       a session storage record, as pomme-deterre-eats' `utils/reload.ts`
       does.
  - **To decide first**: whether the landing page's buttons ("Start a
    group", joining, and getting groups back) fetch the app's file early,
    such as when a finger touches one, or wait for it on the first press.
  - **Pros**: a first visit loads about a quarter of the script, which
    matters most on a slow phone; PageSpeed's phone score stops swinging; and
    someone who only reads the landing page never downloads Firebase.
  - **Cons**: the landing page's buttons wait on the app's file unless it's
    fetched early; someone with groups loads the app in two steps, the
    second over the network on the first visit after a deploy and from the
    service worker's cache after that; a landing page left open across a
    deploy can ask for a file that's gone, which the reload covers; the
    screen host is central, so the scroll restoring signal, the loading
    screen's delay, the development member switcher, and most test flows
    are touched, about a day's work with a full test run; and the gain is
    measured in Lighthouse's lab, which real visitors on good connections
    may not notice.
- **After a deploy**, PageSpeed is rerun on `/`.

## Don't forget

- Firebase/Google Analytics stays **off** in every Firebase project.
- Budget alerts and the automatic billing cutoff are set up the same day
  Blaze is enabled (ARCHITECTURE.md Section 15).
- The paywall is on (switched 2026-11-09). Turning it off, or on again,
  means changing `payLocFun` in `firestore.rules` and `PAY_LOC_BOO` in
  `functions/src/daily-run.ts` together, and a test whose one identity owns
  more than one group marks it paid first (`paiSetFun` in
  `tests/support/client.ts`).
