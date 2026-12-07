<?php
/**
 * Copyright (c) 2026. Volodymyr Hryvinskyi. All rights reserved.
 * Author: Volodymyr Hryvinskyi <volodymyr@hryvinskyi.com>
 * GitHub: https://github.com/hryvinskyi
 */

declare(strict_types=1);

namespace Hryvinskyi\MegaMenuHyva\Test\Unit\ViewModel;

use Hryvinskyi\MegaMenuHyva\Test\Unit\Fixture\RecordingAssetRenderer;
use Hryvinskyi\MegaMenuHyva\ViewModel\DeferredScripts;
use PHPUnit\Framework\TestCase;

/**
 * The scripts that start the menu on a page are files the browser fetches and caches on their own, run after the
 * page is parsed and in the order given: none is written into the page, none blocks its parsing, none takes
 * bandwidth ahead of what the first paint needs
 */
class DeferredScriptsTest extends TestCase
{
    public function testEachScriptIsAnExternalDeferredFileWithoutAPreloadInTheOrderGiven(): void
    {
        $scripts = new DeferredScripts(new RecordingAssetRenderer(), [
            'core' => 'Vendor_Base::js/core.js',
            'adapter' => 'Vendor_Bridge::js/adapter.js',
        ]);

        self::assertSame(
            '[Vendor_Base::js/core.js external defer no-preload]'
            . '[Vendor_Bridge::js/adapter.js external defer no-preload]',
            $scripts->render()
        );
    }
}
