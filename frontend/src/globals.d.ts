/**
 * Copyright (c) 2026. Volodymyr Hryvinskyi. All rights reserved.
 * Author: Volodymyr Hryvinskyi <volodymyr@hryvinskyi.com>
 * GitHub: https://github.com/hryvinskyi
 */

/**
 * The two globals the adapter meets in a Hyvä page: Alpine.js, once its script has run, and the namespace the
 * storefront module's core sets when the page loads it as a plain script. Both are unknown until a guard has looked
 * at them: they belong to other scripts.
 */
declare global {
    interface Window {
        Alpine?: unknown;
        hryvinskyiMegaMenu?: unknown;
    }
}

export {};
