/**
 * Copyright (c) 2026. Volodymyr Hryvinskyi. All rights reserved.
 * Author: Volodymyr Hryvinskyi <volodymyr@hryvinskyi.com>
 * GitHub: https://github.com/hryvinskyi
 */

/**
 * The build of this workspace runs the storefront module's style tool and its tests run the storefront module's
 * core, so it finds that module wherever the shop keeps the two modules: side by side in a checkout's
 * `app/code/Hryvinskyi/`, side by side as installed packages in `vendor/hryvinskyi/`, or one in each. Where it finds
 * none it says where it looked.
 */
import assert from 'node:assert/strict';
import { mkdir, mkdtemp, realpath, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { after, it } from 'node:test';
import { findStorefrontModule } from '../scripts/storefront-module.mjs';

const roots: string[] = [];

after(async () => {
    await Promise.all(roots.map((root) => rm(root, { recursive: true, force: true })));
});

/** A shop root holding this module and the storefront module at the given places, relative to the root. */
async function shop(bridge: string, storefront: string | null): Promise<{ root: string; workspace: string }> {
    const root = await realpath(await mkdtemp(join(tmpdir(), 'mega-menu-hyva-shop-')));
    roots.push(root);
    const workspace = join(root, bridge, 'frontend');
    await mkdir(workspace, { recursive: true });
    if (storefront !== null) {
        const tools = join(root, storefront, 'frontend/storefront/tools');
        await mkdir(tools, { recursive: true });
        await writeFile(join(tools, 'build-styles.mjs'), '');
    }
    return { root, workspace };
}

const places = [
    { name: 'a checkout', bridge: 'app/code/Hryvinskyi/MegaMenuHyva', storefront: 'app/code/Hryvinskyi/MegaMenuFrontend' },
    { name: 'installed packages', bridge: 'vendor/hryvinskyi/magento2-mega-menu-hyva', storefront: 'vendor/hryvinskyi/magento2-mega-menu-frontend' },
    { name: 'this module checked out, the storefront installed', bridge: 'app/code/Hryvinskyi/MegaMenuHyva', storefront: 'vendor/hryvinskyi/magento2-mega-menu-frontend' },
    { name: 'this module installed, the storefront checked out', bridge: 'vendor/hryvinskyi/magento2-mega-menu-hyva', storefront: 'app/code/Hryvinskyi/MegaMenuFrontend' },
];

for (const place of places) {
    it(`finds the storefront module in ${place.name}`, async () => {
        const { root, workspace } = await shop(place.bridge, place.storefront);

        assert.equal(findStorefrontModule(workspace), join(root, place.storefront));
    });
}

it('says where it looked when the storefront module is nowhere', async () => {
    const { workspace } = await shop('app/code/Hryvinskyi/MegaMenuHyva', null);

    assert.throws(() => findStorefrontModule(workspace), /MegaMenuFrontend.*magento2-mega-menu-frontend/s);
});
