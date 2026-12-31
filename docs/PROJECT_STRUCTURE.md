# Repository Structure & File Guide

This document describes the current BINGOO repository layout. It is documentation only: application files, imports, runtime paths, and game behaviour are intentionally unchanged.

## Repository map

```text
Bingooo/
├── README.md                 # [DOC] Project overview, features, rules, and quick start
├── index.html                # [UI] Main HTML document, page markup, and application styles
├── app.js                    # [ENTRY] Browser module entry point; loads src/main.js
├── vercel.json               # [DEPLOY] Vercel response headers and security policy
├── src/
│   ├── main.js               # [APP] UI events, navigation, game state, and multiplayer flows
│   ├── api.js                # [API] Supabase RPC request wrapper
│   ├── config.js             # [CONFIG] Supabase client setup and DOM helper
│   └── game-logic.js         # [LOGIC] Shared tokens, room codes, Bingo line checks, and escaping
└── docs/
    └── PROJECT_STRUCTURE.md  # [DOC] This repository map and file responsibility guide
```

## File responsibilities

| Label | File | Responsibility |
| --- | --- | --- |
| DOC | `README.md` | Public project documentation and game instructions |
| UI | `index.html` | HTML layout, CSS, metadata, and page elements |
| ENTRY | `app.js` | Starts the JavaScript application |
| APP | `src/main.js` | Coordinates Bingo, Tic-Tac-Toe, and Chain Reaction interfaces and flows |
| API | `src/api.js` | Sends Supabase RPC calls and forwards errors |
| CONFIG | `src/config.js` | Creates the Supabase client and exposes the DOM lookup helper |
| LOGIC | `src/game-logic.js` | Shared game utility functions |
| DEPLOY | `vercel.json` | Hosting response headers and security configuration |

## Application flow

1. Vercel serves `index.html` and its referenced assets.
2. `index.html` loads `app.js` as an ES module.
3. `app.js` imports `src/main.js`.
4. `src/main.js` imports the shared API, configuration, and game-logic modules.
5. Multiplayer operations are sent through `src/api.js` to Supabase RPC functions.

## Why the source paths remain in place

The current HTML and JavaScript module imports refer to these exact paths. Moving source files or renaming them would require changing import paths or deployment configuration. To honour the no-code-change requirement, the existing runtime files remain where they are. Documentation is grouped under `docs/` instead.

## Safe maintenance rules

- Keep `app.js` at the repository root; it is the HTML entry point.
- Keep `index.html` at the repository root; it is the current Vercel page entry.
- Keep the `src/` module paths unchanged unless import references are deliberately updated and tested.
- Keep `vercel.json` at the root so Vercel can detect the deployment configuration.
- Put future architecture notes, QA reports, database documentation, and maintenance guides under `docs/`.
- Do not put secrets or private service-role keys in browser files. The browser configuration should contain only a publishable/anon key protected by appropriate Supabase policies.

## Change scope

This structure pass adds documentation and labels only. It does not edit application logic, HTML, CSS, Supabase functions, or deployment settings.
