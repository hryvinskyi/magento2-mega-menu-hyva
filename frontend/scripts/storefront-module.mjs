/**
 * Copyright (c) 2026. Volodymyr Hryvinskyi. All rights reserved.
 * Author: Volodymyr Hryvinskyi <volodymyr@hryvinskyi.com>
 * GitHub: https://github.com/hryvinskyi
 */
// @ts-check

/*
 * Finds the storefront module, whose style tool this workspace's build runs and whose built core its tests run.
 *
 * A shop keeps the two modules side by side, either checked out in app/code/Hryvinskyi/ under their module names or
 * installed by Composer in vendor/hryvinskyi/ under their package names, or one in each. So every directory above
 * this workspace is asked, nearest first, for the storefront module beside it under either name, then for the
 * storefront module of a shop rooted there. No path of one machine is written down.
 */
import { existsSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';

/** What marks the storefront module: its style tool. */
const STYLE_TOOL = 'frontend/storefront/tools/build-styles.mjs';

/** Where the storefront module may sit, relative to a directory above this workspace. */
const PLACES = Object.freeze([
    'MegaMenuFrontend',
    'magento2-mega-menu-frontend',
    'app/code/Hryvinskyi/MegaMenuFrontend',
    'vendor/hryvinskyi/magento2-mega-menu-frontend',
]);

/**
 * The storefront module's directory.
 *
 * @param {string} workspace this workspace's directory
 * @returns {string}
 * @throws {Error} when no directory above the workspace holds the storefront module
 */
export function findStorefrontModule(workspace) {
    for (let directory = resolve(workspace); ; directory = dirname(directory)) {
        const found = PLACES.map((place) => join(directory, place))
            .find((candidate) => existsSync(join(candidate, STYLE_TOOL)));
        if (found !== undefined) {
            return found;
        }
        if (dirname(directory) === directory) {
            break;
        }
    }
    throw new Error(`The storefront module is not above ${workspace}: no directory above it holds `
        + `${PLACES.join(', ')} with ${STYLE_TOOL}.`);
}

/**
 * The storefront module's style tool.
 *
 * @param {string} workspace this workspace's directory
 * @returns {string}
 */
export function findStyleTool(workspace) {
    return join(findStorefrontModule(workspace), STYLE_TOOL);
}
