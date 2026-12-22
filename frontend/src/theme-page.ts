/**
 * Copyright (c) 2026. Volodymyr Hryvinskyi. All rights reserved.
 * Author: Volodymyr Hryvinskyi <volodymyr@hryvinskyi.com>
 * GitHub: https://github.com/hryvinskyi
 */

/**
 * What the menu's bottom bar takes from a page of these themes: the visitor's cart, which the theme loads for each
 * visitor apart from the page and hands out by an event, and the search of the theme's header.
 */

/** The event the theme dispatches on the window each time it has the visitor's private data. */
const PRIVATE_CONTENT = 'private-content-loaded';

/** The header's search field, and the button that unfolds it. */
const SEARCH_FIELD = 'search';
const SEARCH_BUTTON = 'menu-search-icon';

export type CartListener = (cart: unknown) => void;

export interface PageSearch {
    exists(): boolean;
    open(): void;
}

/** The cart in the private data an event carries; undefined when it carries none. */
function cartOf(event: Event): unknown {
    const detail: unknown = event instanceof CustomEvent ? event.detail : null;
    const data = typeof detail === 'object' && detail !== null && 'data' in detail ? detail.data : null;
    return typeof data === 'object' && data !== null && 'cart' in data ? data.cart : undefined;
}

/**
 * Follows the visitor's cart from now on, so that what the theme loaded before the menu started is not missed. The
 * function returned tells `told` the last cart, if there is one, and each later one, until what it returns is called.
 */
export function followCart(window: Window): (told: CartListener) => () => void {
    let last: unknown;
    const listeners = new Set<CartListener>();
    window.addEventListener(PRIVATE_CONTENT, (event) => {
        const cart = cartOf(event);
        if (cart !== undefined) {
            last = cart;
            listeners.forEach((told) => told(cart));
        }
    });

    return (told) => {
        listeners.add(told);
        if (last !== undefined) {
            told(last);
        }
        return () => listeners.delete(told);
    };
}

/** The search of the theme's header: its field when it is in sight, otherwise the button that unfolds the field. */
export function headerSearch(document: Document): PageSearch {
    const field = (): HTMLElement | null => document.getElementById(SEARCH_FIELD);
    const button = (): HTMLElement | null => document.getElementById(SEARCH_BUTTON);

    return {
        exists: () => button() !== null || field()?.checkVisibility() === true,
        open() {
            if (field()?.checkVisibility() === true) {
                field()?.focus();
                return;
            }
            button()?.click();
        },
    };
}
