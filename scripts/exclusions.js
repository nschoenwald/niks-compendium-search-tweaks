import { CHANGED_HOOK, MODULE_ID, log } from "./constants.js";

/**
 * Reading and writing of exclusions. Everything that changes them goes through
 * a queue of small changes that are applied to the latest stored state, so
 * nothing overwrites a change made elsewhere in the meantime.
 */

/** Setting with everything the GM configures for the world. */
export const WORLD_SETTING = "worldConfig";

/** Setting with the current user's personal exclusions. */
export const PERSONAL_SETTING = "personalExcludedPacks";

/** Current version of the data in WORLD_SETTING. 0 = not migrated yet. */
const DATA_VERSION = 1;

/**
 * @typedef WorldConfig
 * @property {Set<string>} excluded     Collection IDs of packs excluded for everyone.
 * @property {Set<string>} autoExclude  Package keys ("<packageType>:<packageName>") whose new packs are excluded.
 * @property {Set<string>} known        Every collection ID seen so far, used to detect new packs.
 */

/* ------------------------------------------------------------------
   Reading
   ------------------------------------------------------------------ */

/**
 * A copy of the world configuration. Until the first save by a GM on 14.4.0 or
 * later, it comes from the three separate settings used before.
 * @returns {WorldConfig}
 */
export function getWorldConfig() {
    const stored = game.settings.get(MODULE_ID, WORLD_SETTING);
    const legacy = key => game.settings.get(MODULE_ID, key) ?? [];
    const source = stored.version > 0 ? stored : {
        excluded: legacy("excludedPacks"),
        autoExclude: legacy("autoExcludePackages"),
        known: legacy("knownPacks")
    };
    return {
        excluded: new Set(source.excluded),
        autoExclude: new Set(source.autoExclude),
        known: new Set(source.known)
    };
}

/**
 * A copy of the current user's personal exclusions.
 * @returns {Set<string>}
 */
export function getPersonalExclusions() {
    return new Set(game.settings.get(MODULE_ID, PERSONAL_SETTING) ?? []);
}

/**
 * All packs excluded for the current user: world exclusions plus personal ones.
 * @returns {Set<string>}
 */
export function getExcludedPacks() {
    return getWorldConfig().excluded.union(getPersonalExclusions());
}

/**
 * Whether the current user may change the world exclusions.
 * @returns {boolean}
 */
export function canEditWorld() {
    return _canEditWorld(game.user);
}

function _canEditWorld(user) {
    return user.isGM && user.can("SETTINGS_MODIFY");
}

/**
 * The key identifying the package a pack belongs to.
 * @param {CompendiumCollection} pack
 * @returns {string}  e.g. "module:my-module"
 */
export function getPackageKey(pack) {
    const { packageType, packageName } = pack.metadata;
    return `${packageType}:${packageName}`;
}

/**
 * Whether a pack is gone for good, as opposed to belonging to a module that is
 * installed but currently disabled.
 * @param {string} packId
 * @returns {boolean}
 */
export function isUninstalled(packId) {
    if (game.packs.has(packId)) return false;
    const module = game.modules.get(packId.slice(0, packId.indexOf(".")));
    return !module || module.active;
}

/* ------------------------------------------------------------------
   Writing
   ------------------------------------------------------------------ */

/** @type {{key: string, change: (state: WorldConfig|Set<string>) => void}[]} */
const _pending = [];

/** @type {Promise<boolean>|null} */
let _saving = null;

/**
 * Whether changes made on this client are still being saved.
 * @returns {boolean}
 */
export function isSaving() {
    return _saving !== null;
}

/**
 * Tell this client's UI that exclusions changed. While own changes are being
 * saved, this waits until all of them are done.
 */
export function notifyChanged() {
    if (!isSaving()) Hooks.callAll(CHANGED_HOOK);
}

/**
 * Queue a change. Changes queued while a save is running are saved together.
 * @param {string} key       WORLD_SETTING or PERSONAL_SETTING
 * @param {Function} change  Receives the latest state and modifies it in place.
 * @returns {Promise<boolean>}  Whether everything in the queue was saved.
 */
function _update(key, change) {
    _pending.push({ key, change });
    return _saving ??= _save();
}

async function _save() {
    let success = true;
    await null; // Let _update store the promise, and collect changes made in the same tick
    while (_pending.length) {
        const key = _pending[0].key;
        const changes = [];
        for (let i = 0; i < _pending.length;) {
            if (_pending[i].key === key) changes.push(..._pending.splice(i, 1));
            else i++;
        }
        try {
            const isWorld = key === WORLD_SETTING;
            const state = isWorld ? getWorldConfig() : getPersonalExclusions();
            for (const { change } of changes) change(state);
            await game.settings.set(MODULE_ID, key, isWorld ? {
                version: DATA_VERSION,
                excluded: Array.from(state.excluded),
                autoExclude: Array.from(state.autoExclude),
                known: Array.from(state.known)
            } : Array.from(state));
        } catch (err) {
            console.error("Nik's Compendium Search Tweaks | Saving exclusions failed.", err);
            // Foundry already shows a notification for errors from the server
            if (!(err instanceof foundry.helpers.SocketError)) ui.notifications.error(err.message, { console: false });
            success = false;
        }
    }
    _saving = null;
    notifyChanged();
    return success;
}

/**
 * Exclude packs or include them again.
 * @param {Iterable<string>} packIds
 * @param {boolean} exclude
 * @param {object} options
 * @param {boolean} options.personal  Change the user's personal exclusions instead of the world's.
 * @returns {Promise<boolean>}
 */
export function setPacksExcluded(packIds, exclude, { personal }) {
    const ids = Array.from(packIds);
    const apply = set => {
        for (const id of ids) {
            if (exclude) set.add(id);
            else set.delete(id);
        }
    };
    if (personal) return _update(PERSONAL_SETTING, apply);
    return _update(WORLD_SETTING, config => {
        apply(config.excluded);
        // The GM decided about these packs, so they no longer count as new
        for (const id of ids) config.known.add(id);
    });
}

/**
 * Turn automatic exclusion of new packs on or off for a package.
 * @param {string} packageKey
 * @param {boolean} enabled
 * @returns {Promise<boolean>}
 */
export function setAutoExclude(packageKey, enabled) {
    return _update(WORLD_SETTING, config => {
        if (!enabled) {
            config.autoExclude.delete(packageKey);
            return;
        }
        config.autoExclude.add(packageKey);
        // Packs that already exist are not new
        for (const pack of game.packs) {
            if (getPackageKey(pack) === packageKey) config.known.add(pack.collection);
        }
    });
}

/**
 * Remove exclusions for packs that are no longer installed.
 * @param {object} options
 * @param {boolean} options.personal
 * @returns {Promise<boolean>}
 */
export function removeUninstalled({ personal }) {
    const clean = set => {
        for (const id of set) if (isUninstalled(id)) set.delete(id);
    };
    if (personal) return _update(PERSONAL_SETTING, clean);
    return _update(WORLD_SETTING, config => clean(config.excluded));
}

/**
 * On world load: move data from the settings used before 14.4.0, exclude packs
 * that appeared since the last check and belong to a package with
 * auto-exclusion enabled, and record all current packs as known.
 * Only one client does this, so multiple connected GMs don't race.
 */
export async function processNewPacks() {
    if (!game.users.getDesignatedUser(u => u.active && _canEditWorld(u))?.isSelf) return;

    const migrate = game.settings.get(MODULE_ID, WORLD_SETTING).version === 0;
    const { known } = getWorldConfig();
    if (!migrate && game.packs.every(p => known.has(p.collection))) return;

    const added = [];
    const saved = await _update(WORLD_SETTING, config => {
        for (const pack of game.packs) {
            const id = pack.collection;
            // Known packs from disabled packages are kept, so re-enabling them doesn't count as new
            if (config.known.has(id)) continue;
            config.known.add(id);
            if (!config.autoExclude.has(getPackageKey(pack)) || config.excluded.has(id)) continue;
            config.excluded.add(id);
            added.push(id);
        }
    });
    if (!saved || !added.length) return;
    ui.notifications.info(game.i18n.format("NCST.AutoExcluded", { count: added.length }));
    log(`Auto-excluded ${added.length} new pack(s).`, added);
}
