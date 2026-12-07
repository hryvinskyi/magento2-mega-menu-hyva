<?php
/**
 * Copyright (c) 2026. Volodymyr Hryvinskyi. All rights reserved.
 * Author: Volodymyr Hryvinskyi <volodymyr@hryvinskyi.com>
 * GitHub: https://github.com/hryvinskyi
 */

declare(strict_types=1);

namespace Hryvinskyi\MegaMenuHyva\Test\Unit\Fixture;

use Hryvinskyi\ThemeAssets\Api\AssetRendererInterface;
use Magento\Framework\View\Asset\File;

/**
 * A renderer that prints, for each script asked for, a marker naming the file and how it was asked to load
 */
class RecordingAssetRenderer implements AssetRendererInterface
{
    /**
     * @inheritDoc
     */
    public function createAsset(string $fileId, array $params = []): File
    {
        throw new \LogicException('Not asked for by the scripts.');
    }

    /**
     * @inheritDoc
     */
    public function renderScript(
        string $fileId,
        string $renderType = self::RENDER_INLINE,
        string $loadStrategy = self::LOAD_SYNC,
        bool $preload = self::PRELOAD_DISABLED,
        array $params = [],
        array $options = []
    ): string {
        return sprintf(
            '[%s %s %s %s]',
            $fileId,
            $renderType,
            $loadStrategy,
            $preload ? 'preload' : 'no-preload'
        );
    }

    /**
     * @inheritDoc
     */
    public function renderStyle(
        string $fileId,
        string $renderType = self::RENDER_INLINE,
        bool $preload = self::PRELOAD_DISABLED,
        array $params = [],
        array $options = []
    ): string {
        throw new \LogicException('Not asked for by the scripts.');
    }

    /**
     * @param string $fileId
     * @param array<string, mixed> $params
     * @return string
     */
    public function getContent(string $fileId, array $params = []): string
    {
        throw new \LogicException('Not asked for by the scripts.');
    }
}
