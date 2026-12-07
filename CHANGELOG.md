# Changelog

All notable changes to this project are documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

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
