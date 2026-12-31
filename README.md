# BINGOO

<p align="center">
  <strong>Make every number count.</strong><br />
  A quick, live multiplayer Bingo game to play with friends.
</p>

<p align="center">
  <a href="https://bingooo-delta.vercel.app/"><strong>PLAY BINGOO →</strong></a>
  &nbsp; · &nbsp;
  <a href="#how-to-play">How to play</a>
  &nbsp; · &nbsp;
  <a href="#game-rules">Game rules</a>
</p>

---

## What is BINGOO?

**BINGOO** is an online multiplayer Bingo game where you create a private room, invite friends with a room code, build your own 5×5 card, and race to complete five Bingo lines.

Create a room, share the code, and play together. No complicated setup.

## Highlights

| Feature | Details |
| --- | --- |
| Multiplayer | Play with **2–5 players** in one room |
| Private rooms | Create a room and invite friends with a **6-character code** |
| Custom cards | Fill your own **5×5 Bingo card** using numbers 1–25 |
| Live gameplay | Take turns calling numbers |
| Automatic marking | Called numbers are marked on every player's card |
| Replay | Get ready and start another round |

## How to play

1. **Create or join a room** — Enter your name and create a room, or join a friend's room using their 6-character code.
2. **Fill your card** — Place the numbers 1–25 into all 25 spaces on your Bingo card.
3. **Wait for the host** — Once everyone has completed their card, the host starts the game.
4. **Call a number** — Take your turn by choosing an uncalled number on your card.
5. **Watch the cards update** — Every called number is automatically marked for all players.
6. **Complete five lines** — Be the first to complete five Bingo lines and win the round.
7. **Play again** — Mark yourself ready for the next round.

## Game rules

- Each room supports **2 to 5 players**.
- Every card uses the numbers **1 to 25**, with each number appearing once.
- Players take turns calling numbers.
- A called number is automatically marked on every player's card.
- A Bingo line can be horizontal, vertical, or diagonal.
- The first player to complete **five lines** wins.
- After a round, players can mark themselves ready. The host can start the next round when everyone is ready.


## Chain Reaction

A private-room multiplayer strategy game for **2–8 players** on a **9 × 6 grid**. Place one orb per turn in an empty cell or a cell you own. When a cell reaches its critical mass, it explodes and sends one orb to each orthogonal neighbour, converting those cells to the moving player's colour. Chain reactions resolve automatically. Once the first round is complete, players with no remaining orbs are eliminated; the last player with orbs wins.

### Chain Reaction rules

- **Corners:** critical mass 2 (one orb can remain before a burst).
- **Edges:** critical mass 3 (two orbs can remain before a burst).
- **Interior:** critical mass 4 (three orbs can remain before a burst).
- You may only place an orb in an empty cell or one already owned by you.
- Each move and its full chain reaction are resolved atomically by Supabase, so simultaneous requests cannot overwrite the same board state.
- Room state is restored from a saved player session; share the 6-character invite code or URL to join.
- The host starts a match and can start a rematch after the game is finished.

## Ready to play?

<p align="center">
  <a href="https://bingooo-delta.vercel.app/"><strong>🎮 Open BINGOO</strong></a><br />
  Create a room, share your code, and challenge your friends.
</p>

---

<p align="center">
  <strong>BINGOO</strong><br />
  Online Multiplayer Bingo · Play with Friends
</p>


---

## Repository structure

The codebase is organized by responsibility. Game logic, shared utilities, navigation, and styles live in separate files.

| Label | File | Purpose |
| --- | --- | --- |
| `[ENTRY]` | `app.js` | Browser module entry point |
| `[UI]` | `index.html` | Main page markup and metadata |
| `[STYLE]` | `styles/main.css` | Shared and responsive styles |
| `[BOOT]` | `src/main.js` | Application module loader |
| `[NAV]` | `src/app/navigation.js` | Navigation and game selection |
| `[GAME]` | `src/games/bingo.js` | Bingo game module |
| `[GAME]` | `src/games/xox.js` | Tic-Tac-Toe game module |
| `[GAME]` | `src/games/chain-reaction.js` | Chain Reaction game module |
| `[API]` | `src/shared/api.js` | Supabase RPC wrapper |
| `[CONFIG]` | `src/shared/config.js` | Supabase client configuration |
| `[LOGIC]` | `src/shared/game-logic.js` | Shared game utilities |
| `[DOC]` | `docs/PROJECT_STRUCTURE.md` | Full directory map and maintenance guide |
| `[DEPLOY]` | `vercel.json` | Deployment headers and security policy |

See **[Project Structure & File Guide](docs/PROJECT_STRUCTURE.md)** for the full architecture and loading flow.
