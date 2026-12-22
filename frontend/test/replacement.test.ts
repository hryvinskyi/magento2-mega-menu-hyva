/**
 * Copyright (c) 2026. Volodymyr Hryvinskyi. All rights reserved.
 * Author: Volodymyr Hryvinskyi <volodymyr@hryvinskyi.com>
 * GitHub: https://github.com/hryvinskyi
 */
import assert from 'node:assert/strict';
import { afterEach, it } from 'node:test';
import { registerMegaMenu } from '../src/mega-menu.ts';
import { FakeAlpine, leavePage, menuPage } from './alpine-fake.ts';

afterEach(leavePage);

it('restarts with the drawer open before paint and survives Alpine noticing the replacement', () => {
    const previous = menuPage();
    const alpine = new FakeAlpine();
    const events: string[] = [];
    window.hryvinskyiMegaMenu = {
        start(element: HTMLElement) {
            const name = element === previous ? 'original' : 'replacement';
            events.push('start ' + name);
            return {
                stop: () => events.push('stop ' + name),
                setDrawer: (open: boolean) => events.push(name + ' drawer ' + open),
            };
        },
    };
    registerMegaMenu(window);
    alpine.start();
    previous.setAttribute('data-mm-drawer', 'open');
    const nav = document.createElement('nav');
    nav.setAttribute('data-mm', 'main-menu');
    nav.setAttribute('x-data', 'megaMenu');
    previous.replaceWith(nav);
    document.dispatchEvent(new CustomEvent('mm:replace', { detail: { previous, nav } }));

    assert.deepEqual(events, ['start original', 'stop original', 'start replacement', 'replacement drawer true']);
    alpine.destroy(previous);
    alpine.initialise(nav);
    alpine.destroy(nav);
    assert.deepEqual(events.slice(4), ['stop replacement']);
});
