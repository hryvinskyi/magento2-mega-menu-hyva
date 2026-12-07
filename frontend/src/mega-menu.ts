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
 * server wrote it, opened by hover and focus through the styles.
 *
 * The component is registered with `Alpine.data()` and named without parentheses, the form Alpine's build for a
 * strict content security policy accepts too. It is registered when Alpine announces that it starts (`alpine:init`),
 * or at once when Alpine is already on the page by the time this script runs.
 */

/** The component's name, as the `nav` carries it in `x-data`. */
export const COMPONENT = 'megaMenu';

/** The event Alpine dispatches on the document as it starts, before it initialises any component. */
const ALPINE_INIT = 'alpine:init';

/** What the adapter uses of Alpine. */
interface Alpine {
    data(name: string, factory: () => object): void;
}

/** What the adapter uses of the core. */
interface MenuCore {
    start(nav: HTMLElement): { stop(): void };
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
    const register = (alpine: unknown): void => {
        if (isAlpine(alpine)) {
            alpine.data(COMPONENT, () => megaMenu(window, running));
        }
    };
    if (window.Alpine !== undefined) {
        register(window.Alpine);
        return;
    }
    window.document.addEventListener(ALPINE_INIT, () => register(window.Alpine), { once: true });
}

/** One instance of the component, as Alpine asks the registered function for it. */
function megaMenu(window: Window, running: WeakMap<HTMLElement, { stop(): void }>): object {
    return {
        init(this: ComponentScope): void {
            const nav = this.$el;
            const core = window.hryvinskyiMegaMenu;
            if (!(nav instanceof HTMLElement) || running.has(nav) || !isCore(core)) {
                return;
            }
            running.set(nav, core.start(nav));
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
