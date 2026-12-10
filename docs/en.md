# NYT Games

NYT Wordle, Spelling Bee and Connections stats: streaks, games played.

Cloud integration, usable worldwide. It reads your stats from the New York Times games service, the same way as the Home Assistant "NYT Games" integration.

## Installation

1. In Gladys, open **Integrations**, then the external integrations store.
2. Search for **NYT Games** and click **Install**.
3. Wait for the container to start: the integration shows up in the list.

## Configuration

1. Log in to [nytimes.com](https://www.nytimes.com) in your browser.
2. Open the developer tools (F12), then **Storage** (or **Application**) > **Cookies** > `https://www.nytimes.com`, and copy the value of the `NYT-S` cookie.
3. Paste it in the **NYT-S cookie** field of the integration and save. The value is stored as a secret and never logged.
4. Click **Test the connection**. The cookie expires after a while: paste a new one when the integration says it was refused.

The **Refresh interval** (5 minutes minimum, 15 by default) sets how often the stats are read.

## Usage

Open the Discovery tab and add the three devices: **NYT Wordle**, **NYT Spelling Bee** and **NYT Connections**. Their features are read-only counters:

- Wordle and Connections: current streak, max streak, games played, games won.
- Spelling Bee: puzzles started, words found, pangrams found.

## Scenes and dashboards

- **Triggers**: _Game played_ (a new game was seen, with `game`, `games_played`, `current_streak`) and _Streak lost_ (the Wordle or Connections streak dropped, with `game`, `previous_streak`). They fire at the refresh that sees the change, never right after a restart.
- **Action**: _Refresh NYT Games stats_ reads one game or all of them now and returns the number of games refreshed and the two streaks. It does not fire triggers: the next regular refresh does.
- **Widget**: _NYT Games_ shows the Wordle and Connections streaks and the Spelling Bee words, live, with a refresh button.

## Help

A question or a problem? Ask on the [Gladys community forum](https://community.gladysassistant.com) or open an issue on the [GitHub repository](https://github.com/gboulvin/gladys-nyt-games/issues).
