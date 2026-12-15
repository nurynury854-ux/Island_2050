# Island 2050: Project Plan

> Web Programming Final Project · Solo · Theme: UN Sustainable Development Goals (SDGs)
> Progress demo: **2026-11-27** (needs ≥ 50% done + page drafts) · Final deadline: **2026-12-18**

This is the master plan. Decisions, progress, and problems are tracked in [`project-log/`](project-log/).

---

## 1. Concept

You are the newly elected leader of **Penglai**, a fictional island inspired by Taiwan, in the year 2026.
Every term (2 years) you pass policies with a limited budget. Then the world responds: typhoons,
droughts, energy price spikes and protests. Your citizens react to what you did. Their faces are the
creator's own face, so the game feels personal. Elections happen every 4 years, and if your approval
falls too low you are voted out. In 2050 you get a **report card** showing how well the island did on
six SDGs, plus one of several endings.

**Core message:** sustainability is a set of *tradeoffs*. The economy, the environment and
people's happiness pull in different directions. Players feel this by making the choices themselves
instead of reading about it.

### Why a game instead of an info site
- Most sustainability sites are pages of facts. A simulation makes players *experience* cause and effect.
- It is a stronger showcase of programming: state management, a simulation engine, data-driven content.
- It is easy to present: the audience can watch a live playthrough.

### Why fictional instead of literally Taiwan
- We can tune the numbers so the game stays fun and balanced without pretending to be an accurate model of Taiwan.
- The **Learn** page connects every policy to *real* Taiwan and world data, so the game stays tied to reality.

---

## 2. SDGs covered

| SDG | Name | How the game measures it |
|---|---|---|
| 6 | Clean Water & Sanitation | Water reserves |
| 7 | Affordable & Clean Energy | Renewable share of energy |
| 8 | Decent Work & Economic Growth | Economy index |
| 11 | Sustainable Cities & Communities | Disaster resilience + air quality |
| 13 | Climate Action | Emissions (lower = better) + resilience |
| 14/15 | Life Below Water / On Land | Ecosystem health |

---

## 3. Tech stack

| Part | Choice | Why |
|---|---|---|
| Framework | **React + Vite** (JavaScript) | A game has a lot of changing state, which React handles well. Vite is fast and simple. |
| Routing | React Router | Real multi-page site (helps the "scale" score) |
| Styling | Plain CSS with CSS variables | Easy to read and explain, no framework magic |
| Animation | Framer Motion | Meters, cards, pop-ups, island features appearing |
| Charts | Recharts | Stats-over-time chart on the results page |
| Saving | localStorage + Supabase | The game saves in the browser; finished games go to a Supabase database for the global leaderboard + "what % of players chose X" |
| Hosting | Vercel or Netlify (free) | Live URL for the presentation |

The creator had not learned React before this project. React parts were built with AI help; the
code is heavily commented so it can be understood and explained.

---

## 4. Sitemap

```
/               Home: hero with animated island, pitch, how it works, SDGs at stake
/play/setup     Setup: name your island, choose difficulty, meet your advisor
/play           Game: the main dashboard (core of the project)
/play/results   2050 report card: ending, SDG scores, charts, decision timeline
/learn          Policy encyclopedia: each policy + real-world Taiwan/world context
/sdgs           The 6 SDGs in the game and how each is measured
/hall           Hall of Islands: global leaderboard + "what other leaders chose" stats (and this browser's runs)
/about          About the creator, motivation, sources, credits
/island-3d      The island in 3D: your island (with a year slider), today, 2050 if we act / if we don't
/present        The Nov 27 presentation slides ("Present" button in the top nav, plus a footer link)
```

---

## 5. Game design

### Turn structure
- 2026 → 2050, **1 turn = 2 years, 12 turns** (~8–10 min per playthrough, short enough to demo live).
- Each turn: **Plan** (pick up to 2 policies within budget) → **Event** (something happens, sometimes with a choice) → **Report** (stat changes + citizen reactions) → next turn.
- **Elections** every 4 years (2030, 2034, … 2046). Approval < 35% means you are voted out (an early ending).
- Climate pressure grows over time: events get more severe in later years.

### Stats (internal, 0–100)
Economy (GDP), Approval, Emissions (lower is better), Renewable %, Water reserves, Air quality,
Ecosystem health, Disaster resilience, plus **Budget** in $M.

### Policies
Each policy is a card with: up-front cost, upkeep per term (or income, e.g. a carbon tax), build time,
instant effects, effects when finished, ongoing effects per term, and requirements.

Current set (17): Offshore Wind Farm · Offshore Wind Phase 2 · Rooftop Solar Subsidy · Grid Battery Storage ·
Phase Out Coal · Nuclear Restart Referendum · Carbon Tax · Chip Fab Expansion · MRT Expansion ·
Electric Scooter & EV Subsidy · Green Building Code · Sea Wall · Wetland & Mangrove Restoration · Reforestation ·
Fishing Quotas · Water Recycling Plants · Smart Irrigation

A player can afford only ~11–14 of them per game, so every playthrough is different.

### Events
Current set (13): Typhoon · Drought (fabs vs farms, based on Taiwan's 2021 drought) · Heatwave ·
Energy price spike · Youth climate march · Tech boom · Fish stock collapse · Earthquake · Air pollution crisis ·
World climate summit · Giant factory offer · Sea level warning · Quiet year

### Citizens (with the creator's face)
| Id | Persona | Cares about |
|---|---|---|
| ahhai | Ah-Hai, fisherman | Ecosystem |
| mei | Mei, university student | Climate, air |
| wei | Wei, factory worker | Jobs / economy |
| lin | Grandma Lin, rice farmer | Water, land |
| kai | Kai, chip engineer | Economy, tech |
| anan | An-An, animal rescuer | Wildlife, habitats |
| fen | Auntie Fen, night market vendor | A safe, affordable city |
| advisor | Chief Advisor (narrator) | — |

They are shown as illustrated faces (emoji on a color). The plan to use photos of the creator was dropped (section 8).

### Story
- **Chapter 1 – The Inauguration** (2026): the advisor introduces the island and the stakes.
- **Chapter 2 – The Turning Point** (2036): text changes based on how you are doing.
- **Epilogue** (2050): your ending.

### Endings
Green Haven · Balanced Future · Rich but Burning · Sinking Island · Struggling Island · Voted Out

### Engine architecture
- All content (policies, events, citizens, endings) lives in **data files** in `src/game/`.
- The simulation is plain JavaScript functions in `src/game/engine.js`, separate from React.
  React only *displays* the state.
- Adding content means adding data, not rewriting code. This makes the game easy to balance and expand.

---

## 6. Game screen wireframe

```
┌────────────────────────────────────────────────────────────────┐
│ ISLAND 2050    2032–2033 (Term 4/12)   💰 $340M   👍 62%   🗳  │
├──────────────────────────────────┬─────────────────────────────┤
│                                  │  SDG SCORES                 │
│        [ ISLAND MAP — SVG ]      │  7  Energy   ████████░░     │
│   turbines appear, smog fades,   │  13 Climate  █████░░░░░     │
│   city grows, reservoir shrinks  │  11 Cities   ██████░░░░     │
│                                  │  6  Water    ███████░░░     │
│                                  │  8  Economy  ████████░░     │
│                                  │  14 Ecosys.  ████░░░░░░     │
│                                  │  CITIZENS 😊😐😠😊😐        │
├──────────────────────────────────┴─────────────────────────────┤
│ POLICIES THIS TERM (pick up to 2 within budget)                │
│ ┌────────┐ ┌────────┐ ┌────────┐ ┌────────┐ ┌────────┐         │
│ │Offshore│ │Carbon  │ │ MRT    │ │ Fab    │ │Wetland │   …     │
│ │ Wind   │ │ Tax    │ │Expand  │ │Expand  │ │Restore │         │
│ │ $120M  │ │ +$25M  │ │ $100M  │ │ $60M   │ │ $30M   │         │
│ └────────┘ └────────┘ └────────┘ └────────┘ └────────┘         │
│                                        [ END TERM → ]          │
└────────────────────────────────────────────────────────────────┘
  After END TERM: Event modal → Term report (stat changes + citizen faces) → next term
```

Wireframes for all 8 pages (plus a site map and the turn loop) are in [`wireframes/`](wireframes/): open `index.html`, or use the PNGs in `wireframes/png/` for the slides.

---

## 7. Timeline

| When | Goal | Status |
|---|---|---|
| Nov 5 | Plan, base website (engine, 9 policies, 8 events, all 8 pages) | ✅ |
| Nov 6 | Phase 2: 17 policies, 13 events, tutorial, tray filters, balance script, git | ✅ |
| Nov 7–19 | Deploy (GitHub ✅ + Vercel ✅), wireframes for all pages ✅, About page ✅, fact verification | ⏳ |
| Nov 20–26 | Slides (`/present` ✅, built Nov 8), rehearse the live demo | ⏳ |
| **Nov 27** | **Submit slides by 23:59 + present** | |
| Nov 28–Dec 4 | Supabase global leaderboard + "% of players chose X" stats | ✅ |
| Dec 5–11 | Sound ✅, Traditional Chinese ✅, polish | ⏳ |
| Dec 12–18 | Creator playtests the finished game → tune length/difficulty, bug fixes, **due Dec 18** | |

The app targets **laptops and desktops** (1280×720 and up); see decision D13.

### Definition of "50%" for the Nov 27 demo
- The game is playable from start to finish (smaller content set).
- Finished: Home, Setup, Game, Results, Learn (partial), SDGs.
- Placeholder designs: Hall (local runs only, no global board yet), About (written; sources list still to come).
- Slides (the `/present` page) show wireframes and the plan for everything not yet built.

---

## 8. Before the final (updated 2026-12-11, from classmates' feedback)

1. [x] **Readability:** bigger text, lighter colors, citizen reactions on the left of the event pop-up and term report.
2. [x] **Simpler start:** a clear "Start playing" button and less text.
3. [x] **Sound while playing:** background music and effects, with an on/off button in the top bar.
4. [x] **Two new citizens:** An-An (animal rescuer) and Auntie Fen (night market vendor).
5. [x] **Update the `/present` slides** (checklist below) once the website is finished.

The second "wow" feature was replaced by the road trip on the About page (session 13). Dropped: photos of the creator as the citizens
(too much work; the illustrated faces stay) and an AI chatbot.

## 9. For the final presentation

**Format:** not in front of the class. A judge comes to me and I present the project personally. More details to come on the
day; the slides get finished then.

Things to put in the final slides when we update `/present`:
- [x] What we improved from classmates' feedback: one overall before/after (before any feedback = commit `e3933be`, after = the
      finished site), not a pair per change. Only a few pictures.
- [x] The global leaderboard and "what other leaders chose" (Hall of Islands), plus "You vs. the world" on the report card.
- [x] **The Supabase decision (D17):** the leaderboard shares an existing Supabase project, and why that was a smart
      call (free, quick, kept separate by its own table and security rules, easy to move). Show the security rules: anyone can
      add a game and read the board, nobody can edit, delete or fake an impossible score.
- [x] Update the progress slide: the Hall of Islands is no longer "partial".
- [x] Show the About road trip ("Next stop" drives by itself while I talk).
- [x] Show the 3D island (full screen, play your island's years) — a good "wow" moment, maybe the opening or closing.
- [x] Show the 中文 / EN switch (and mention the translation check: every text is covered).
- [x] Removed 21 of the 24 "Bot test run" islands (2026-12-11). One per difficulty stays (ids 8, 18 and 26), plus the real games.

**Done 2026-12-15:** `/present` is now 8 slides (about 5 min, 2 of them live demo) plus 7 extra slides after "Thank you" for
questions. Before/after screenshots of the whole site: `docs/feedback/final/`.

## 10. Open questions / to decide later
- [x] Chinese language toggle in the final version? → Yes: Traditional Chinese, 中文/EN button in the nav (D18)
- [x] Supabase vs Firebase for the global leaderboard → Supabase (D17)
- [x] Sound effects / music? → A few sounds in the replay and at elections, made in code (D19)
- [ ] Final policy & event list
