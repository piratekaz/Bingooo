# BINGOO — Repository Structure & File Guide

This guide describes the current modular codebase. Runtime responsibilities are separated by feature while keeping the existing browser entry point and Vercel configuration in place.

## Directory map

```text
Bingooo/
├── app.js                         # [ENTRY] Browser module entry point
├── index.html                     # [UI] Page markup, metadata, and game containers
├── styles/
│   └── main.css                   # [STYLE] Global, arcade, Bingo, XOX, and Chain Reaction styles
├── src/
│   ├── main.js                    # [BOOT] Imports and starts application modules
│   ├── app/
│   │   └── navigation.js          # [NAV] Home navigation and game selection
│   ├── games/
│   │   ├── bingo.js               # [GAME] Bingo state, UI, room flow, and session restore
│   │   ├── xox.js                 # [GAME] Tic-Tac-Toe state, UI, and multiplayer flow
│   │   └── chain-reaction.js      # [GAME] Chain Reaction state, UI, and multiplayer flow
│   └── shared/
│       ├── api.js                 # [API] Supabase RPC wrapper
│       ├── config.js              # [CONFIG] Supabase client and DOM helper
│       └── game-logic.js          # [LOGIC] Shared tokens, room codes, Bingo lines, and escaping
├── docs/
│   └── PROJECT_STRUCTURE.md       # [DOC] This guide
├── README.md                      # [DOC] Public project and gameplay documentation
└── vercel.json                    # [DEPLOY] Hosting headers and security policy
```

## File responsibilities

| Label | File | Responsibility |
| --- | --- | --- |
| ENTRY | `app.js` | Loads the JavaScript application entry module |
| UI | `index.html` | Holds page metadata, semantic markup, game containers, and script/style references |
| STYLE | `styles/main.css` | Holds all extracted CSS, including responsive and game-specific styles |
| BOOT | `src/main.js` | Imports the navigation and game modules |
| NAV | `src/app/navigation.js` | Controls home navigation and switching between game setup pages |
| GAME | `src/games/bingo.js` | Bingo UI, room state, card setup, turns, results, and reconnect logic |
| GAME | `src/games/xox.js` | Tic-Tac-Toe room creation, joining, turns, polling, and reconnect logic |
| GAME | `src/games/chain-reaction.js` | Chain Reaction room, board rendering, moves, turn sync, and reconnect logic |
| API | `src/shared/api.js` | Central Supabase RPC wrapper |
| CONFIG | `src/shared/config.js` | Supabase client configuration and DOM lookup helper |
| LOGIC | `src/shared/game-logic.js` | Reusable game utility functions |
| DOC | `README.md`, `docs/` | Project and maintenance documentation |
| DEPLOY | `vercel.json` | Vercel response headers and security settings |

## Application loading flow

1. Vercel serves `index.html`.
2. `index.html` loads `styles/main.css` and `app.js`.
3. `app.js` imports `src/main.js`.
4. `src/main.js` loads the navigation module and the three game modules.
5. Each game module imports shared configuration, API, and logic functions from `src/shared/`.
6. Multiplayer requests pass through `src/shared/api.js` to Supabase RPC functions.

## Module boundaries

- **Navigation** handles game selection and returning to the home page.
- **Game modules** own their game-specific state, rendering, events, and multiplayer actions.
- **Shared modules** provide common Supabase setup, RPC access, and reusable logic.
- **Styles** are kept outside HTML and JavaScript.
- **Documentation** belongs under `docs/`.

## Maintenance rules

- Keep `app.js` and `index.html` at the repository root; they are the current hosting entry points.
- Keep the stylesheet reference in `index.html` aligned with `styles/main.css`.
- Keep game-specific behaviour inside the matching file under `src/games/`.
- Put reusable functions in `src/shared/`; avoid copying shared helpers into game modules.
- Keep cross-game navigation in `src/app/navigation.js`.
- Keep Supabase browser configuration limited to a publishable/anon key. Never add a service-role key to browser code.
- When adding a game, create a dedicated module under `src/games/` and register it in `src/main.js`.
- After structural changes, run the repository source-validation workflow and verify all three games, invite links, refresh restoration, and mobile layouts.

## Refactor scope

The source was separated into modules and the inline styles were moved to an external stylesheet. The existing game UI and Supabase RPC contracts were retained; this refactor is intended to change organization, not gameplay rules.
