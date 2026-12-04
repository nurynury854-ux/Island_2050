# Island 2050

An SDG simulation game: govern the fictional island of Penglai from 2026 to 2050 and try to reach the
Sustainable Development Goals without losing your people's support.

- Plan: [docs/PLAN.md](docs/PLAN.md)
- Project log (progress, decisions, challenges, sources): [docs/project-log/](docs/project-log/)

## Running it

You need [Node.js](https://nodejs.org) installed.

```bash
npm install      # first time only: downloads the libraries
npm run dev      # starts the site at http://localhost:5173
npm run build    # makes the final website in /dist (for uploading/hosting)
npm run balance  # plays hundreds of games automatically and prints how they end
```

## How the code is organized

```
src/
  game/                ← THE GAME (plain JavaScript, no React)
    constants.js       settings: years, budget, difficulty, starting stats
    policies.js        the policy cards        ← add new policies here
    events.js          random events            ← add new events here
    citizens.js        the 5 citizens + advisor
    story.js           chapters and endings
    sdgs.js            how each SDG score is calculated
    engine.js          the rules: what happens each turn
    storage.js         saving to the browser
    online.js          the global leaderboard database (Supabase)
    useRemote.js       a small React hook for loading online data
    demo.js            the ready-made demo island for the presentation
    scenes.js          the three island scenes (today / if we act / if we don't)
    GameContext.jsx    connects the engine to React

  pages/               ← one file per page (URL)
    Home, Setup, Play, Results, Learn, Sdgs, Hall, About, Present (the slides), Island3DPage

  presentation/
    slides.jsx         the presentation slides and speaker notes  ← edit the talk here

  components/          ← reusable pieces
    IslandMap.jsx      the SVG island that changes with your choices
    Island3D.jsx       the same island in 3D (three.js), for the /island-3d page
    islandLayout.js    where everything on the island is (shared by the 2D and 3D island)
    IslandReplay.jsx   the 2026 → 2050 timelapse before the report card
    ScrollStory.jsx    the Home page "scroll through time" section  ← edit its story text here
    CitizenAvatar.jsx  citizen faces (photos or placeholders)
    WorldStats.jsx     "What other leaders chose" (Hall of Islands)
    YouVsWorld.jsx     "You vs. the world" (report card)
    play/              the pieces of the game screen (HUD, cards, pop-ups)

  audio/sound.js       the few sounds (replay, elections), made in code  ← tune them here

  i18n/                ← TRANSLATION (English ↔ 繁體中文)
    translate.js       how t('English') finds the Chinese
    LanguageContext.jsx  which language is on (the 中文 / EN button)
    zh-ui.js           Chinese for the pages and buttons
    zh-game.js         Chinese for policies, events, story, SDGs

  styles/global.css    colors, fonts, buttons (the design system)

public/citizens/       ← put the citizen photos here (see the README inside)
```

**The basic idea:** `engine.js` holds the rules. It takes the game state and returns a new state.
The React pages only *display* that state and call engine functions when you click buttons.

## Common changes

| I want to… | Edit |
|---|---|
| Add a policy | Copy a block in `src/game/policies.js` |
| Add an event | Copy a block in `src/game/events.js` |
| Change difficulty / starting values | `src/game/constants.js` |
| Change colors or fonts | `:root` in `src/styles/global.css` |
| Add my photos | Drop `id-mood.jpg` files into `public/citizens/` |
| Change the advisor's name | `name` of `advisor` in `src/game/citizens.js` |
| Fix or change a Chinese translation | `src/i18n/zh-ui.js` (pages) or `src/i18n/zh-game.js` (game content) |
| Check every text has Chinese | `npm run i18n-check` |
| Change a sound | `src/audio/sound.js` |
