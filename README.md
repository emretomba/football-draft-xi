# Football Draft XI

[![Tests](https://github.com/emretomba/football-draft-xi/actions/workflows/ci.yml/badge.svg)](https://github.com/emretomba/football-draft-xi/actions/workflows/ci.yml)
[![Play online](https://img.shields.io/badge/play-online-c8322b)](https://football-draft-xi.web.app/)
[![Offline version](https://img.shields.io/badge/offline-version-1d2a4d)](https://emretomba.github.io/football-draft-xi/)

**A two-player football draft game.** You and your opponent take turns picking players from the same table and try to build the strongest XI. Play online (matchmaking, room links, invites, friends list), against bots, in a tournament, or on one screen. Runs in the browser, as an installable PWA and as an Android app.

🇹🇷 [Türkçe README](README.tr.md)

| Main menu | Dark theme · English |
|---|---|
| ![Football Draft XI main menu](docs/screenshots/menu.png) | ![](docs/screenshots/menu-dark-en.png) |

**Play:** [football-draft-xi.web.app](https://football-draft-xi.web.app/) is the full game with every mode, online included.

**Offline version:** [emretomba.github.io/football-draft-xi](https://emretomba.github.io/football-draft-xi/) is the same game as a single file without the online modes (vs bots, tournament vs bots, two players on one screen).

## Gameplay
- **324 cards across 27 era-league squads of 12** (80s to 20s, seven leagues), 28 managers and 12 formations.
- **Draft:** rock-paper-scissors decides who picks first, then alternating picks over 11 rounds. Each round deals 6 cards from a random era-league XI.
- **Formations and managers:** each player chooses a formation and a manager from four offers. Everything is offered with equal probability, and a die re-rolls all four.
- **Three dice:** change the era or the league of the table, re-roll the formation or manager offers (each can be used again while you have dice left), or shuffle the table (once per XI).
- **Scoring:** cards are rated 80–99 in their own positions. Fame and quality, team role, awards and best season are all measured on one scale; 20s cards are 2 lower because the era is unfinished. A nearby position costs 6, a far one 30, an outfield player in goal 40. Team score = average rating + chemistry, both whole numbers.
- **Chemistry:** 3 people sharing a nationality, league or era give +1, 5 give +2, 7 give +3. The captain counts as two, the manager as one.
- **Tasks and rewards:** three daily tasks and permanent achievements unlock crest shapes, patterns and colours. They never affect matches.
- **Guests** play offline modes (bots, bot tournament, same screen). Online modes need Google sign-in.
- **Match:** the win probability follows the score gap. The result plays out in a ~15-second 2D match view: 22 players and the ball move on the pitch, goals are scored by the right player, and both online players see the same match. A draw after 90 minutes goes to extra time up to 120, then to a kick-by-kick shootout (up to five each).
- **Reconnect:** close the page or lose connection and you have 45 seconds to return to the same match where you left off.
- **Rank and leaderboard:** database rules accept a win only when both players report the same result; the top 50 are on the 🏆 screen. Errors and daily counters are stored under `logs` and `stats`.
- **Modes:** quick match (online matchmaking), vs bot (Easy / Normal / Hard), tournament (public 4-player ranked bracket, private invite-only bracket filled with bots, or escalating bots), play a friend (room link, code, invite, same screen).

| Draft | Live score · extra time | Result |
|---|---|---|
| ![](docs/screenshots/draft.png) | ![](docs/screenshots/live.png) | ![](docs/screenshots/result.png) |
| **Rock · paper · scissors** | **Line-up** | **Profile & crest** |
| ![](docs/screenshots/rps.png) | ![](docs/screenshots/arrange.png) | ![](docs/screenshots/profile.png) |

On phones the game is landscape-only and the pitch becomes an 11-row line-up list:

![Phone, landscape](docs/screenshots/phone.png)

## Tech
- **Front end:** framework-free modern JavaScript, HTML5 and CSS3 with no build step.
  - Theme tokens with light/dark mode, container queries and keyframe animations.
  - Fonts, flags and the Firebase SDK are vendored, so there are no CDN dependencies.
- **Online:** Firebase Realtime Database + Authentication (anonymous and Google).
  - **Deterministic lockstep:** both clients run the same seeded PRNG (mulberry32), and each client writes only its own inputs. There is no game server; both screens play the bit-identical match. UI-only randomness uses a separate RNG so animations never desync.
  - **Rooms:** lobby and match rooms use presence with `onDisconnect` cleanup.
  - **Matchmaking:** deterministic pairing by `(since, peer)` plus a handshake.
  - **Resilience:** if the opponent drops, the AI takes over.
  - **Security rules** (`database.rules.json`): users write only their own records, and friend lists are private.
- **AI opponent:** three difficulty levels covering card valuation, formation and manager choice, dice use and line-up optimisation.
- **Mobile:**
  - PWA with a manifest, a service worker and an offline shell.
  - Capacitor 6 Android project, landscape-locked, using `@capacitor/share` and `@capacitor/haptics`.
- **Audio:** short CC0 sound effects (Kenney) with Web Audio API fallbacks, a looping background track at low volume, and synthesized whistle and goal sounds. Haptics on phones.
- **i18n:** Turkish and English through a small custom translation layer.
- **Testing:**
  - `npm test` runs Playwright end-to-end tests. Two browser tabs play each other over a fake Firebase (quick match, rematch, room code, invites, friends, opponent leaving), and the tests assert both screens end with identical scores, squads, line-ups and match events. Offline modes are covered too.
  - Game balance (formation strength, offer fairness) was tuned with 60,000-match headless Monte Carlo simulations.
- **CI/CD (GitHub Actions):**
  - tests on every push
  - Firebase deploy on `main`
  - Android APK build (attached to Releases on `v*` tags)
  - the offline single-file version published to GitHub Pages

## Run locally
```bash
npm install
npm run serve                      # http://localhost:8080 (online modes off until Firebase is configured)
npx playwright install chromium    # once
npm test
python3 scripts/build-local.py     # single-file offline build: football-draft-xi.html
```

## Deploy
1. Create a Firebase project. Enable **Anonymous** and **Google** sign-in, and create a **Realtime Database** (locked mode).
2. `npm run configure -- --config firebase.txt --email you@example.com`. This writes `web/firebase-config.js`, `.firebaserc`, the share-preview URL and the privacy contact.
3. `npx firebase-tools login && npm run deploy`

For automatic deploys, add a Firebase service-account JSON as the `FIREBASE_SERVICE_ACCOUNT` repository secret.

## Project structure
```
web/                    the site (game, privacy, 404, PWA, fonts, flags, Firebase SDK)
web/css/style.css       all styling (theme tokens, cards, screens, phone layout)
web/js/data.js          cards, XIs, managers, formations
web/js/game.js          game logic, AI, lockstep sync, in-game screens
web/js/ui.js            menu, lobby, top bar, dialogs
web/js/profile.js       profile, crest drawing, stats
web/js/tasks.js         daily tasks, achievements, crest unlocks
web/js/i18n.js          Turkish / English strings
web/js/audio.js         sound effects, music, haptics
web/js/tutorial.js      interactive tutorial match
web/net-firebase.js     online layer
android/                Capacitor Android project
scripts/                Firebase configuration, single-file build
tests/                  end-to-end tests + fake Firebase
database.rules.json     database security rules
.github/workflows/      tests, deploy, APK, offline version
```

## Legal
Football Draft XI is an unofficial fan game. It is not affiliated with or endorsed by any player, club, league or football organisation. Player names appear as text for identification only, with no photos, club crests or league logos. Ratings are the game's own assessment. Free, with no ads or purchases.

**All rights reserved.** The source is public so it can be read, but it may not be copied, modified, redistributed, hosted or used commercially without written permission; see [LICENSE](LICENSE). (Versions before 5 December 2026 were MIT-licensed.) Third-party parts keep their own licences: fonts (Alfa Slab One, Work Sans) under the SIL Open Font License 1.1, flags from flag-icons (MIT), the Firebase SDK (Apache 2.0) and Kenney sound effects (CC0).
