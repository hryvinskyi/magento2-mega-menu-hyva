/**
 * Copyright (c) 2026. Volodymyr Hryvinskyi. All rights reserved.
 * Author: Volodymyr Hryvinskyi <volodymyr@hryvinskyi.com>
 * GitHub: https://github.com/hryvinskyi
 */
// @ts-check

/*
 * What the build produces from this workspace, in the module's view/frontend/web/:
 * - each script output: one self-contained classic script, built from its entry;
 * - each set of style sheets: the menu's styles for one theme family's table of breakpoints, written by the
 *   storefront module's style tool with the rules that family adds.
 * verify-build covers everything listed.
 */
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

/** This workspace's directory. */
export const WORKSPACE = resolve(dirname(fileURLToPath(import.meta.url)), '..');

/** Where the outputs are committed. */
export const OUT_DIR = resolve(WORKSPACE, '../view/frontend/web');

/** Each script output, relative to OUT_DIR, and its entry, relative to the workspace. */
export const OUTPUTS = Object.freeze([
    Object.freeze({ file: 'js/alpine.js', entry: 'src/alpine.ts' }),
]);

/**
 * Each set of style sheets: its directory, relative to OUT_DIR; the table of breakpoints of the family it serves
 * (the widths the family's registration in etc/di.xml gives: Tailwind's defaults); the critical and the full rules the
 * family adds, relative to the workspace. The menu brings its own button and drawer on these themes, so the family adds
 * no critical rule.
 */
export const STYLES = Object.freeze([
    Object.freeze({
        dir: 'css/hyva',
        breakpoints: 'sm=640,md=768,lg=1024,xl=1280,2xl=1536',
        addCritical: Object.freeze(/** @type {string[]} */ ([])),
        addFull: Object.freeze(['styles/theme-header.css']),
    }),
]);
