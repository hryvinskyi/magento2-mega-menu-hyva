<?php
/**
 * Copyright (c) 2026. Volodymyr Hryvinskyi. All rights reserved.
 * Author: Volodymyr Hryvinskyi <volodymyr@hryvinskyi.com>
 * GitHub: https://github.com/hryvinskyi
 */

declare(strict_types=1);

namespace Hryvinskyi\MegaMenuHyva\Test\Unit\Model\Storefront;

use Hryvinskyi\MegaMenuApi\Api\Data\Storefront\BarTypeInterface;
use Hryvinskyi\MegaMenuFrontend\Model\Storefront\FamilyColours;
use Hryvinskyi\MegaMenuHyva\Model\Storefront\InheritedThemeFamily;
use Magento\Framework\View\Design\ThemeInterface;
use PHPUnit\Framework\Attributes\DataProvider;
use PHPUnit\Framework\TestCase;

/**
 * A family of themes built on one base theme: a theme belongs to it when the theme itself, or any theme it inherits
 * from, has a code that starts with the base's vendor prefix
 */
class InheritedThemeFamilyTest extends TestCase
{
    private const BREAKPOINTS = ['sm' => 640, 'md' => 768, 'lg' => 1024];

    /**
     * Each theme as the codes of its line, the theme itself first and its root last
     *
     * @return array<string, array{list<string>, bool}>
     */
    public static function themes(): array
    {
        return [
            'the base theme itself' => [['Hyva/default'], true],
            'a theme whose parent is a base theme' => [['Acme/shop', 'Hyva/default'], true],
            'a theme whose grandparent is a base theme' => [['Acme/summer', 'Acme/shop', 'Hyva/reset'], true],
            'a theme whose line never reaches a base theme' => [['Magento/luma', 'Magento/blank'], false],
            'a theme with no parent, of another vendor' => [['Acme/solo'], false],
        ];
    }

    /**
     * @param list<string> $line
     */
    #[DataProvider('themes')]
    public function testAThemeBelongsWhenItOrAThemeItInheritsFromIsABaseTheme(array $line, bool $belongs): void
    {
        self::assertSame($belongs, $this->family('lg')->matches($this->themeOf($line)));
    }

    public function testABarFromABreakpointTheFamilyDoesNotHaveIsRefused(): void
    {
        $this->expectException(\InvalidArgumentException::class);
        $this->expectExceptionMessage('"hyva" has no breakpoint "l"');

        $this->family('l');
    }

    /**
     * @param string $barFrom
     * @return InheritedThemeFamily
     */
    private function family(string $barFrom): InheritedThemeFamily
    {
        return new InheritedThemeFamily(
            'hyva',
            'Hyvä-based',
            'Hyva/',
            self::BREAKPOINTS,
            $barFrom,
            '%1: %2; a bar at %3.',
            'alpine',
            new FamilyColours(),
            ['ink' => '#333333', 'bar' => '#ffffff', 'panel' => '#ffffff', 'soft' => '#6d6d6d', 'accent' => '#c4281c'],
            $this->createStub(BarTypeInterface::class)
        );
    }

    /**
     * A theme double whose parents are the rest of the line
     *
     * @param list<string> $line
     * @return ThemeInterface
     */
    private function themeOf(array $line): ThemeInterface
    {
        $theme = null;
        foreach (array_reverse($line) as $code) {
            $child = $this->createStub(ThemeInterface::class);
            $child->method('getCode')->willReturn($code);
            $child->method('getParentTheme')->willReturn($theme);
            $theme = $child;
        }
        self::assertInstanceOf(ThemeInterface::class, $theme);

        return $theme;
    }
}
