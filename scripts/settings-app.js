import { CHANGED_HOOK, MODULE_ID } from "./constants.js";
import {
    getPackageKey, getPersonalExclusions, getWorldConfig, isSaving, isUninstalled, removeUninstalled, setAutoExclude,
    setPacksExcluded
} from "./exclusions.js";

const { ApplicationV2, DialogV2, HandlebarsApplicationMixin } = foundry.applications.api;

const CHECKBOX_SELECTOR = 'input[type="checkbox"][data-pack-id]';

/**
 * ApplicationV2-based window for configuring which compendium packs are
 * excluded from the sidebar content search. Every change is saved immediately,
 * and changes made elsewhere show up while the window is open.
 *
 * Lists all available packs grouped by source (System, World, Modules) with
 * checkboxes. Checked = excluded from search results.
 *
 * This class edits the world exclusions (GM only). PersonalSearchSettings
 * edits the current user's personal exclusions.
 */
export class CompendiumSearchSettings extends HandlebarsApplicationMixin(ApplicationV2) {

    /**
     * Whether this form edits personal exclusions.
     * @type {boolean}
     */
    static PERSONAL = false;

    static DEFAULT_OPTIONS = {
        id: "ncst-compendium-search-settings",
        window: {
            title: "NCST.Settings.Title",
            icon: "fas fa-filter",
            resizable: true
        },
        position: {
            width: 560,
            height: 640
        },
        actions: {
            excludeAll: CompendiumSearchSettings._onExcludeAll,
            includeAll: CompendiumSearchSettings._onIncludeAll,
            removeStale: CompendiumSearchSettings._onRemoveStale
        }
    };

    static PARTS = {
        form: {
            template: `modules/${MODULE_ID}/templates/settings.hbs`
        }
    };

    /**
     * ID of the listener for changed exclusions.
     * @type {number|null}
     */
    _changedHookId = null;

    /* ------------------------------------------------------------------
       Data Preparation
       ------------------------------------------------------------------ */

    /** @override */
    async _prepareContext(options) {
        const { PERSONAL } = this.constructor;
        const groupMap = new Map();

        for (const pack of game.packs) {
            if (PERSONAL && !pack.visible) continue;
            const { packageType, packageName, type } = pack.metadata;
            const key = getPackageKey(pack);

            if (!groupMap.has(key)) {
                const label = this._formatGroupLabel(packageType, packageName);
                groupMap.set(key, {
                    key,
                    label,
                    icon: this._groupIcon(packageType),
                    sortOrder: packageType === "system" ? 0 : packageType === "world" ? 1 : 2,
                    packs: []
                });
            }

            const group = groupMap.get(key);
            const folderPath = this._getFolderPath(pack);
            const title = game.i18n.localize(pack.title);
            group.packs.push({
                id: pack.collection,
                label: title,
                type: this._localizeType(type),
                folderPath,
                search: [title, folderPath, group.label].filterJoin(" ").toLowerCase()
            });
        }

        // Sort groups: system → world → modules (alphabetically by title)
        const groups = Array.from(groupMap.values())
            .sort((a, b) => (a.sortOrder - b.sortOrder) || a.label.localeCompare(b.label));

        // Alphabetical sort within each group
        for (const group of groups) {
            group.packs.sort((a, b) => a.label.localeCompare(b.label));
        }

        return {
            groups,
            personal: PERSONAL,
            description: PERSONAL ? "NCST.Settings.PersonalDescription" : "NCST.Settings.Description"
        };
    }

    /**
     * Build a human-readable label for a pack group.
     * @param {string} packageType  "system" | "module" | "world"
     * @param {string} packageName  The package id (e.g. "dnd5e", "my-module")
     * @returns {string}
     */
    _formatGroupLabel(packageType, packageName) {
        if (packageType === "world") {
            return game.i18n.localize("NCST.Settings.Group.World");
        }
        if (packageType === "system") {
            const title = game.system?.title ?? packageName;
            return `${game.i18n.localize("NCST.Settings.Group.System")}: ${title}`;
        }
        // Module — look up human-readable title
        const mod = game.modules.get(packageName);
        const title = mod?.title ?? packageName;
        return `${game.i18n.localize("NCST.Settings.Group.Module")}: ${title}`;
    }

    /**
     * Return a Font Awesome icon class for the group type.
     * @param {string} packageType
     * @returns {string}
     */
    _groupIcon(packageType) {
        switch (packageType) {
            case "system": return "fas fa-dice-d20";
            case "world":  return "fas fa-globe";
            default:       return "fas fa-cube";
        }
    }

    /**
     * Localized name of a pack's document type, e.g. "Actor" → "Actor" in the
     * current language.
     * @param {string} type
     * @returns {string}
     */
    _localizeType(type) {
        const label = CONFIG[type]?.documentClass?.metadata?.label;
        return label ? game.i18n.localize(label) : type;
    }

    /**
     * Build a breadcrumb string from a pack's folder hierarchy.
     * Walks up the folder chain and joins names with " / ".
     * @param {CompendiumCollection} pack
     * @returns {string|null}  e.g. "Rules / Spells" or null if not in a folder
     */
    _getFolderPath(pack) {
        const parts = [];
        let folder = pack.folder;
        while (folder) {
            parts.unshift(folder.name);
            folder = folder.folder;
        }
        return parts.length ? parts.join(" / ") : null;
    }

    /* ------------------------------------------------------------------
       Lifecycle
       ------------------------------------------------------------------ */

    /** @override */
    async _onFirstRender(context, options) {
        await super._onFirstRender(context, options);

        // The element persists across re-renders, so bind delegated listeners once
        this.element.addEventListener("change", this._onChangeCheckbox.bind(this));
        this._changedHookId = Hooks.on(CHANGED_HOOK, () => this._syncState());
    }

    /** @override */
    async _onRender(context, options) {
        await super._onRender(context, options);

        this.element.querySelector(".ncst-filter-input")
            ?.addEventListener("input", this._onFilterInput.bind(this));
        this._syncState();
    }

    /** @override */
    _onClose(options) {
        super._onClose(options);
        Hooks.off(CHANGED_HOOK, this._changedHookId);
    }

    /* ------------------------------------------------------------------
       Display state
       ------------------------------------------------------------------ */

    /**
     * Update every checkbox and the cleanup button from the stored exclusions.
     * While changes are being saved, the checkboxes are ahead of the stored
     * state. The hook fires again once saving is done.
     */
    _syncState() {
        if (!isSaving()) {
            const { PERSONAL } = this.constructor;
            const world = getWorldConfig();
            const own = PERSONAL ? getPersonalExclusions() : world.excluded;

            for (const cb of this.element.querySelectorAll(CHECKBOX_SELECTOR)) {
                const id = cb.dataset.packId;
                const locked = PERSONAL && world.excluded.has(id);
                cb.checked = locked || own.has(id);
                cb.disabled = locked;
                const label = cb.closest(".ncst-pack-label");
                label.classList.toggle("ncst-locked", locked);
                const note = label.querySelector(".ncst-locked-note");
                if (note) note.hidden = !locked;
            }
            for (const cb of this.element.querySelectorAll("input[data-auto-key]")) {
                cb.checked = world.autoExclude.has(cb.dataset.autoKey);
            }

            const count = Array.from(own).filter(isUninstalled).length;
            this.element.querySelector(".ncst-stale-btn").hidden = !count;
            this.element.querySelector(".ncst-stale-label").textContent =
                game.i18n.format("NCST.Settings.RemoveStale", { count });
        }
        this._refreshSummary();
    }

    /**
     * Update each group checkbox (checked / indeterminate) and the
     * "X of Y packs excluded" summary from the pack checkboxes.
     */
    _refreshSummary() {
        for (const group of this.element.querySelectorAll(".ncst-group")) {
            const boxes = Array.from(group.querySelectorAll(`.ncst-pack-entry:not([hidden]) ${CHECKBOX_SELECTOR}`));
            const checked = boxes.filter(cb => cb.checked).length;
            const groupBox = group.querySelector(".ncst-group-checkbox");
            groupBox.checked = boxes.length > 0 && checked === boxes.length;
            groupBox.indeterminate = checked > 0 && checked < boxes.length;
            groupBox.disabled = boxes.every(cb => cb.disabled);
        }

        const all = Array.from(this.element.querySelectorAll(CHECKBOX_SELECTOR));
        const excluded = all.filter(cb => cb.checked).length;
        this.element.querySelector(".ncst-count").textContent =
            game.i18n.format("NCST.Settings.Count", { excluded, total: all.length });
    }

    /**
     * Client-side filter: hides pack entries whose name, folder path or group
     * label does not match the typed query. Also hides groups that end up
     * with zero visible entries.
     * @param {Event} event
     */
    _onFilterInput(event) {
        const query = event.target.value.toLowerCase().trim();

        for (const entry of this.element.querySelectorAll(".ncst-pack-entry")) {
            entry.hidden = !!query && !entry.dataset.search.includes(query);
        }

        // Hide groups with no visible entries
        for (const group of this.element.querySelectorAll(".ncst-group")) {
            group.hidden = !group.querySelector(".ncst-pack-entry:not([hidden])");
        }
        this._refreshSummary();
    }

    /* ------------------------------------------------------------------
       Changes
       ------------------------------------------------------------------ */

    /**
     * Save a changed pack, group or auto-exclude checkbox.
     * @param {Event} event
     */
    _onChangeCheckbox({ target }) {
        if (target.matches(CHECKBOX_SELECTOR)) this._setExcluded([target], target.checked);
        else if (target.matches(".ncst-group-checkbox")) {
            this._setExcluded(this._getChangeable(target.checked, target.closest(".ncst-group")), target.checked);
        }
        else if (target.matches("input[data-auto-key]")) setAutoExclude(target.dataset.autoKey, target.checked);
    }

    /**
     * The editable pack checkboxes that are not hidden by the local filter and
     * don't have the given state yet.
     * @param {boolean} exclude
     * @param {HTMLElement} [root]  Limit to this element (defaults to the whole window).
     * @returns {HTMLInputElement[]}
     */
    _getChangeable(exclude, root = this.element) {
        const selector = `.ncst-pack-entry:not([hidden]) ${CHECKBOX_SELECTOR}:not(:disabled)`;
        return Array.from(root.querySelectorAll(selector)).filter(cb => cb.checked !== exclude);
    }

    /**
     * Set pack checkboxes and save the result.
     * @param {HTMLInputElement[]} checkboxes
     * @param {boolean} exclude
     */
    _setExcluded(checkboxes, exclude) {
        for (const cb of checkboxes) cb.checked = exclude;
        this._refreshSummary();
        if (!checkboxes.length) return;
        setPacksExcluded(checkboxes.map(cb => cb.dataset.packId), exclude, { personal: this.constructor.PERSONAL });
    }

    /**
     * Exclude or include all packs shown by the filter, after asking.
     * @param {boolean} exclude
     */
    async _setAllExcluded(exclude) {
        const checkboxes = this._getChangeable(exclude);
        if (!checkboxes.length) return;
        const key = exclude ? "ExcludeAll" : "IncludeAll";
        const confirmed = await DialogV2.confirm({
            window: { title: `NCST.Settings.${key}` },
            content: `<p>${game.i18n.format(`NCST.Settings.${key}Confirm`, { count: checkboxes.length })}</p>`
        });
        if (confirmed && this.rendered) this._setExcluded(checkboxes.filter(cb => !cb.disabled), exclude);
    }

    static _onExcludeAll() {
        return this._setAllExcluded(true);
    }

    static _onIncludeAll() {
        return this._setAllExcluded(false);
    }

    static _onRemoveStale() {
        return removeUninstalled({ personal: this.constructor.PERSONAL });
    }
}

/**
 * Settings form for the current user's personal exclusions. Packs excluded by
 * the GM are shown checked and locked; only packs the user can see are listed.
 */
export class PersonalSearchSettings extends CompendiumSearchSettings {

    static PERSONAL = true;

    static DEFAULT_OPTIONS = {
        id: "ncst-personal-search-settings",
        window: {
            title: "NCST.Settings.PersonalTitle",
            icon: "fas fa-user-gear"
        }
    };
}
