# Changelog

All notable changes to this project will be documented in this file.

## [14.4.0] - 2026-12-25
### Changed
- **Changes are saved immediately**: The exclusion windows no longer have a "Save Changes" button. Every checkbox takes effect right away, and changes made elsewhere (by right-click or by another GM) show up while the window is open.
- **Safer bulk actions**: "Exclude All" and "Include All" now ask before changing anything.
- **Clearer sidebar icon**: Packs excluded by the GM now show a crossed-out filter instead of a crossed-out eye, which Foundry already uses for packs that players can't see.
- **Foundry 14.371**: This is now the minimum version. Your existing exclusions are carried over automatically the next time a GM loads the world.

### Fixed
- Saving the exclusion window no longer undoes changes that were made elsewhere while it was open.
- Pressing Enter in the filter box no longer saves and closes the window.
- "Automatically exclude new packs" is no longer forgotten for modules that are currently disabled.
- Removing exclusions for uninstalled packs no longer removes those of modules that are only disabled.
- Searching no longer shows empty folders whose only matching packs are excluded.
- New packs are no longer skipped by automatic exclusion if saving fails once.
- New packs created during a session are now excluded automatically at the next load, even if the GM changed other exclusions in the meantime.
- Assistant GMs who aren't allowed to modify settings no longer get errors. They can hide packs from their own search instead, like players.
- Unchecked source checkboxes no longer look filled in the light theme.
- Pack names that are translated in the sidebar are now also translated in the exclusion windows.

## [14.3.1] - 2026-11-30
### Changed
- **Foundry 14.371**: Verified with Foundry 14.371. Nothing else changes.

## [14.3.0] - 2026-11-09
### Added
- **French translation**: The module is now available in French, reviewed by Kameleau. Thank you!

## [14.2.1] - 2026-11-04
### Removed
- Removed the French, Spanish, Italian, Brazilian Portuguese, Japanese, Polish and Czech translations. They were machine-translated and never checked by a native speaker. Players who use Foundry in one of these languages now see this module in English. Translations by native speakers are welcome as an issue or pull request.

## [14.2.0] - 2026-11-02
### Added
- The module is now available in German, French, Spanish, Italian, Brazilian Portuguese, Japanese, Polish and Czech.

## [14.1.0] - 2026-10-26
### Added
- **Right-click to exclude**: Right-click a compendium in the sidebar to exclude it from search (or include it again) without opening the settings.
- **Exclusion badges**: Excluded compendiums show a small icon in the sidebar so you can see why their contents don't appear in search.
- **Personal exclusions for players**: Every user can now hide extra compendiums from their own search via **My Search Exclusions** in Module Settings or the right-click menu. Compendiums the GM excluded for everyone stay excluded.
- **Exclude whole sources at once**: Each group in the settings form (system, world, or module) has a checkbox that toggles all of its packs.
- **Auto-exclude new packs**: Per source, you can choose to automatically exclude packs that get added later, for example by a module update.
- **Hide excluded packs while searching** (setting): Choose whether excluded compendiums themselves are hidden during a search when their name matches. On by default, as before.
- **Exclude from other lookups** (setting): Optionally apply your exclusions to other places that search Foundry's document index, such as the link suggestions in journal editors.
- **Counter and cleanup**: The settings form shows how many packs are excluded and offers to remove leftover exclusions for compendiums that are no longer installed.

### Fixed
- **Search results**: Excluded compendiums no longer use up the sidebar's limited number of search results, so you now get the full set of results from the packs you care about. Results from excluded packs also no longer flash up briefly before disappearing.
- **Searching inside an excluded compendium**: Full-text search inside an excluded compendium's own window works again.
- **Saving settings**: Exclusions for compendiums from a currently disabled module are no longer lost when you save the settings form.
- **Live updates**: Changing exclusions now updates an active sidebar search immediately.
- **Dark mode**: Text and borders in the settings form are now readable in both light and dark themes.

### Changed
- **Bulk actions**: "Exclude All" and "Include All" now only affect the packs currently shown by the filter.
- **Settings form**: Module groups are sorted alphabetically, document types are shown in your language, and the filter also matches folder and source names.

## [14.0.1] - 2026-07-25
### Fixed
- **Release Workflow**: Added `templates` directory to `Create Module Archive` step in `.github/workflows/release.yml` so that `settings.hbs` template is included in released module zips.
- **Release Workflow**: Updated workflow `jq` transformation to set both `.version` and `.download` in `module.json`.
- **Manifest Relationships**: Fixed invalid `optional` key in `relationships` schema to `recommends` for libWrapper dependency.

## [14.0.0] - 2026-07-07
### Added
- Initial release.
- **Compendium Search Exclusions**: Allows GMs to configure which compendium packs are excluded from the native V14 sidebar content search. Excluded packs remain visible in the sidebar but their contents are hidden from search results.
- **ApplicationV2 Settings Form**: Dedicated configuration form listing all available packs, grouped by source (System, World, Modules), with checkboxes, a local filter input, and Exclude All / Include All bulk actions.
- **libWrapper soft dependency**: Uses libWrapper for method patching when available, falls back to direct prototype override otherwise.
