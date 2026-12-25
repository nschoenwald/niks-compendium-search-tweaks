import { MODULE_ID } from "./constants.js";
import { PERSONAL_SETTING, WORLD_SETTING, notifyChanged } from "./exclusions.js";
import { CompendiumSearchSettings, PersonalSearchSettings } from "./settings-app.js";

/**
 * Register all module settings and settings menus.
 */
export function registerSettings() {
    const { ArrayField, NumberField, SchemaField, StringField } = foundry.data.fields;
    const idList = () => new ArrayField(new StringField({ required: true, blank: false }));

    // Everything the GM configures in the exclusions form, see WorldConfig in exclusions.js
    game.settings.register(MODULE_ID, WORLD_SETTING, {
        scope: "world",
        config: false,
        type: new SchemaField({
            version: new NumberField({ required: true, nullable: false, integer: true, min: 0, initial: 0 }),
            excluded: idList(),
            autoExclude: idList(),
            known: idList()
        }),
        onChange: notifyChanged
    });

    // Additional exclusions chosen by each user for themselves
    game.settings.register(MODULE_ID, PERSONAL_SETTING, {
        scope: "user",
        config: false,
        type: idList(),
        onChange: notifyChanged
    });

    // Used before 14.4.0. Only read, until their data has been moved to WORLD_SETTING.
    for (const key of ["excludedPacks", "autoExcludePackages", "knownPacks"]) {
        game.settings.register(MODULE_ID, key, {
            scope: "world",
            config: false,
            type: Array,
            default: []
        });
    }

    game.settings.register(MODULE_ID, "hideExcludedPackEntries", {
        name: "NCST.Settings.HidePackEntries.Name",
        hint: "NCST.Settings.HidePackEntries.Hint",
        scope: "world",
        config: true,
        type: Boolean,
        default: true,
        onChange: notifyChanged
    });

    game.settings.register(MODULE_ID, "excludeFromAllLookups", {
        name: "NCST.Settings.AllLookups.Name",
        hint: "NCST.Settings.AllLookups.Hint",
        scope: "world",
        config: true,
        type: Boolean,
        default: false
    });

    game.settings.registerMenu(MODULE_ID, "configureExclusions", {
        name: "NCST.Settings.Configure.Name",
        label: "NCST.Settings.Configure.Label",
        hint: "NCST.Settings.Configure.Hint",
        icon: "fas fa-filter",
        type: CompendiumSearchSettings,
        restricted: true
    });

    game.settings.registerMenu(MODULE_ID, "configurePersonalExclusions", {
        name: "NCST.Settings.Personal.Name",
        label: "NCST.Settings.Configure.Label",
        hint: "NCST.Settings.Personal.Hint",
        icon: "fas fa-user-gear",
        type: PersonalSearchSettings,
        restricted: false
    });
}
