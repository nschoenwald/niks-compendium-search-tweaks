import { CHANGED_HOOK } from "./constants.js";
import { canEditWorld, getPersonalExclusions, getWorldConfig, setPacksExcluded } from "./exclusions.js";

// Not the crossed-out eye: core uses it for packs that players can't see
const WORLD_ICON = "fa-filter-circle-xmark";
const PERSONAL_ICON = "fa-user-slash";

/**
 * Register the compendium sidebar additions:
 * - context menu entries to exclude/include a pack
 * - badges on excluded pack entries
 */
export function registerSidebarUI() {
    Hooks.on("getCompendiumContextOptions", (app, menuItems) => {
        menuItems.push(..._getContextOptions());
    });

    Hooks.on("renderCompendiumDirectory", (app, element) => {
        _addExclusionBadges(element);
    });

    // Update an active search and the badges
    Hooks.on(CHANGED_HOOK, () => {
        if (ui.compendium?.rendered) ui.compendium.render();
    });
}

/**
 * Context menu entries for pack entries. Users who may change world settings
 * edit the world exclusions, everyone else their personal exclusions (packs
 * excluded by the GM can't be included again by players).
 * @returns {ContextMenuEntry[]}
 */
function _getContextOptions() {
    const isWorldExcluded = li => getWorldConfig().excluded.has(li.dataset.pack);
    const isPersonalExcluded = li => getPersonalExclusions().has(li.dataset.pack);
    const toggle = (exclude, personal) => (event, li) => setPacksExcluded([li.dataset.pack], exclude, { personal });
    return [{
        label: "NCST.Context.Exclude",
        icon: `fa-solid ${WORLD_ICON}`,
        visible: li => canEditWorld() && !isWorldExcluded(li),
        onClick: toggle(true, false)
    }, {
        label: "NCST.Context.Include",
        icon: "fa-solid fa-filter",
        visible: li => canEditWorld() && isWorldExcluded(li),
        onClick: toggle(false, false)
    }, {
        label: "NCST.Context.ExcludePersonal",
        icon: `fa-solid ${PERSONAL_ICON}`,
        visible: li => !canEditWorld() && !isWorldExcluded(li) && !isPersonalExcluded(li),
        onClick: toggle(true, true)
    }, {
        label: "NCST.Context.IncludePersonal",
        icon: "fa-solid fa-user-check",
        visible: li => !canEditWorld() && !isWorldExcluded(li) && isPersonalExcluded(li),
        onClick: toggle(false, true)
    }];
}

/**
 * Add a status icon to every excluded pack entry in the sidebar.
 * @param {HTMLElement} element  The CompendiumDirectory element.
 */
function _addExclusionBadges(element) {
    const world = getWorldConfig().excluded;
    const personal = getPersonalExclusions();

    for (const li of element.querySelectorAll(".directory-item[data-pack]")) {
        li.querySelector(".ncst-excluded-badge")?.remove();
        const packId = li.dataset.pack;
        const isWorld = world.has(packId);
        if (!isWorld && !personal.has(packId)) continue;

        const label = game.i18n.localize(isWorld ? "NCST.Badge.World" : "NCST.Badge.Personal");
        const badge = document.createElement("i");
        badge.className = `ncst-excluded-badge fa-solid ${isWorld ? WORLD_ICON : PERSONAL_ICON}`;
        badge.dataset.tooltip = label;
        badge.setAttribute("aria-label", label);
        li.querySelector(".status-icons")?.append(badge);
    }
}
