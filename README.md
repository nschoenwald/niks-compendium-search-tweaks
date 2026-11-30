# Nik's Compendium Search Tweaks

[![Latest Downloads](https://img.shields.io/github/downloads/nschoenwald/niks-compendium-search-tweaks/latest/module.zip?label=latest%20downloads)](https://github.com/nschoenwald/niks-compendium-search-tweaks/releases/latest)
[![Total Downloads](https://img.shields.io/github/downloads/nschoenwald/niks-compendium-search-tweaks/module.zip?label=total%20downloads)](https://github.com/nschoenwald/niks-compendium-search-tweaks/releases)

A lightweight Foundry VTT module that lets GMs configure which compendium packs are excluded from the native V14 sidebar content search.

Foundry V14 upgraded the Compendium sidebar tab's filter to search **within** each compendium's contents — a great feature, but with many installed modules and systems it can produce noisy results from packs that are irrelevant to your game. This module lets you selectively exclude packs from those search results while keeping them fully accessible in the sidebar.

---

## Compatibility

| | Minimum | Verified |
|---|---|---|
| **Foundry VTT** | V14 | V14 |

This module is **system-agnostic** — it works with any game system.

**Optional dependency:** [libWrapper](https://foundryvtt.com/packages/lib-wrapper) — used if available for cleaner method patching. Falls back to a direct prototype override if not installed.

---

## Features

### Compendium Search Exclusions

Configure which compendium packs are excluded from the sidebar content search via a dedicated settings form:

- **Grouped pack list** — packs are organized by source (System, World, Modules) with human-readable package titles
- **Whole-source toggle** — a checkbox on each group header excludes or includes all of its packs at once
- **Auto-exclude new packs** — per source, automatically exclude packs that are added later (e.g. by a module update); they are picked up the next time the world loads
- **Local filter** — quickly find packs by name, folder or source in long lists
- **Bulk actions** — "Exclude All" / "Include All" buttons for fast configuration; they apply to the packs currently shown by the filter
- **Counter and cleanup** — shows how many packs are excluded and lets you remove leftover exclusions for packs that are no longer installed
- **Visual feedback** — excluded packs are dimmed with strikethrough in the settings form
- **Non-destructive** — excluded packs remain fully visible and accessible in the sidebar when no search is active; they are only hidden from search results
- **Full result list** — excluded packs are filtered out before the sidebar's result limit is applied, so they never crowd out results from other packs
- **Remembers disabled modules** — exclusions for packs from modules that are currently disabled are kept when you save

### Sidebar Integration

- **Right-click menu** — right-click a compendium in the sidebar and choose **Exclude from Search** / **Include in Search** (GM), or **Hide from My Search** / **Show in My Search** (players)
- **Exclusion badges** — excluded compendiums show an icon in the sidebar (a crossed-out eye for GM exclusions, a crossed-out person for personal ones)

### Personal Exclusions

Every user, including players, can hide additional compendiums from their own search via **Settings → Module Settings → My Search Exclusions** or the sidebar right-click menu. Personal exclusions only affect that user. Packs the GM has excluded for everyone are shown locked.

### Settings

| Setting | Default | Description |
|---|---|---|
| **Hide Excluded Packs While Searching** | On | While searching, also hide excluded compendium entries themselves, even if their name or folder matches the search. |
| **Exclude From Other Document Lookups** | Off | Also apply exclusions to other uses of Foundry's document index, such as the link suggestions when highlighting text in a journal editor. This can also affect other modules that search the document index. |

### How to Configure

1. Go to **Settings → Module Settings → Nik's Compendium Search Tweaks**
2. Click the **Configure** button next to **Configure Search Exclusions** (GM) or **My Search Exclusions** (everyone)
3. Check the compendium packs you want to exclude from search
4. Click **Save Changes**

Alternatively, right-click any compendium in the sidebar.

---

## Languages

🇬🇧 English · 🇩🇪 Deutsch · 🇫🇷 Français (thanks Kameleau)

Translations into other languages by native speakers are welcome as an issue or pull request.

---

## Modules by Nik

### 🧩 Nik's Tweaks
* **[Nik's Foundry Tweaks](https://github.com/nschoenwald/niks-foundry-tweaks)** – System-independent quality-of-life tweaks and the shared settings dashboard of Nik's Tweaks modules.

### 🎲 D&D 5e Specific
* **[Nik's DnD5e Tweaks](https://github.com/nschoenwald/niks-dnd5e-tweaks)** – Consolidated collection of quality-of-life enhancements and combat automation tweaks for DnD5e.
* **[Nik's Give & Take](https://github.com/nschoenwald/niks-give-and-take)** – Players hand items and money to other characters and the party, and take them from the party's stash.

### ⚔️ Combat & Token Tools
* **[Nik's Action HUD](https://github.com/nschoenwald/niks-action-hud)** – Sleek, modern canvas-docked Action HUD for quick access to attacks, spells, inventory, and utility rolls.
* **[Nik's Effects Panel](https://github.com/nschoenwald/niks-effects-panel)** – Floating panel next to the sidebar that shows the selected token's active effects, to check, disable or remove them without opening the character sheet.
* **[Nik's Token Tags](https://github.com/nschoenwald/niks-token-tags)** – Automatically numbers duplicate combatant NPCs (A, B, C…) with color-coded letter overlays.
* **[Nik's Shared NPC Initiative](https://github.com/nschoenwald/niks-shared-npc-initiative)** – Groups NPCs of the same type in combat so they share a single initiative roll.
* **[Nik's Movement Control](https://github.com/nschoenwald/niks-movement-control)** – GM controls to toggle player movement and automatically restrict/allow movement on combat start and end.
* **[Nik's Token Motion](https://github.com/nschoenwald/niks-token-motion)** – Tokens hop square by square like miniatures, lift and set down like chess pieces, or glide smoothly, and long moves no longer crawl across the map.
* **[Nik's Tiny Change Logs](https://github.com/nschoenwald/niks-tiny-changelogs)** – Compact, single-line chat messages logging token HP and Temp HP changes.

### 🎨 Visuals & Display
* **[Nik's Dynamic Roll Area](https://github.com/nschoenwald/niks-dynamic-roll-area)** – Dynamically restricts Dice So Nice 3D dice rolling area to exclude the sidebar / chat log across all screen resolutions and window sizes.

### ⚙️ Utilities & System Management
* **[Nik's Settings Locks](https://github.com/nschoenwald/niks-settings-locks)** – Soft-lock and hard-lock client settings and keybindings across all connected players.
* **[Nik's Compendium Search Tweaks](https://github.com/nschoenwald/niks-compendium-search-tweaks)** – Configure which compendium packs are included or excluded from native sidebar search.
* **[Nik's Copy Environment](https://github.com/nschoenwald/niks-copy-environment)** – Copy the list of systems, modules, and versions, and export/import game and player settings.
* **[Nik's Show & Tell](https://github.com/nschoenwald/niks-show-and-tell)** – Share popout images to chat and paste image files directly into chat messages.
* **[Nik's Zoom / Pan Options](https://github.com/nschoenwald/niks-zoom-pan-options)** – Touchpad and scroll wheel pan/zoom controls and canvas navigation enhancements.
* **[Nik's Scene Transformations](https://github.com/nschoenwald/niks-scene-transformations)** – Rotate scenes or add playable space around them, with tokens, walls, lights, tiles and regions moved along so everything stays in place.
* **[Nik's Wall Height](https://github.com/nschoenwald/niks-wall-height)** – Give walls a bottom and top elevation, so tokens, lights and sounds above or below a wall ignore it.
* **[Nik's Scene Defaults](https://github.com/nschoenwald/niks-scene-defaults)** – Set your own defaults for new scenes (grid, vision, fog, lighting, background and more), so you don't have to change them on every scene.
