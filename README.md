<div align="center">
  <img src="public/logo-transparent.png" alt="Scouts Troop 8" width="160" />

  # 🌲 روح الغابة — Spirit of the Forest

  **An Arabic-language desktop application for scout leaders to ceremonially assign scouts into one of three troops — الذئب (Wolf), الصقر (Falcon), or الحوت (Whale) — in the style of a magical sorting ritual.**

  <img src="public/spirit-character.png" alt="Spirit of the Forest" width="420" />
</div>

---

Built as a premium, child-friendly experience for **Scouts Troop 8**, featuring a fully animated golden forest guardian rendered in three.js, fair balanced-random group assignment, and a ceremonial per-scout summoning flow inspired by the Harry Potter sorting hat.

## 🏕️ The Three Troops

<table>
  <tr>
    <td align="center"><img src="public/wolf.jpg" alt="الذئب" width="220" /><br /><b>الذئب</b><br /><sub>Wolf</sub></td>
    <td align="center"><img src="public/falcon.jpg" alt="الصقر" width="220" /><br /><b>الصقر</b><br /><sub>Falcon</sub></td>
    <td align="center"><img src="public/whale.jpg" alt="الحوت" width="220" /><br /><b>الحوت</b><br /><sub>Whale</sub></td>
  </tr>
</table>

---

## ✨ Features

- **Interactive forest spirit** — a three.js point-cloud guardian sampled from a character image, with drifting golden particles, pointer-tracking tilt, breathing motion, and ritual reactions on each summon.
- **One scout at a time** — type a name, pick a grade, click **استدع روح الغابة**. The spirit performs its ritual and the chosen group's character steps up dramatically.
- **Balanced fair assignment** — the algorithm prioritizes equal group size, grade balance across groups, and controlled randomness (see [src/lib/assign.ts](src/lib/assign.ts)).
- **Three group characters** — Wolf, Falcon, and Whale stand at the bottom of the screen with idle bobbing and a glowing step-up reveal when chosen.
- **Dark-and-gold scout identity** — forest-night backdrop, gold accents, Arabic RTL typography (Tajawal).
- **Offline-first desktop app** — bundled via Tauri 2 as a native Windows/Mac/Linux binary. No backend, no internet required.

---

## 🛠️ Tech Stack

| Layer | Choice |
|---|---|
| Shell | [Tauri 2](https://tauri.app/) (Rust) |
| UI | [React 18](https://react.dev/) + [TypeScript](https://www.typescriptlang.org/) |
| Build | [Vite](https://vitejs.dev/) |
| 3D | [three.js](https://threejs.org/) + [@react-three/fiber](https://r3f.docs.pmnd.rs/) + [@react-three/postprocessing](https://github.com/pmndrs/react-postprocessing) (Bloom) |
| Animation | [Framer Motion](https://www.framer.com/motion/) |
| Styling | [Tailwind CSS](https://tailwindcss.com/) with RTL support |
| State | [Zustand](https://github.com/pmndrs/zustand) |
| Fonts | Tajawal (Google Fonts) |

---

## 📁 Project Structure

```
spirit-of-the-forest/
├── src/
│   ├── App.tsx                        # Root layout
│   ├── main.tsx
│   ├── index.css                      # Tailwind + forest background
│   ├── types.ts                       # Scout / Group types
│   ├── components/
│   │   ├── ForestSpirit.tsx           # three.js spirit guardian
│   │   ├── GroupCharacters.tsx        # Wolf / Falcon / Whale bottom strip
│   │   └── ScoutForm.tsx              # Name + grade + summon button
│   ├── lib/
│   │   ├── assign.ts                  # Balanced group-assignment algorithm
│   │   └── pointCloud.ts              # Image → particle cloud sampler
│   └── store/
│       └── useScoutStore.ts           # Zustand store
├── src-tauri/                         # Tauri Rust shell
│   ├── Cargo.toml
│   ├── build.rs
│   ├── src/main.rs
│   └── tauri.conf.json
├── public/
│   ├── logo-transparent.png           # Scouts Troop 8 emblem
│   ├── spirit-*.png                   # Spirit character layers
│   ├── spirit-background.png
│   ├── wolf.jpg / falcon.jpg / whale.jpg
├── index.html
├── package.json
├── tailwind.config.js
├── postcss.config.js
├── tsconfig.json
└── vite.config.ts
```

---

## 🚀 Getting Started

### Prerequisites

- **Node.js** ≥ 18
- **Rust** (for Tauri desktop builds) — install via [rustup](https://rustup.rs/)
- **Platform toolchains**:
  - **Windows**: Microsoft C++ Build Tools + WebView2
  - **macOS**: Xcode Command Line Tools
  - **Linux**: `webkit2gtk`, `libgtk-3-dev`, `librsvg2-dev`, etc. — see [Tauri prerequisites](https://tauri.app/start/prerequisites/)

### Install

```bash
git clone https://github.com/<your-username>/spirit-of-the-forest.git
cd spirit-of-the-forest
npm install
```

### Run in development

**Web only** (fastest, no Rust needed):
```bash
npm run dev
```
Open the URL Vite prints (usually `http://localhost:1420`).

**Full desktop app** (with Tauri):
```bash
npm run tauri dev
```

### Build for production

**Web bundle**:
```bash
npm run build
```
Output goes to `dist/`.

**Native desktop installers**:
```bash
npm run tauri build
```
Output appears under `src-tauri/target/release/bundle/` (platform-specific installers: `.msi`, `.dmg`, `.AppImage`, etc.).

---

## 📸 Screenshots

> Drop screenshots into a `docs/screenshots/` folder and they'll render here.

<div align="center">
  <table>
    <tr>
      <td align="center">
        <img src="docs/screenshots/home.png" alt="Home view" width="480" /><br />
        <sub>The spirit idles at the home screen with the three troop characters below.</sub>
      </td>
      <td align="center">
        <img src="docs/screenshots/ritual.png" alt="Summoning ritual" width="480" /><br />
        <sub>A scout is summoned — the chosen troop steps forward in golden light.</sub>
      </td>
    </tr>
  </table>
</div>

---

## 🎮 How to Use

1. Launch the app — the Spirit of the Forest appears as a glowing golden guardian filling the screen, with the three group characters at the bottom.
2. Type the scout's **name** in the input field.
3. Pick their **grade** (السابع / الثامن / التاسع).
4. Click **✦ استدع روح الغابة ✦**.
5. The spirit performs its ritual and the chosen group character steps forward — that scout is now part of that troop.
6. Repeat for each scout. The algorithm balances sizes and grade distribution automatically.

---

## 🧮 Assignment Algorithm

For each summoned scout, [`pickGroupFor`](src/lib/assign.ts) selects the target group using this priority:

1. **Lowest total count** — keeps all three groups within ±1 of each other.
2. **Lowest same-grade count** — spreads each grade evenly so no group clusters the same grade.
3. **Random tie-break** — when multiple groups are equally valid, picks uniformly at random.

This is both fair and ceremonial: the outcome feels magical, but is provably balanced across any sequence of summons.

---

## 🎨 Credits

- **Scouts Troop 8** — for the vision and brief.
- **Tajawal** font by Boutros International.
- Spirit artwork, group characters, and background art are custom assets bundled in `public/`.

---

## 📜 License

Private — all rights reserved by Scouts Troop 8. Not licensed for external use without permission.
