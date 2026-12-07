/**
 * Copyright (c) 2026. Volodymyr Hryvinskyi. All rights reserved.
 * Author: Volodymyr Hryvinskyi <volodymyr@hryvinskyi.com>
 * GitHub: https://github.com/hryvinskyi
 */

/**
 * The entry of the built adapter, `view/frontend/web/js/alpine.js`: a plain script a Hyvä page loads deferred, after
 * the core, which registers the Alpine component `megaMenu` and starts nothing itself.
 */
import { registerMegaMenu } from './mega-menu.ts';

registerMegaMenu(window);
