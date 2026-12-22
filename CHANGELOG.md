# Changelog

All notable changes to this project are documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

### Added
- Every phrase in the dictionaries of all 26 locales. The new rows are machine-translated.

### Fixed
- The storefront header and draft preview take over the theme's menu slot even when the default header has already registered its navigation.

## [1.0.0] - 2026-12-04

### Added
- The theme family `hyva` (**Hyvä-based**): a theme belongs to it when it, or a theme it inherits from, has a code
  that starts with `Hyva/`. Tailwind's breakpoints `sm` 640, `md` 768, `lg` 1024, `xl` 1280 and `2xl` 1536, the bar
  from `lg`.
- The script adapter `alpine` (**Alpine (Hyvä)**): the Alpine component `megaMenu`, loaded as the core and
  `js/alpine.js`, both external and deferred.
- The menu's styles generated for Tailwind's breakpoints, and the place of the menu in the Hyvä header
  (`hyva_hryvinskyi_mega_menu_header`).
- Not run on a Hyvä storefront: the README lists the facts that are unverified and the steps that verify them.
- The menu's bottom bar on a Hyvä page: its Menu button opens the menu's own drawer, its Search the search of the
  theme's header, and the bag carries the number of items in the cart the theme hands out as private content.
- The container `mm-drawer` in the header, which holds the menu and what stands under its list, so the two are one
  drawer.
- The colours of the family `hyva` (ink, bar, panel, soft text and accent), as `di.xml` data.
- The menu's styles rebuilt with the rules of an entry's icon and picture and of a bar item with a background of its
  own.
- The bar type of the family `hyva`: the Hyvä default theme's system fonts, with no font file to load, at the menu's
  own measures, and the header container's padding counted in the side room. `InheritedThemeFamily` takes it as
  `barType`.
- `hyva_mega_menu_preview_index.xml`: the render of a draft puts the draft in the header's `topmenu` place in place
  of the theme's menu, takes out the cart drawer, and moves the block that loads Alpine.js into the render's own
  container, since the render takes away the end of the body.
