/**
 * Copyright (c) 2026. Volodymyr Hryvinskyi. All rights reserved.
 * Author: Volodymyr Hryvinskyi <volodymyr@hryvinskyi.com>
 * GitHub: https://github.com/hryvinskyi
 */

/**
 * The Alpine component `megaMenu` on a page where Alpine starts: it starts the menu's core, found in the core's
 * namespace, on the element Alpine made a component of, once for as long as the component lives, and stops it when
 * Alpine lets the element go. A page without the core keeps its menu as the server wrote it. The component is there
 * whether the adapter ran before Alpine was loaded or after Alpine was loaded and before it started.
 */
import assert from 'node:assert/strict';
import { afterEach, it } from 'node:test';
import type { MenuHooks } from '../src/mega-menu.ts';
import { registerMegaMenu } from '../src/mega-menu.ts';
import { FakeAlpine, leavePage, menuPage } from './alpine-fake.ts';

afterEach(leavePage);

/** The core as its namespace offers it: records each `nav` it was started on, with what, and each it was stopped on. */
class FakeCore {
    readonly started: HTMLElement[] = [];
    readonly stopped: HTMLElement[] = [];
    readonly hooks: MenuHooks[] = [];

    start(nav: HTMLElement, hooks: MenuHooks): { stop(): void; setDrawer(open: boolean): void } {
        this.started.push(nav);
        this.hooks.push(hooks);
        return {
            stop: () => {
                this.stopped.push(nav);
            },
            setDrawer: () => undefined,
        };
    }
}

/** Whether the core was started or stopped on exactly these elements, in this order. */
const same = (actual: readonly HTMLElement[], ...expected: readonly HTMLElement[]): boolean =>
    actual.length === expected.length && actual.every((nav, index) => nav === expected[index]);

function pageWithCore(): { nav: HTMLElement; core: FakeCore; alpine: FakeAlpine } {
    const nav = menuPage();
    const core = new FakeCore();
    window.hryvinskyiMegaMenu = core;
    return { nav, core, alpine: new FakeAlpine() };
}

it('starts the core on the menu once Alpine makes the menu the component megaMenu', () => {
    const { nav, core, alpine } = pageWithCore();
    registerMegaMenu(window);

    alpine.start();

    assert.ok(same(core.started, nav), 'the core was started on the menu, 1 time(s)');
});

it('does not start the core again when Alpine initialises the same menu a second time', () => {
    const { nav, core, alpine } = pageWithCore();
    registerMegaMenu(window);
    alpine.start();

    alpine.initialise(nav);

    assert.ok(same(core.started, nav), 'the core was started on the menu, 1 time(s)');
});

it('stops the core when Alpine lets the menu go, and starts it afresh when the menu comes back', () => {
    const { nav, core, alpine } = pageWithCore();
    registerMegaMenu(window);
    alpine.start();

    alpine.destroy(nav);
    assert.ok(same(core.stopped, nav), 'the core was stopped on the menu, 1 time(s)');

    alpine.initialise(nav);
    assert.ok(same(core.started, nav, nav), 'the core was started on the menu, 2 time(s)');
});

it('initialises the component without an error when the page has no core', () => {
    menuPage();
    const alpine = new FakeAlpine();
    registerMegaMenu(window);

    assert.doesNotThrow(() => alpine.start());
});

it('registers the component at once when Alpine is loaded but has not started yet', () => {
    const { nav, core, alpine } = pageWithCore();
    window.Alpine = alpine;
    registerMegaMenu(window);

    alpine.initialise(nav);

    assert.ok(same(core.started, nav), 'the core was started on the menu, 1 time(s)');
});

it('tells the menu the visitor\'s cart: what the theme loaded before Alpine started, then each change until it stops', () => {
    const { core, alpine } = pageWithCore();
    const loaded = (count: number): boolean => window.dispatchEvent(new CustomEvent('private-content-loaded', {
        detail: { data: { cart: { summary_count: count } } },
    }));
    registerMegaMenu(window);
    loaded(2);
    alpine.start();
    const told: unknown[] = [];

    const stop = core.hooks[0]?.watchCart((cart) => told.push(cart));
    loaded(3);
    stop?.();
    loaded(4);

    assert.deepEqual(told, [{ summary_count: 2 }, { summary_count: 3 }]);
});

for (const [shown, opened] of [['in sight', 'field'], ['folded away', 'button']] as const) {
    it(`opens the theme's search from its ${opened} when the field is ${shown}`, () => {
        const { core, alpine } = pageWithCore();
        document.body.insertAdjacentHTML('beforeend', `<button id="menu-search-icon"></button>
          <div style="display:${shown === 'in sight' ? 'block' : 'none'}"><input id="search"></div>`);
        let pressed = false;
        document.getElementById('menu-search-icon')?.addEventListener('click', () => {
            pressed = true;
        });
        registerMegaMenu(window);
        alpine.start();

        core.hooks[0]?.search.open();

        assert.deepEqual([core.hooks[0]?.search.exists(), document.activeElement?.id, pressed],
            opened === 'field' ? [true, 'search', false] : [true, '', true]);
    });
}

it('has no search to open on a page without one', () => {
    const { core, alpine } = pageWithCore();
    registerMegaMenu(window);
    alpine.start();

    assert.equal(core.hooks[0]?.search.exists(), false);
});
