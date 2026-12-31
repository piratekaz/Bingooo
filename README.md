# 🎮 Bingooo

<p align="center">
  <strong>Play. Compete. Connect.</strong><br />
  A collection of multiplayer games to enjoy with friends.
</p>

<p align="center">
  <a href="https://bingooo-delta.vercel.app/">
    <img src="https://img.shields.io/badge/PLAY%20NOW-Bingooo-00C853?style=for-the-badge" alt="Play Bingooo" />
  </a>
  <a href="https://github.com/piratekaz/Bingooo/pulls">
    <img src="https://img.shields.io/badge/CONTRIBUTE-GitHub-181717?style=for-the-badge&logo=github" alt="Contribute on GitHub" />
  </a>
  <a href="https://github.com/piratekaz/Bingooo/issues">
    <img src="https://img.shields.io/badge/SUPPORT-Get%20Help-2563EB?style=for-the-badge" alt="Get support" />
  </a>
</p>

Create a room, invite your friends, and jump into a match. Whether you're competing in Bingo, playing classic XOX, or setting off chain reactions, there's a game for everyone.

<p align="center">
  <a href="https://bingooo-delta.vercel.app/"><strong>▶ Open Bingooo</strong></a>
  &nbsp; · &nbsp;
  <a href="https://github.com/piratekaz/Bingooo">Source code</a>
  &nbsp; · &nbsp;
  <a href="https://github.com/piratekaz/Bingooo/issues">Report an issue</a>
</p>

---

## 🕹️ Games

### 1. Bingo

A multiplayer number-matching game. Create or join a room, arrange your 5×5 card with numbers 1–25, and take turns calling numbers. Called numbers are marked across the players' cards. Complete five Bingo lines and compete for the top position.

### 2. XOX (Tic-Tac-Toe)

The classic two-player strategy game. Take turns placing X and O on the board, plan your moves, and try to complete a line before your opponent.

### 3. Chain Reaction

A multiplayer strategy game played on a grid. Place orbs in cells you own, build them up, and trigger chain reactions that spread to neighbouring cells. Capture your opponents' cells and be the last player remaining.

---

## ✨ Features

- **Multiplayer rooms** — Create or join a game with a room code or invite link.
- **Play with friends** — Compete together in different game modes.
- **Live game updates** — Keep game state in sync between players.
- **Session restoration** — Return to supported active games after refreshing.
- **Responsive interface** — Play on desktop or mobile.
- **More games, one place** — Switch between Bingo, XOX, and Chain Reaction.

---

## 🚀 Getting started

### Play online

1. Open [Bingooo](https://bingooo-delta.vercel.app/).
2. Choose a game.
3. Create a room or join an existing one.
4. Share the room code or invite link with your friends.
5. Start playing.

### Run locally

**Requirements:** Node.js and a Supabase project configured for the application.

1. Clone the repository:

   ```bash
   git clone https://github.com/piratekaz/Bingooo.git
   cd Bingooo
   ```

2. Configure the Supabase settings in the project's shared configuration file:

   `src/shared/config.js`

3. Start a local static web server from the project root. For example, with the VS Code Live Server extension, open `index.html` using **Open with Live Server**.

4. Open the local URL provided by your server.

> Keep Supabase credentials and any private keys out of public commits. Only use the public client configuration intended for browser applications.

---

## 🧩 Tech stack

- **Frontend:** HTML, CSS, JavaScript (ES modules)
- **Backend:** Supabase
- **Deployment:** Vercel

---

## 📁 Project structure

The codebase is organized by responsibility. Game modules, shared utilities, navigation, and styles are kept separate to make the project easier to understand and maintain.

| File or folder | Responsibility |
| --- | --- |
| `app.js` | Browser module entry point |
| `index.html` | Main page markup and metadata |
| `styles/main.css` | Shared and responsive styles |
| `src/main.js` | Application module loader |
| `src/app/navigation.js` | Navigation and game selection |
| `src/games/bingo.js` | Bingo game module |
| `src/games/xox.js` | XOX game module |
| `src/games/chain-reaction.js` | Chain Reaction game module |
| `src/shared/api.js` | Supabase API and RPC wrapper |
| `src/shared/config.js` | Supabase client configuration |
| `src/shared/game-logic.js` | Shared game utilities |
| `docs/PROJECT_STRUCTURE.md` | Detailed architecture and maintenance guide |
| `vercel.json` | Vercel deployment configuration |

For the full directory map and module-loading details, see the **[Project Structure & File Guide](docs/PROJECT_STRUCTURE.md)**.

---

## 🤝 Contributing

Contributions, bug reports, and ideas are welcome.

You can help by:

- Reporting bugs and suggesting improvements.
- Fixing issues and improving reliability.
- Refining game mechanics and multiplayer behaviour.
- Improving the interface and mobile experience.
- Building new features or adding games.

### Contribution steps

1. Fork this repository.
2. Create a branch for your changes.
3. Make and test your changes.
4. Commit and push your branch.
5. Open a pull request with a clear description.

<a href="https://github.com/piratekaz/Bingooo/pulls"><strong>Submit a contribution →</strong></a>

---

## 🛠️ Support

Found a bug or need help? Open an issue on GitHub.

- [Report a bug](https://github.com/piratekaz/Bingooo/issues/new)
- [Request a feature](https://github.com/piratekaz/Bingooo/issues)
- [View the source code](https://github.com/piratekaz/Bingooo)

---

<p align="center">
  <strong>Made for fun. Built for everyone.</strong><br />
  <a href="https://bingooo-delta.vercel.app/">Play Bingooo</a>
  &nbsp; · &nbsp;
  <a href="https://github.com/piratekaz/Bingooo">GitHub Repository</a>
</p>
