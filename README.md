# Glimmerdeep (Glimmertief)

**[🇩🇪 Deutsche Anleitung → README.de.md](README.de.md)**

A dark, atmospheric 2D action platformer in the metroidvania style, built as a Windows desktop app. You play **Ember**, the last wandering spark, travelling through twelve underground realms to rekindle the dying **Primal Light**.

## Features

- **12 regions, 240 rooms:** Ashen Grove, Clockwork Foundry, Star Archive, Glassbloom Garden, Mirror Lake, Frost Vaults, Sunken Dunes, Heart of the Deep, Cloud Heights, Mist Marsh, Obsidian Keep and Echo Labyrinth. Each has its own look, particles, enemies and music.
- **40 bosses:** 8 on the main path, including the story's final boss, plus 32 optional ones. The hardest is a secret boss in the Echo Labyrinth.
- **4 movement abilities that unlock new paths:** Ember Dash, Vine Grip (wall jump), Ash Wings (double jump) and Light Strike.
- **24 talismans:** Equip them at shrines in a limited number of notches.
- **Merchant and cartographer:** Spend Glimmer on talismans, ember shards and notches. Each region's map must be bought before it shows up on the map screen.
- **Heart Embers:** Collect 3 ember shards to gain more health.
- **Difficulty modes:** Easy, Normal and Hardcore. In Hardcore you have one life, and the save is deleted when you die.
- **Hall of Echoes:** Refight any boss you've defeated and chase best times, or run the Echo Gauntlet against all 40 bosses in a row.
- **Creature Book:** Every enemy and boss gets an entry with a picture, description and kill count. After 10 kills of an enemy type, a combat tip unlocks.
- **Hand-drawn look:** Ink outlines, pen hatching, paper grain and handcrafted props such as lanterns, statues, bookshelves, gears and bones.
- **Your own music:** Put MP3 files into `src/music/` and the game plays them with smooth crossfades. Ready-made Suno prompts for every region are in [`src/music/README.md`](src/music/README.md). Without files, the built-in music plays.
- **Saves:** 3 save slots, each can be deleted.
- **Story:** An animated prologue and a cinematic ending with a 3D camera flight through every realm.
- **Customisable title screen:** Choose the background region and your spark's colour.
- **Languages:** German and English, switchable at any time.
- **Controls:** Full controller support with rumble, plus keyboard.
- **Graphics up to 4K:** Everything is drawn at your screen's full resolution, up to 3840×2160. Rocks have soft, organic shapes, and there's depth-of-field, light shafts and blurred foreground silhouettes. You choose the quality in the settings: Low, Medium or High.
- **New hero:** Ember wears a hood with a glowing tip, plus a cape and scarf with cloth physics. There's also a run animation, a visible ember blade and a pulsing core.
- **Fully rebindable controls:** Under Settings → Key bindings you map every action to two keys and a controller button.
- **Abilities to unlock:** You start without dash, wall grip, double jump and Light Strike. Each one comes from a Warden, with its own unlock sequence. The "Abilities" page in the pause menu shows what's still missing and where to find it.
- **Sound:** All music and sound effects are synthesised live, so no audio files are needed.

## What you need to install

You need one thing: **Node.js** (LTS version, 18 or newer).

1. Download it from **https://nodejs.org** and pick the "LTS" button.
2. Run the installer and keep all default options.
3. Restart your PC or at least open a new command window.

Git is optional. You can also download the repository as a ZIP file ("Code" → "Download ZIP") and unpack it.

## Play right away (without building)

Double-click **`start.bat`**.

The first start installs the dependencies, which takes a few minutes. After that the game opens straight away.

## Build a real .exe

Double-click **`build.bat`**. When it's done, the `dist` folder opens and contains:

| File | What it is |
|---|---|
| `Glimmertief Setup 1.0.0.exe` | Installer that creates desktop and start-menu shortcuts |
| `Glimmertief-Portable.exe` | Single file that runs without installation, for example from a USB stick |

You can share either file. The people you share it with don't need Node.js.

### Building by hand (command line)

```bat
npm install
npm start          :: play in development mode
npm run build      :: build installer + portable exe into dist\
```

## Controls

| Action | Keyboard | Controller |
|---|---|---|
| Move | Arrow keys / WASD | Left stick / D-pad |
| Jump (hold = higher) | Space / Z | A |
| Strike (+ up/down to aim) | X / J | X |
| Ember Dash | C / Shift | B / RB / RT |
| Light Strike | V | Y |
| Heal (hold, costs Glow) | F | LB / LT |
| Rest / read / talk | Up | Stick up |
| Map | M / Tab | Select / View |
| Pause | Esc / P | Start / Menu |
| Fullscreen | F11 / Alt+Enter | |

## Tips

- **Shrines:** Resting saves the game, restores health and lets you change talismans.
- **Glow:** Hitting enemies fills the Glow orb. Spend it on healing or Light Strike.
- **Down-strike:** Striking downward onto an enemy bounces you back up.
- **Maps:** The cartographer **Mira** sells each region's map. Without the *Map Compass* talisman you won't see your own position on it.
- **Barriers:** Cracked rock, smooth shafts, wide chasms and thorny vines each need a specific ability. Seals need a certain number of cores.

## Project structure

```
main.js / preload.js   Electron desktop shell
build.bat / start.bat  One-click build and launch for Windows
build/icon.png         App icon
src/index.html         Game page
src/js/                Game code (world, rendering, entities, bosses, UI, audio, input, translations)
```

## Troubleshooting

**"self-signed certificate in certificate chain" during `npm install`**
Your network (school, company or antivirus) inspects encrypted traffic with its own certificate, and Node.js refuses to download Electron. Build the game on another network, for example at home or over a phone hotspot. The finished `.exe` doesn't need internet afterwards.

**"EPERM: operation not permitted"**
Delete the `node_modules` folder by hand and run `build.bat` again. If that doesn't help, move the project out of "Downloads" into a simple folder like `C:\Games\Glimmerdeep`.

**The game stutters**
Set graphics quality to "Medium" or "Low" in the settings.

## Save data

Saves and settings live in the app's own storage, in `%APPDATA%\Glimmertief`. Delete individual saves from the save-slot screen with Del or the Y button.
