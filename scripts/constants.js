export const MODULE_ID = "niks-compendium-search-tweaks";

/**
 * Hook called on this client after exclusions changed, or after a failed save so that UI can revert.
 */
export const CHANGED_HOOK = `${MODULE_ID}.exclusionsChanged`;

/**
 * Logging helper.
 */
export function log(message, ...args) {
    console.log(`Nik's Compendium Search Tweaks | ${message}`, ...args);
}
