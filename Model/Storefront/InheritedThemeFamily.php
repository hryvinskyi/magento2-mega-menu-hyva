<?php
/**
 * Copyright (c) 2026. Volodymyr Hryvinskyi. All rights reserved.
 * Author: Volodymyr Hryvinskyi <volodymyr@hryvinskyi.com>
 * GitHub: https://github.com/hryvinskyi
 */

declare(strict_types=1);

namespace Hryvinskyi\MegaMenuHyva\Model\Storefront;

use Hryvinskyi\MegaMenuApi\Api\Storefront\ThemeFamilyInterface;
use Magento\Framework\View\Design\ThemeInterface;

/**
 * The family of the themes built on one vendor's base themes, configured entirely by its constructor arguments
 *
 * A theme belongs to it when the theme itself, or any theme it inherits from, has a code that starts with the
 * family's prefix (such as `Hyva/`): a shop's own theme is in the family as long as its line of parents reaches a
 * base theme. Its name, breakpoints, the breakpoint its bar starts at and its default script adapter are arguments of
 * a virtual type. A bar that starts at a breakpoint the family does not have is refused when the family is made.
 */
class InheritedThemeFamily implements ThemeFamilyInterface
{
    /**
     * @var array<string, int>
     */
    private readonly array $breakpoints;

    /**
     * @param string $code The family's code, which is also the name of its breakpoint set
     * @param string $label The family's name as an admin reads it, a phrase to translate
     * @param string $baseCodePrefix The start of the code of every base theme of the family
     * @param array<string,int|numeric-string> $breakpoints Breakpoint name → smallest width in pixels,
     *                                                     ascending; the container hands numbers over as text
     * @param string $barFrom The breakpoint from which the menu is a bar unless a menu says otherwise
     * @param string $defaultAdapter The code of the script adapter the family's themes use
     * @throws \InvalidArgumentException When the bar starts at a breakpoint the family does not have
     */
    public function __construct(
        private readonly string $code,
        private readonly string $label,
        private readonly string $baseCodePrefix,
        array $breakpoints,
        private readonly string $barFrom,
        private readonly string $defaultAdapter
    ) {
        if (!array_key_exists($barFrom, $breakpoints)) {
            throw new \InvalidArgumentException(
                sprintf('The theme family "%s" has no breakpoint "%s" for its bar to start at.', $code, $barFrom)
            );
        }
        $this->breakpoints = array_map(static fn (int|string $width): int => (int)$width, $breakpoints);
    }

    /**
     * @inheritDoc
     */
    public function getCode(): string
    {
        return $this->code;
    }

    /**
     * @inheritDoc
     */
    public function getLabel(): string
    {
        return (string)__($this->label);
    }

    /**
     * Whether the theme, or a theme it inherits from, is a base theme of the family
     *
     * @param ThemeInterface $theme
     * @return bool
     */
    public function matches(ThemeInterface $theme): bool
    {
        for ($ancestor = $theme; $ancestor !== null; $ancestor = $ancestor->getParentTheme()) {
            if (str_starts_with((string)$ancestor->getCode(), $this->baseCodePrefix)) {
                return true;
            }
        }

        return false;
    }

    /**
     * @inheritDoc
     */
    public function getBreakpoints(): array
    {
        return $this->breakpoints;
    }

    /**
     * @inheritDoc
     */
    public function getBarFrom(): string
    {
        return $this->barFrom;
    }

    /**
     * @inheritDoc
     */
    public function getDefaultAdapter(): string
    {
        return $this->defaultAdapter;
    }
}
