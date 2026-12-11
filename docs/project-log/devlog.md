# Dev Log

Newest entry at the top.

---

## 2026-12-11 · Session 13: The About page becomes a road trip

The About page was the plainest page of the site. Now you drive a little blue truck across Penglai by scrolling, from a smoggy
2026 to a clean 2050. This replaces the second "wow" feature.

- **Route:** city with the coal plant → rice fields → coast → sunset → night street → 2050. My texts are on billboards and road
  signs (an election billboard, highway signs, a postcard), and every tool I used is a neon shop on the night street.
- The truck picks up the seven citizens on the way. Clicking it honks the horn.
- Dashboard with speed, year, passengers and nine stops. "Next stop" or the ← → keys drive there by themselves, which is handy
  when showing the project to someone.
- New on the page: "The road so far", five dates from this log.
- Small screens, and people who turned animations off, get the same texts on a simple page without the drive.
- **Speed:** the first version ran at 4–30 frames per second on my laptop. Small animations inside the big drawings made the
  browser redraw whole landscapes all the time. Now the big drawings never change, and everything that moves is a small separate
  element: about 40–59 frames per second.
- Code: `src/components/road/` (start with `RoadTrip.jsx`; texts and positions are in `route.js`).

---

## 2026-12-11 · Session 12: Tidying up before the slides

- **SDGs page** rebuilt: six clickable tiles and one panel that opens and closes, instead of six long cards (about 480 words
  on screen → 120, 3.3 screens → 1.4). The panel shows what the score is made of, the policies that help, and a new list of
  policies that hurt, worked out from the game's real numbers.
- Removed the "work in progress" notes about sources from the Learn and About pages.
- About page: added Three.js (the 3D island) to the list of tools.
- Fixed: page titles on Learn, SDGs, Hall and About sat 24px to the left of the cards below them.

- **Learn page:** each policy is now one line that opens when you click it (about 10 screens → 2.6). Links from the SDGs page and
  the 3D island open the right policy directly.
- **Fact check:** every real-world fact now has a source in `sources.md`. Nine texts changed. The biggest one: the nuclear
  text was out of date after the November 2026 referendum.
- About page: removed the line about me playing the citizens, because the photos were dropped.
- **Hall of Islands:** deleted 21 of the 24 bot games. One per difficulty is left, plus the two real games.

---

## 2026-12-11 · Session 11b: Simpler start, sound while playing, two new citizens

**Simpler start** (feedback: "wasn't sure what to do first", "a lot of buttons and text boxes")
- Home: one big, glowing **Start playing** button. With a saved game it becomes "Continue" and "New game" is the small one.
  Shorter texts everywhere on the page.
- Setup: three rules instead of five. The start button is visible without scrolling on a 1280×720 laptop.
- Story intro 4 → 3 screens, tutorial 6 → 4 steps.
- First term: only six policies to choose from, with "Show all 17" one click away. From the second term on, all are shown.
- Policy cards: shorter descriptions, the price at the top, no SDG chips (they are still on the Learn page).
- "Skip this term" is now a plain button. The bright one only appears after picking a policy. Before, a new player's
  brightest button was "Skip & end term".
- The exact island stats are folded away in the side panel.
- Words on screen, counted in the browser: Home 654 → 452, setup 213 → 140, first term 876 → 326.

**Sound while playing** (`src/audio/sound.js`)
- Background music made up in code as it plays: a soft chord every 8 seconds with random notes of one scale on top, and
  quiet waves. The chords turn darker when the island's score is low.
- Effects for picking a card, ending a term, good and bad events, answering, and finished projects.
- The on/off button moved to the top bar, so it's on every page. The music pauses when the tab is hidden.

**Citizens**
- **An-An** (animal rescuer) and **Auntie Fen** (night market vendor who rents a home), with 17 new lines in both languages.
- Bug fixed: a policy with several reactions always showed only the first one, so some lines had never appeared.

**Tested:** 8 terms clicked through in headless Chrome without errors, in English; the first turn also in Chinese. The sound
was measured (it plays, doesn't distort, and is silent when off) but still needs a human ear. Balance is unchanged.

---

## 2026-12-11 · Session 11: Readability, from classmates' feedback

**Why:** classmates at the progress demo said the text was small (especially in the report), the site was a bit dark,
and the game was confusing at first. This part covers readability.

**Done**
- **Term report:** "How people reacted" now has its own panel on the left, with bigger faces and speech bubbles that say
  what each person is reacting to (a policy or the event). "What changed" is on the right, with bigger numbers.
  The election result and the Continue button stay visible at the bottom.
- **Event pop-up:** the citizen is on the left and your choices are on the right, instead of all in one column.
- **Text:** small text is one step bigger on every page except the slides. Grey, green and red text is darker.
- **Brighter:** lighter sea on the map, lighter Home page.
- Before/after pictures for the slides: `docs/feedback/readability/` (`*-compare.png` has both side by side).

**Tested:** 8 terms clicked through in headless Chrome at 1280×720 with no errors. Every report and event, including ones
with 3 reactions or 3 choices, fits without scrolling (before, the report's button was off-screen at that size).

---

## 2026-12-04 · Session 10b: Click anything on the 3D island

**Done**
- Everything on the 3D island can be clicked (`src/components/Island3DCard.jsx`):
  - **A project** (wind farm, MRT, chip fab…) opens a card with its status (built / under construction), on your own
    island when you started and finished it, what it does to the stats, its SDGs, a real-world fact, and a link to its
    Learn entry.
  - **A place** (the city, the reservoir, the rice paddies, the forests and mountains, the coal plant) explains why it
    looks the way it does, shows the stat behind it, and lists the policies that change it, marked built or not.
- The camera glides over to what you clicked, a yellow marker bobs above it, and the island stops turning while the
  card is open. Clicking the sea or empty land, ✕ or Esc closes it. A drag to turn the island doesn't count as a click.

---

## 2026-12-04 · Session 10: The 3D island

**Done**
- **`/island-3d`**: the island in 3D (see `decisions.md` D20). Drag to turn, scroll to zoom, it slowly turns by itself.
  - Versions: **your island** (with a year slider and ▶ to play through your terms), **2026 · today**,
    **2050 · if we act**, **2050 · if we don't**.
  - Like the 2D map, everything follows the numbers: buildings appear with the economy, trees with the ecosystem,
    the reservoir shrinks and the rice paddies turn brown with less water, the land and mountains go from green to brown,
    the coal plant smokes (and stops when it's closed), and bad air turns the sky brown and the fog thick.
  - Every project is there: spinning wind turbines (both farms), solar panels and green roofs, the MRT on pillars,
    the sea wall, wetlands, the chip fab, the nuclear plant, water recycling, batteries, the fishing zone with bobbing
    buoys, young forest, smart irrigation, and floods. Projects under construction are see-through.
  - Pointing at a project shows its name. Buttons to stop the turning and go full screen (for the projector).
- The 2D map's layout moved to `src/components/islandLayout.js`, shared by both islands.
- Links: "3D Island" in the top bar, "🧊 View in 3D" on the report card, "🧊 3D" on the game screen, and
  "See it in 3D →" under the Home page island. Translated into Chinese too.

**Tested:** headless Chrome (software 3D rendering) at 1440×900: all four versions, the year slider, hovering a
project, the Chinese version. No page errors. First screenshots showed the reservoir, rice paddies and wetlands hidden
under the land (the land's rounded edge made it taller than expected), heavy grey clouds, a hard-edged smog blob and a
flood patch out at sea; all fixed.

---

## 2026-12-04 · Session 9: Sound

**Done**
- **Replay sounds** (before the report card): soft ocean waves underneath, a note for every term that climbs a
  pentatonic scale (clear bell if the SDG score went up that term, dull and sagging if it went down), and a chord when
  the ending appears: bright for Green Haven / Balanced Future, bittersweet for Rich but Burning / Struggling Island,
  dark for Sinking Island / Voted Out.
- **Election sounds** in the term report: a short rising fanfare when re-elected, a falling sigh when voted out.
- **Mute button** (speaker icon) in the replay next to Skip and in the game's top bar. Remembered in the browser.
- All sounds are generated with the Web Audio API in `src/audio/sound.js` (see `decisions.md` D19). About lists it.

**Tested:** headless Chrome (sound can't be heard there, so the test counts the sound generators instead): a full
replay creates the waves and 24 tones, muted creates none, an election creates the fanfare, and both mute buttons save
the setting. No page errors.

---

## 2026-12-04 · Session 8: Traditional Chinese (繁體中文)

**Done**
- **中文 / EN button** in the top bar, between Present and Play. It switches the whole site, remembers the choice, and
  tells the browser the page is `zh-Hant` (so it picks Chinese fonts and line breaking).
- **Everything is translated** (647 texts): every page, the game screen, the tutorial, all 17 policies with their Learn
  facts, all 13 events with every choice and citizen quote, the story chapters, the 6 endings, the SDGs, the Hall of
  Islands and the online stats. Taiwan usage (捷運, 碳費, 再生能源, 晶圓廠…), citizens as 阿海, 小美, 阿偉, 林阿嬤, 阿凱.
  The `/present` slides stay in English.
- **How it works:** see `decisions.md` D18. New folder `src/i18n/`.
- **Details:** Chinese quote marks 「」 for what citizens say, no spaces between Chinese sentences, typhoons get Chinese
  names (海棠颱風), the default island name becomes 蓬萊 in Chinese, dates use the Taiwanese format, and the bot runs
  show as 機器人測試局.
- **Small English fixes along the way:** the "You vs. the world" rare-ending tile read "Only of leaders reached…"; the
  "you've enacted every policy" message still said more were coming; About now lists Supabase.
- `npm run i18n-check` lists any English text without Chinese.
- **Bug found and fixed:** adding the Chinese fonts accidentally moved the page width, corner radius, shadow and
  nav height settings into the Chinese-only CSS block, so the English site lost its proportions. Moved them back;
  the Chinese block now only changes fonts.

**Tested:** `npm run i18n-check` (all 647 texts covered) and headless Chrome at 1440×900 in Chinese: every page, a
term played from the demo island (event and report pop-ups), a finished report card, the Hall, switching back to
English. No missing translations reported and no page errors.

---

## 2026-12-04 · Session 7: Global leaderboard and "what other players chose"

**Done**
- **Online database (Supabase).** Every finished game is sent to a table called `island2050_runs`: island name,
  difficulty, ending, score, SDG scores, which policies were passed (and when), and the answer to each event.
  All the code that talks to it is in `src/game/online.js`. Security rules in the database let anyone *add* a game and
  *read* the leaderboard, but nobody can change or delete games or send an impossible score (see `decisions.md` D17).
- **Hall of Islands** is now a real leaderboard: "All players" (top 50, filter by difficulty, 🥇🥈🥉, your own islands
  are marked "You") and "This browser" (the old local list, works offline).
- **"What other leaders chose"** under the leaderboard: headline numbers (% who restarted nuclear, phased out coal,
  introduced a carbon tax, were voted out), how islands ended, the most popular policies, and what leaders did in each event.
- **"You vs. the world"** on the report card: your world rank, how rare your ending is, your rarest decision,
  and for every event how many *other* leaders made the same choice.
- Setup now says that the island name appears on the global leaderboard.
- The presentation's demo islands are never sent (they'd fill the board with the same game).
- Events only count when there was a real choice (not "Celebrate" or "Enjoy the calm"). The engine now records how many
  options each event had.
- If the internet or the database is down, the game works as before and the Hall shows a "Try again" message.

- **Bot test runs:** 24 games played by the balance-script bots (8 per difficulty: do nothing, random, green first,
  money first, fix weakest, mixed; some answering events at random) were added as "Bot test run", so the board and
  stats show real variety (scores 29–82, five different endings). Their `client_id` starts with `bot-`, so they are
  easy to remove later with one SQL line: `delete from island2050_runs where client_id like 'bot-%';`
- **Bug found and fixed:** a finished demo island saved before today (without the new `demo` flag) was sent when the site
  opened. Demo games are now also recognized by their fixed start date (`DEMO_STARTED_AT` in `constants.js`).

**Tested:** headless Chrome at 1280×720 and 1440×900: a finished game is sent once (sending it again is refused by
the database as a duplicate), shows up ranked with "You", the stats and report card comparison fill in, the difficulty
filter, the local tab, and offline mode (database blocked). Security tested directly against the database: an
impossible score, a hidden row, editing and deleting are all refused.

---

## 2026-11-20 · Session 6b: Scroll through time (Home page)

**Done**
- **Scroll story** (`src/components/ScrollStory.jsx`) right after the hero. While you scroll, the island stays on screen
  and a big year counter runs 2026 → 2050 **if nobody acts** (smog, floods, dry reservoir, brown fields), then
  **rewinds**, then 2026 → 2050 **if we act** (projects appear one by one, each taking its real build time from
  `policies.js`). Short story text and four stat bars change with it, and it ends on "Begin your term →".
  The end states are the same "2050 · if we act / if we don't" scenes as the hero, so the page tells one story.
- How: Framer Motion's `useScroll` gives the scroll position (0–1); `storyAt()` turns it into a year, stats and
  projects, and the normal `IslandMap` draws them. The story text, timing and build order are data at the top of the file.
- If the computer is set to reduce motion, it shows the two 2050 islands side by side instead.

**Tested:** headless Chrome at 1280×720, 1920×1080 and 820 px wide (island on top, text below), 9 points through
the story, reduced motion, no page errors.

---

## 2026-11-20 · Session 6: Present button and the 24-year replay

**Done**
- **"▶ Present" button** in the top bar (the slides used to be linked only in the footer), and an **"Exit ✕"** button
  in the slide controls to get back to the site.
- **Replay on the Results page** (`src/components/IslandReplay.jsx`): before the report card, a full-screen timelapse
  of your own island from 2026 to the last year you played. The year counts up, the SDG score moves, and one dot per
  term fills with that term's event. At the end your ending pops up, then the island glides into its place on the page.
  It works because the game already saves the stats every term (`history`) and when each project started and finished
  (`policies`). The new `islandFeaturesAt()` in `engine.js` rebuilds which projects existed in any year.
  Skip button or Esc to skip; "↺ Replay" on the island to watch it again. Skipped if the computer is set to reduce motion.
- Slides unchanged.

**Tested:** headless Chrome at 1280×720, 1440×900 and 1920×1080: full replay, a voted-out game (4 terms), Skip, Esc,
Replay, reduced motion, no page errors. The first version froze for ~1.6 s when the island landed (the report card and
chart were drawn at the same moment). Fixed by showing the report card after the landing, and `will-change: transform`.

---

## 2026-11-13 · Session 5: About page

**Done**
- **About page:** "The creator" and "Why I made this" are now in my own words (only small grammar fixes).
  The Sources section stays a placeholder until the facts are verified for the final version.

**Next**
- Me: rehearse once with the notes (N) and time it.
- After Nov 27: citizen photos, verify ⚠️ facts in `sources.md`, global leaderboard.

---

## 2026-11-08 · Session 4: Presentation page

**Done**
- **Vercel** is connected, so the site is live.
- **`/present`: 12 slides inside the website** (decision D16), about 5½ min of slides + 3 min of live demo.
  Keys: → / ← / PageDown / PageUp (clickers work), **N** speaker notes, **O** list of slides, **F** full screen.
  The slide number is in the URL, so refreshing or pressing Back keeps your place. Slides scale to fit any screen.
- **Demo island** (`src/game/demo.js`): the "Live demo" slide loads a game already in 2034 ($150M, 63% approval,
  wind/solar/wetlands/carbon tax running) or a finished 2050 (Green Haven). It's the same every time (seeded random).
  A "← Back to slides" button appears in the top bar during the demo.
- Footer link to the presentation. The island scenes moved to `src/game/scenes.js` (shared by Home and the slides).

**Tested:** screenshots of all 12 slides, plus an automated run in headless Chrome: keyboard controls, notes, slide list,
demo island → play a term → Turning Point → back to slides → finished 2050 report card → browser Back (23/23 checks pass).

**Next**
- Me: rehearse once with the notes (N) and time it. Cut or shorten slides that run long.
- Me: verify ⚠️ facts in `sources.md`, write the About page.

---

## 2026-11-08 · Session 3: Wireframes

**Done**
- **GitHub:** the project is pushed (`main` and `phase-2`). Vercel still needs to be connected.
- **Wireframes** for all 8 pages in `docs/wireframes/`: one HTML file (`index.html`) and 10 slide-ready PNGs (16:9) in `png/`.
  The set is a site map, Home, Setup, Game (dashboard + the turn loop step by step), Results, Learn, SDGs, Hall and About.
  Each has numbered notes. Coral dashed boxes mark what is still planned (global leaderboard, "% of players chose X",
  source links, About text). `render.sh` regenerates the PNGs after a change.
- Removed an outdated banner on the Learn page that still said EV subsidies, battery storage, nuclear and
  reforestation were "coming" (they were added in session 2).

**Next**
- Connect Vercel to the GitHub repo to get a live URL.
- Slides for Nov 27 (the wireframe PNGs go straight in).
- Me: verify ⚠️ facts in `sources.md`, write the About page.

---

## 2026-11-06 · Session 2: Phase 2, depth and polish

**Plan:** wrote the phase 2 plan (content, balance, tutorial, deploy, then demo deliverables). Decided: laptop/desktop only,
include nuclear with neutral framing, deploy with GitHub + Vercel, and judge the real feel on the finished product.

**Done**
- **Git:** project is now under version control (branch `phase-2`), one commit per step.
- **Content:** 9 → **17 policies** (battery storage, offshore wind phase 2, EV & e-scooter subsidy, nuclear referendum,
  reforestation, green building code, fishing quotas, smart irrigation) and 8 → **13 events** (earthquake, air pollution
  crisis, world climate summit, giant factory offer, sea level warning). Fishing quotas now prevent fish stock collapses.
- **Map:** drawings for every new policy (second wind farm, nuclear dome, batteries, young forest, green roofs, protected
  fishing zone with buoys, irrigation channels), plus **rice paddies** that turn brown in a drought.
- **Policy tray:** category filter tabs with counts; cards you can't afford are sorted to the end.
- **Balance:** `npm run balance` is now part of the project. The new content made the game too easy, so it was retuned (`challenges.md` C5).
- **Tutorial:** a 6-step spotlight tour on the first game, reopened from "How to play".
- **HUD:** shows the next election year.
- **Deploy prep:** `vercel.json` added.

**Tested:** full playthroughs in headless Chrome at 1280×720 and 1920×1080, with no errors, all 17 cards showing, and new events appearing.

**Next**
- Push to GitHub and connect Vercel (needs my GitHub repo URL).
- Wireframes for all pages → `docs/wireframes/`
- Slides for Nov 27.
- Me: verify ⚠️ facts in `sources.md`, write the About page.

---

## 2026-11-05 · Session 1: Idea, plan, and base website

**Planning**
- Brainstormed 4 ideas and picked **Island 2050** (see `decisions.md` D1).
- Decided: solo, fictional Taiwan-inspired island ("Penglai"), React + Vite, English only for now, my face for the citizens.
- Wrote the master plan (`docs/PLAN.md`) and set up this project log.

**Built (base version, v0.1)**
- Project setup: React + Vite + React Router + Framer Motion + Recharts.
- Design system: ocean/sand/leaf color palette, Fraunces + DM Sans fonts, buttons, cards, SDG chips.
- **Game engine** (`src/game/engine.js`): 12 terms (2026→2050), budget & taxes, upkeep, construction delays,
  weighted random events that get worse over time, natural "drift" (economy grows, water and nature decline),
  approval, elections every 4 years, 6 endings.
- **Content:** 9 policies, 8 events (some with 2–3 choices), 5 citizens + advisor, 2 story chapters, 6 endings.
- **Island map:** hand-coded SVG that reacts to the game: wind turbines spin, coal smoke, smog over the city,
  the reservoir shrinks, the forest thins, the city grows, MRT line, sea wall, wetlands, floods.
- **Pages (8 + 404):**
  - Home ✅ (hero with "2026 / 2050 if we act / 2050 if we don't" island animation)
  - Setup ✅ · Game ✅ · Results ✅ (report card, chart over time, decision timeline, share)
  - Learn ✅ partial (9 policies with real-world context; sources still to verify)
  - SDGs ✅ · Hall of Islands 🟡 (local results only) · About 🟡 (draft, needs my own words)
- Saves automatically to the browser; finished games appear in the Hall.

**Tested**
- An automated balance test played 300 games for each strategy and difficulty (see `challenges.md` C3).
- Played a full game in a real browser (headless Chrome) from start to results: no errors, no horizontal scrolling on mobile.

**Next**
- Play it myself and note what I like or dislike.
- Take the citizen photos (6 people × 3 expressions = 18 photos).
- Fill in the About page in my own words.
- Draw/screenshot wireframes for the slides.
- Week 2–3 goals in PLAN.md.
