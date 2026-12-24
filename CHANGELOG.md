# Changelog

All notable changes to this integration are documented in this file. The format
follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and the project
uses [semantic versioning](https://semver.org/).

Describe each change under `## [Unreleased]` as you make it. The Release
workflow moves that section under the version it ships, and the section becomes
the notes of the version's GitHub Release.

## [Unreleased]

## [1.1.1] - 2026-12-24

### Security

- Runtime dependency `ws` updated to 8.23.4 (GHSA-37g9-w4hg-h9qr: memory exhaustion through unbounded automatic pong replies).

## [1.1.0] - 2026-12-10

### Added

- First version of the NYT Games integration, created from the Gladys JavaScript template.
- NYT Wordle, Spelling Bee and Connections devices: streaks, games played and won, words and pangrams found, read with the `NYT-S` cookie of the user.
- Scene triggers `game_played` and `streak_lost`, scene action `refresh_stats`, dashboard widget `nyt_stats`, and a "Test the connection" button.
- Descriptions and texts in English, French, German and Spanish, and documentation in the four languages.

### Changed

- The SDK `@gladysassistant/integration-sdk` is at its latest version (0.16.1).

### Removed

- The template's demo devices (weather station, plug, light, switch, motion sensor, camera), the Open-Meteo driver and their manifest entries.

[Unreleased]: https://github.com/gboulvin/gladys-nyt-games/compare/v1.1.1...HEAD
[1.1.1]: https://github.com/gboulvin/gladys-nyt-games/compare/v1.1.0...v1.1.1
[1.1.0]: https://github.com/gboulvin/gladys-nyt-games/releases/tag/v1.1.0
