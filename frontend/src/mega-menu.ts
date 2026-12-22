/**
 * Copyright (c) 2026. Volodymyr Hryvinskyi. All rights reserved.
 * Author: Volodymyr Hryvinskyi <volodymyr@hryvinskyi.com>
 * GitHub: https://github.com/hryvinskyi
 */

/**
 * The Alpine.js component `megaMenu`, which the menu's `nav` names in its `x-data`: when Alpine initialises it, it
 * starts the storefront module's core on that `nav`, which reads the menu's config and `data-mm-*` attributes itself;
 * when Alpine lets the `nav` go, it stops the core. One `nav` is started once for as long as its component lives.
 * The core is found in its namespace when the component is initialised; a page without it keeps the menu as the
 * server wrote it, opened by hover and focus through the styles. The menu's bottom bar is given the visitor's cart
 * and the search of the theme's header.
 *
 * The component is registered with `Alpine.data()` and named without parentheses, the form Alpine's build for a
 * strict content security policy accepts too. It is registered when Alpine announces that it starts (`alpine:init`),
 * or at once when Alpine is already on the page by the time this script runs.
 */

import { followCart, headerSearch } from './theme-page.ts';
import type { CartListener, PageSearch } from './theme-page.ts';

/** The component's name, as the `nav` carries it in `x-data`. */
export const COMPONENT = 'megaMenu';

/** The event Alpine dispatches on the document as it starts, before it initialises any component. */
const ALPINE_INIT = 'alpine:init';

/** What the adapter uses of Alpine. */
interface Alpine {
    data(name: string, factory: () => object): void;
}

/** What the core is started with on these themes. */
export interface MenuHooks {
    readonly managesReplacement: true;
    watchCart(told: CartListener): () => void;
    readonly search: PageSearch;
}

/** What the adapter uses of the core. */
interface MenuCore {
    start(nav: HTMLElement, hooks: MenuHooks): { stop(): void; setDrawer(open: boolean): void };
}

/** What Alpine gives a component's methods as `this`: the element it made the component of, among others. */
interface ComponentScope {
    readonly $el: unknown;
}

const isAlpine = (value: unknown): value is Alpine => typeof value === 'object'
    && value !== null
    && 'data' in value
    && typeof value.data === 'function';

const isCore = (value: unknown): value is MenuCore => typeof value === 'object'
    && value !== null
    && 'start' in value
    && typeof value.start === 'function';

/**
 * Registers the component with the page's Alpine, now if Alpine is there, otherwise when Alpine starts.
 */
export function registerMegaMenu(window: Window): void {
    const running = new WeakMap<HTMLElement, { stop(): void }>();
    const hooks: MenuHooks = {
        managesReplacement: true,
        watchCart: followCart(window),
        search: headerSearch(window.document),
    };
    // Alpine observes the new element asynchronously. Bind it before the preview restores the open panel.
    window.document.addEventListener('mm:replace', (event) => {
        const detail: unknown = event instanceof CustomEvent ? event.detail : null;
        const core = window.hryvinskyiMegaMenu;
        if (!isCore(core) || !detail || typeof detail !== 'object'
            || !('previous' in detail) || !(detail.previous instanceof HTMLElement)
            || !('nav' in detail) || !(detail.nav instanceof HTMLElement)) {
            return;
        }
        const { previous, nav } = detail;
        const old = running.get(previous);
        if (!old || running.has(nav) || nav.getAttribute('x-data') !== COMPONENT) {
            return;
        }
        const open = previous.hasAttribute('data-mm-drawer');
        old.stop();
        running.delete(previous);
        const menu = core.start(nav, hooks);
        running.set(nav, menu);
        if (open) {
            menu.setDrawer(true);
        }
    });
    const register = (alpine: unknown): void => {
        if (isAlpine(alpine)) {
            alpine.data(COMPONENT, () => megaMenu(window, hooks, running));
        }
    };
    if (window.Alpine !== undefined) {
        register(window.Alpine);
        return;
    }
    window.document.addEventListener(ALPINE_INIT, () => register(window.Alpine), { once: true });
}

/** One instance of the component, as Alpine asks the registered function for it. */
function megaMenu(window: Window, hooks: MenuHooks, running: WeakMap<HTMLElement, { stop(): void }>): object {
    return {
        init(this: ComponentScope): void {
            const nav = this.$el;
            const core = window.hryvinskyiMegaMenu;
            if (!(nav instanceof HTMLElement) || running.has(nav) || !isCore(core)) {
                return;
            }
            running.set(nav, core.start(nav, hooks));
        },
        destroy(this: ComponentScope): void {
            const nav = this.$el;
            if (!(nav instanceof HTMLElement)) {
                return;
            }
            running.get(nav)?.stop();
            running.delete(nav);
        },
    };
}
