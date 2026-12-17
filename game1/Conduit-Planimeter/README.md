# CONDUIT PLANIMETER

**Master the energy. Control the grid.** Conduit Planimeter is a browser-based, five-level territory-capture game. Move around a 20×20 substation grid, trace a closed path, and claim unoccupied cells while avoiding surges, darkness, obstacles, and reactor pulses.

## How to Run

No build step, package installation, or external service is required.

- Open `index.html` directly in a modern browser, or
- Serve this directory with a static server. For example, from the project folder run `python -m http.server 8000`, then open `http://localhost:8000`.

## Controls

| Input | Action |
| --- | --- |
| Arrow keys or W/A/S/D | Move one grid cell |
| Space | Start tracing from a safe boundary |
| Escape | Pause/resume; Escape also returns from menus or level introductions |
| R | Restart the current level |
| M | Mute/unmute audio |
| Mouse | Activate menu buttons, choose a level, and interact with settings |
| Up/Down + Enter | Navigate and activate menu buttons |

During a trace, close the path by returning to safe territory. The empty cells enclosed by the path are captured; previously captured territory and obstacles are not awarded again. Capture the target shown in the HUD to complete a level. Surge or reactor contact costs a life, with a brief invulnerability period after damage.

## Levels

| Level | Sector | Difficulty | Target |
| --- | --- | --- | --- |
| 01 | Training Chamber | Easy | 20% |
| 02 | Voltage Passage | Medium | 30% |
| 03 | Shadow Grid | Hard | 40% |
| 04 | Overload Sector | Very Hard | 50% |
| 05 | Plasma Core | Extreme | 65% |

Each level introduces additional hazards. Levels unlock in order as the previous sector is completed. Level 5 includes a central reactor with warned, periodic danger pulses. Static obstacles cannot be crossed or captured; the Level 5 layout leaves enough open cells to reach its target.

## Menus, Settings, and Progress

- The main menu provides Play Game, Level Select, How to Play, Settings, and Credits.
- Pause with Escape to resume, restart, change settings, or return to the main menu.
- Settings include master/music/effects volume, mute, tutorial hints, screen shake, visual effects, and fullscreen where supported.
- Progress, completed sectors, best scores, achievements, and supported preferences are saved in this browser's `localStorage` under `conduitPlanimeter.progress.v1`.
- Use **Settings → Reset All Progress** to clear saved progress after confirmation. Audio and display preferences are retained.
- Browsers may require a click or keypress before audio can start. Music and effects are synthesized with Web Audio; the game does not depend on external audio files.

## Project Structure

```text
Conduit-Planimeter/
├── index.html       # Accessible canvas entry point
├── style.css        # Responsive full-viewport layout
├── game.js          # Game systems, menus, five levels, and rendering
├── assets/
│   └── README.txt   # Notes on optional assets; current audio is synthesized
└── README.md        # This guide
```

The project is a dependency-free classic-script canvas game. Gameplay and UI are rendered into a 1280×720 logical scene that scales to the browser viewport.
