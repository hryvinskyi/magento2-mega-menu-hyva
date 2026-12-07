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
import { registerMegaMenu } from '../src/mega-menu.ts';
import { FakeAlpine, leavePage, menuPage } from './alpine-fake.ts';

afterEach(leavePage);

/** The core as its namespace offers it: records each `nav` it was started on and each it was stopped on. */
class FakeCore {
    readonly started: HTMLElement[] = [];
    readonly stopped: HTMLElement[] = [];

    start(nav: HTMLElement): { stop(): void; setDrawer(open: boolean): void } {
        this.started.push(nav);
        return {
            stop: () => {
                this.stopped.push(nav);
            },
            setDrawer: () => undefined,
        };
    }
}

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

    assert.deepEqual(core.started, [nav]);
});

it('does not start the core again when Alpine initialises the same menu a second time', () => {
    const { nav, core, alpine } = pageWithCore();
    registerMegaMenu(window);
    alpine.start();

    alpine.initialise(nav);

    assert.deepEqual(core.started, [nav]);
});

it('stops the core when Alpine lets the menu go, and starts it afresh when the menu comes back', () => {
    const { nav, core, alpine } = pageWithCore();
    registerMegaMenu(window);
    alpine.start();

    alpine.destroy(nav);
    assert.deepEqual(core.stopped, [nav]);

    alpine.initialise(nav);
    assert.deepEqual(core.started, [nav, nav]);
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

    assert.deepEqual(core.started, [nav]);
});
