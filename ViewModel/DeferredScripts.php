<?php
/**
 * Copyright (c) 2026. Volodymyr Hryvinskyi. All rights reserved.
 * Author: Volodymyr Hryvinskyi <volodymyr@hryvinskyi.com>
 * GitHub: https://github.com/hryvinskyi
 */

declare(strict_types=1);

namespace Hryvinskyi\MegaMenuHyva\ViewModel;

use Hryvinskyi\ThemeAssets\Api\AssetRendererInterface;
use Magento\Framework\Exception\LocalizedException;
use Magento\Framework\View\Element\Block\ArgumentInterface;

/**
 * Prints the scripts that start the menu on a page of the family: each as a file of its own, fetched without
 * holding back the parsing of the page and run after it in the order listed, with no hint that would take bandwidth
 * from what the first paint needs
 *
 * A file the browser fetches is cached by the browser across pages and kept out of the page's HTML, which the page
 * cache stores and sends with every page. Stateless: one instance serves every menu of a page.
 */
class DeferredScripts implements ArgumentInterface
{
    /**
     * @param AssetRendererInterface $assets
     * @param array<string,string> $scripts Asset ids, in the order the page runs them
     */
    public function __construct(
        private readonly AssetRendererInterface $assets,
        private readonly array $scripts = []
    ) {
    }

    /**
     * Render a script tag for each script, in order
     *
     * @return string
     * @throws LocalizedException When a script's asset cannot be resolved
     */
    public function render(): string
    {
        $tags = '';
        foreach ($this->scripts as $script) {
            $tags .= $this->assets->renderScript(
                $script,
                AssetRendererInterface::RENDER_EXTERNAL,
                AssetRendererInterface::LOAD_DEFER,
                AssetRendererInterface::PRELOAD_DISABLED
            );
        }

        return $tags;
    }
}
