/**
 * Copyright (c) 2026. Volodymyr Hryvinskyi. All rights reserved.
 * Author: Volodymyr Hryvinskyi <volodymyr@hryvinskyi.com>
 * GitHub: https://github.com/hryvinskyi
 */

/**
 * What the tests need of a page where Alpine.js starts: a menu `nav` the server wrote, marked as the component
 * `megaMenu`, and an Alpine that does what Alpine does with it. On starting, Alpine tells the page with the event
 * `alpine:init` on the document, then makes a component of every element whose `x-data` names one registered with
 * `Alpine.data()`: it calls the registered function, gives the object the element as `$el` and calls its `init()`;
 * when the element leaves, it calls the object's `destroy()`. An `x-data` naming nothing registered is an error.
 */
import assert from 'node:assert/strict';
import { GlobalRegistrator } from '@happy-dom/global-registrator';

export class FakeAlpine {
    private readonly registered = new Map<string, () => object>();
    private readonly live = new Map<Element, object>();

    data(name: string, factory: () => object): void {
        this.registered.set(name, factory);
    }

    /** Alpine is on the page: `window.Alpine` is set, and it starts. */
    start(): void {
        window.Alpine = this;
        document.dispatchEvent(new CustomEvent('alpine:init', { bubbles: true }));
        document.querySelectorAll('[x-data]').forEach((element) => this.initialise(element));
    }

    /** Alpine makes a component of an element, as it does when it starts or when an element is added. */
    initialise(element: Element): void {
        const name = element.getAttribute('x-data') ?? '';
        const factory = this.registered.get(name);
        if (factory === undefined) {
            throw new ReferenceError(`Alpine Expression Error: ${name} is not defined`);
        }
        const component = Object.assign(factory(), { $el: element });
        this.live.set(element, component);
        call(component, 'init');
    }

    /** Alpine lets go of an element's component, as it does when the element leaves the page. */
    destroy(element: Element): void {
        const component = this.live.get(element);
        assert.ok(component !== undefined, 'the element is a component');
        this.live.delete(element);
        call(component, 'destroy');
    }
}

function call(component: object, method: string): void {
    const run: unknown = Reflect.get(component, method);
    if (typeof run === 'function') {
        run.call(component);
    }
}

/** A page whose header holds the menu `nav` as the server writes it on a theme of this family. */
export function menuPage(): HTMLElement {
    GlobalRegistrator.register({ url: 'https://shop.test/', width: 1280, height: 800 });
    document.body.innerHTML = `
      <header>
        <nav class="mm mm--bar-lg" aria-label="Main menu" data-mm="main-menu" data-mm-trigger="hover"
             data-mm-mobile="drill" data-mm-anim="fade" x-data="megaMenu">
          <script type="application/json" data-mm-config>{"hoverDelay":150,"barFrom":1024,"submenus":null}</script>
          <button type="button" class="mm__burger" aria-expanded="false" aria-controls="mm-main-menu-bar">Menu</button>
          <ul class="mm__bar" id="mm-main-menu-bar">
            <li class="mm__item" data-mm-key="i_bags">
              <a class="mm__link" href="https://shop.test/bags.html" data-mm-target="c12">Bags</a>
              <button type="button" class="mm__toggle" aria-expanded="false" aria-controls="p-bags">
                <span class="mm__sr" data-mm-show="Show Bags submenu" data-mm-hide="Hide Bags submenu">Show Bags submenu</span>
              </button>
              <div class="mm__panel" id="p-bags" data-mm-panel><a href="https://shop.test/totes.html">Totes</a></div>
            </li>
          </ul>
        </nav>
      </header>`;
    const nav = document.querySelector<HTMLElement>('nav[data-mm="main-menu"]');
    assert.ok(nav !== null);
    return nav;
}

/** Leaves the page, with what its scripts set on the global object, so the next test starts on a page of its own. */
export async function leavePage(): Promise<void> {
    if (GlobalRegistrator.isRegistered) {
        delete window.Alpine;
        delete window.hryvinskyiMegaMenu;
        await GlobalRegistrator.unregister();
    }
}
