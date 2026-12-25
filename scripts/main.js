import { registerSearchOverride } from "./compendium-search-override.js";
import { processNewPacks } from "./exclusions.js";
import { registerSettings } from "./settings.js";
import { registerSidebarUI } from "./sidebar.js";

Hooks.once("init", () => {
    registerSettings();

    // Wrap CompendiumDirectory search and DocumentIndex lookups
    registerSearchOverride();

    // Context menu toggle and exclusion badges in the compendium sidebar
    registerSidebarUI();
});

Hooks.once("ready", () => {
    processNewPacks();
});
