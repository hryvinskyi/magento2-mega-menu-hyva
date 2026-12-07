/**
 * Copyright (c) 2026. Volodymyr Hryvinskyi. All rights reserved.
 * Author: Volodymyr Hryvinskyi <volodymyr@hryvinskyi.com>
 * GitHub: https://github.com/hryvinskyi
 */

/**
 * The files a page of this family loads, as it loads them: the storefront module's built core as a plain script,
 * then this module's built adapter, then Alpine starts. The menu Alpine makes the component `megaMenu` is started by
 * the real core, which marks it ready, and is stopped when Alpine lets it go. The adapter run is the committed one,
 * which verify-build holds equal to what the sources build.
 */
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { afterEach, it } from 'node:test';
import { fileURLToPath } from 'node:url';
import { runInThisContext } from 'node:vm';
import { findStorefrontModule } from '../scripts/storefront-module.mjs';
import { FakeAlpine, leavePage, menuPage } from './alpine-fake.ts';

afterEach(leavePage);

const WORKSPACE = fileURLToPath(new URL('..', import.meta.url));
const ADAPTER = join(WORKSPACE, '../view/frontend/web/js/alpine.js');
const CORE = join(findStorefrontModule(WORKSPACE), 'view/frontend/web/js/core.js');

it('has the core started on the menu by Alpine, and stopped when Alpine lets the menu go', async () => {
    const nav = menuPage();
    runInThisContext(await readFile(CORE, 'utf8'));
    runInThisContext(await readFile(ADAPTER, 'utf8'));
    const alpine = new FakeAlpine();

    alpine.start();
    assert.equal(nav.hasAttribute('data-mm-ready'), true);

    alpine.destroy(nav);
    assert.equal(nav.hasAttribute('data-mm-ready'), false);
});
