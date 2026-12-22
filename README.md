# Mega menu for Hyvä themes

The bridge that runs the mega menu on a Hyvä theme: the theme family of Hyvä with Tailwind's breakpoints, an Alpine.js adapter that opens and closes the menu, the menu's styles written for those breakpoints, and the place of the menu in the Hyvä header. It adds no menu and no setting. `hryvinskyi/magento2-mega-menu-frontend` prints the menu and holds the script; this package only tells it what a Hyvä store view is.

## Storefront compatibility

The default Hyvä theme and theme module 1.5.7 were exercised in Chrome on a separate Magento 2.4.9 installation. The published header and draft preview both used Alpine. Checks covered English and German labels, opening a dropdown, keyboard controls and the mobile drawer. Repeat the checks below for custom headers, strict CSP builds and Varnish.

### Checks for your theme

Magento assigns child aliases before processing removals. The two header layouts move the original block to a temporary alias before assigning `topmenu` to the replacement. Removing the old block alone leaves the alias occupied while the new block is being attached.

1. The module compiles and its wiring resolves on a shop with Hyvä installed. Verify: `bin/magento setup:di:compile` on a Hyvä project; **Stores** > **Settings** > **Configuration** > **Hryvinskyi Extensions** > **Mega Menu** lists "Alpine (Hyvä)", and the Hyvä store view shows "Hyvä-based" with sm 640 · md 768 · lg 1024 · xl 1280 · 2xl 1536, bar from lg.
2. Hyvä applies the handle `hyva_hryvinskyi_mega_menu_header` when the storefront module adds `hryvinskyi_mega_menu_header` during `layout_load_before`. Verify: on a Hyvä page with a published header menu, look for `hryvinskyi.mega_menu.hyva_header` in the layout and the menu in the header.
3. The Hyvä default header prints its top menu as the child `topmenu` of `header-content`, and that block is `topmenu_generic`. Verify: read `Magento_Theme/layout/default.xml` and `html/header.phtml` in the installed Hyvä theme; the theme's own menu and mobile button are gone and the mega menu stands in their place.
4. `$viewModels` is available in the bootstrap template, which the storefront module renders through its partials block. Verify: the page source after the `nav` shows two `<script src=… defer>` tags (core, then `alpine.js`).
5. Alpine's own script runs after the menu's deferred scripts, so `alpine:init` is heard. Verify: no "megaMenu is not defined" in the console; the `nav` carries `data-mm-ready`.
6. The two external scripts and the component pass Hyvä's content security policy setup, including the strict build (`x-data="megaMenu"` with no parentheses, `init()` and `destroy()` called by Alpine). Verify: Hyvä's CSP theme in strict mode, console clean, the menu opens.
7. Theme codes of Hyvä base themes start with `Hyva/` (`Hyva/default`, `Hyva/reset`, `Hyva/default-csp`). Verify: the `theme` table on a Hyvä shop.
8. The breakpoints are Tailwind's defaults, and the Hyvä header turns into its desktop layout at lg. A theme that gave these screens other widths states them in its `etc/view.xml` (see the storefront module's README); a theme with screens of other names needs a family of its own. Verify: the theme's `tailwind.config.js` and resizing across 1024 px.
9. The generated styles sit well in a Tailwind header: preflight, z-index, colours, the menu's own burger and drawer below lg, and its bottom bar with the number on the bag. Verify: screenshots at 390, 768, 1024 and 1440.
10. The stylesheet link from `before.body.end` exists in Hyvä's page layout. Verify: `menu.css` is linked at the end of the body.
11. Under Varnish, the menu's fragment is rendered with the `hyva_` handle as well. Verify: the ESI include URL's handles and the fragment's markup.

### Steps on a Hyvä shop

Run from the Magento root, on a development copy first.

```bash
composer require hryvinskyi/magento2-mega-menu-hyva
bin/magento module:enable Hryvinskyi_MegaMenuHyva Hryvinskyi_MegaMenuFrontend Hryvinskyi_MegaMenu Hryvinskyi_MegaMenuApi Hryvinskyi_ThemeAssets Hyva_Theme
bin/magento setup:upgrade
bin/magento setup:di:compile  # production mode only
bin/magento hryvinskyi:mega-menu:publish <identifier>
```

With a published menu in the header, check the following on each store view.

1. Open the home page of the Hyvä store view and check each fact above in order.
2. Open the menu by hover, by the keyboard and by the burger below lg.
3. Run Lighthouse for layout shift.

The package allows `hyva-themes/magento2-theme-module` `^1.3`. The browser checks covered 1.5.7. Include your theme name, module version and the failing check when reporting a problem.

## What it adds

- **The family `hyva`** (admin label **Hyvä-based**). A theme belongs to it when the theme itself, or a theme it inherits from, has a code that starts with `Hyva/`, so a shop's own child theme is in the family. Its breakpoints are Tailwind's defaults: `sm` 640, `md` 768, `lg` 1024, `xl` 1280, `2xl` 1536, and the bar starts from `lg`. A theme can state other widths for these names in its `etc/view.xml`. Its default script adapter is `alpine`. It is asked before the family that matches every other theme (`sortOrder` 100 against 1000), so on a shop whose theme is Hyvä this package must be installed: without it the family of every other theme claims the store view and the menu's script is never started.
- **The script adapter `alpine`** (admin label **Alpine (Hyvä)**). The menu's `nav` is the Alpine component `megaMenu` (`x-data="megaMenu"`). `js/alpine.js` registers the component on `alpine:init`, or at once when `window.Alpine` exists; its `init()` starts the core once for the element and its `destroy()` stops it. It does nothing when the core's namespace `window.hryvinskyiMegaMenu` is not there.
- **The scripts.** The bootstrap template prints `Hryvinskyi_MegaMenuFrontend::js/core.js` and then `Hryvinskyi_MegaMenuHyva::js/alpine.js`, each as an external deferred script, with no inline script.
- **The presentation `hyva`.** The menu brings its own burger and drawer on these themes (`ownsDrawer` false). The layout holds the menu and what stands under its list in one container, `mm-drawer`, which is the drawer. The styles are written for Tailwind's breakpoints by the storefront module's style tool.
- **The header.** `hyva_hryvinskyi_mega_menu_header.xml` removes the block `topmenu_generic` and the storefront module's own header block (`hryvinskyi.mega_menu.header`), and puts the container `hryvinskyi.mega_menu.hyva_drawer` into `header-content` as `topmenu`. It holds `Hryvinskyi\MegaMenuFrontend\Block\Menu` (named `hryvinskyi.mega_menu.hyva_header`) and the foot of the drawer.

The built `js/alpine.js` is 1,805 bytes (881 gzipped). The full `css/hyva/menu.css` is 75,298 bytes (8,777 gzipped). The critical styles `css/hyva/critical-sm.css`, `-md`, `-lg`, `-xl` and `-2xl` range from 4,453 to 4,480 bytes (1,360 to 1,369 gzipped).

## Requirements

- Magento Open Source or Adobe Commerce 2.4.x with a Hyvä theme.
- PHP 8.1 to 8.5.
- `hryvinskyi/magento2-mega-menu`, `hryvinskyi/magento2-mega-menu-api` and `hryvinskyi/magento2-mega-menu-frontend`, each `^1.0`, `hryvinskyi/magento2-theme-assets` `^1.0.1`, and `hyva-themes/magento2-theme-module` `^1.3`.

## Installation

See *Steps on a Hyvä shop*. The command `bin/magento module:enable Hryvinskyi_MegaMenuHyva Hryvinskyi_MegaMenuFrontend Hryvinskyi_MegaMenu Hryvinskyi_MegaMenuApi Hryvinskyi_ThemeAssets Hyva_Theme` names this module and the modules its `module.xml` declares. Composer installs the packages those modules need in turn. When a shop has disabled one of them, `module:enable` stops and names it: add that module to the command. `hryvinskyi/magento2-mega-menu-pack` does not install this package: it lists it as a suggestion.

## Configuration

None. A Hyvä store view takes **Alpine (Hyvä)** when **Open and Close With** is **What the theme uses (detected)**, which is the default.

## Registrations

| Where | What |
|---|---|
| Pool `Hryvinskyi\MegaMenu\Model\Storefront\ThemeFamilies` | Item `hyva` (`sortOrder` 100): the virtual type `HryvinskyiMegaMenuHyvaFamily` of `Model\Storefront\InheritedThemeFamily`. |
| Pool `Hryvinskyi\MegaMenu\Model\Storefront\ScriptAdapters` | Item `alpine`: the virtual type `HryvinskyiMegaMenuAlpineAdapter` of the storefront module's `Model\Storefront\ConfiguredScriptAdapter`, with the code `alpine` and the label. |
| Pool `Hryvinskyi\MegaMenuFrontend\Model\Render\FamilyPresentations` | Item `hyva`: the virtual type `HryvinskyiMegaMenuHyvaPresentation` of the storefront module's `Model\Render\ConfiguredFamilyPresentation`, with `ownsDrawer` false and the asset ids of the family's styles. |
| Pool `Hryvinskyi\MegaMenuFrontend\Model\Render\AdapterBootstraps` | Item `alpine`: the virtual type `HryvinskyiMegaMenuAlpineBootstrap` of the storefront module's `Model\Render\TemplateAdapterBootstrap`, with the template `Hryvinskyi_MegaMenuHyva::adapter/alpine.phtml` and the root attribute `x-data="megaMenu"`. |
| `ViewModel\DeferredScripts` | The argument `scripts`: the core, then the adapter. |
| Layout | `hyva_hryvinskyi_mega_menu_header.xml`; `hyva_mega_menu_preview_index.xml` (the render of a draft: the draft as the header's `topmenu` in a container `mm-drawer`, the theme's menu and the cart drawer taken out, `script-alpine-js` moved into the render's own container `hryvinskyi.mega_menu.preview.end`). |

The package registers no route, table, cron job, command, event or permission, and no setting. Its `etc/di.xml` is the full example of how a module adds a theme family, a script adapter, a presentation and a bootstrap; the storefront module's README (*Extension points*) explains each.

## Limits

- **Varnish and strict CSP builds require a separate check.** See the storefront checklist above.
- **A theme that changed the widths of Tailwind's screens states them in its `etc/view.xml`** under this family's names (`sm`, `md`, `lg`, `xl`, `2xl`), as the storefront module's README describes. A theme with screens of other names registers a family of its own and generates a stylesheet for it with the storefront module's style tool.
- **Styles are generated.** `css/hyva/` is written by `npm run build` in `frontend/`, which finds the storefront module's tool beside it in a checkout and under `vendor/` in an installed shop; the build needs that module. The script `js/alpine.js` is built from `frontend/src` the same way.

## Versioning

The package follows [Semantic Versioning](https://semver.org/spec/v2.0.0.html). What changed in each version is in [CHANGELOG.md](CHANGELOG.md).

## Tests

Run from the Magento root.

- Unit: `vendor/bin/phpunit -c app/code/Hryvinskyi/MegaMenuHyva/phpunit.xml.dist`.
- Script and styles (Node 22.15 or later): in `app/code/Hryvinskyi/MegaMenuHyva/frontend`, `npm ci`, then `npm test` and `npm run check`, and `npm run build` then `npm run verify-build` after a change to a source. `npm run build` needs the storefront module (`hryvinskyi/magento2-mega-menu-frontend`) in place.
- Static analysis: `vendor/bin/phpstan analyse -c app/code/Hryvinskyi/MegaMenuHyva/phpstan.neon.dist` and `vendor/bin/phpcs --standard=app/code/Hryvinskyi/MegaMenuHyva/phpcs.xml.dist app/code/Hryvinskyi/MegaMenuHyva`. The package's `phpstan.neon.dist` already sets level 10, which needs PHPStan 2.x: PHPStan 1.x has no level 10 and stops with `Level config file … config.level10.neon was not found`.

The automated package tests run independently of a Hyvä installation. Run the storefront checks above on each installed theme.

## Translations

The wording is two labels, **Hyvä-based** and **Alpine (Hyvä)**. They ship in `en_US` and 25 more locales: the official languages of the European Union, Norwegian Bokmål and Ukrainian. The translations are machine-made and no native speaker has read them. Override a phrase in a theme or a language pack.
