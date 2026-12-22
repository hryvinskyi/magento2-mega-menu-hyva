# Changelog

All notable changes to this project are documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [1.0.0] - 2026-12-22

### Added
- The theme family `hyva` (**Hyvä-based**) with Tailwind's breakpoints, the bar from `lg`. A theme belongs to it when it,
  or a theme it inherits from, has a code that starts with `Hyva/`.
- The script adapter `alpine` (**Alpine (Hyvä)**): the Alpine component `megaMenu` in external, deferred scripts.
- The menu's styles for Tailwind's breakpoints, with the family's own colours and type.
- The menu in the slot of the theme's menu in the Hyvä header, on the storefront and in the preview, with its drawer and
  bottom bar on a phone.
- Dictionaries for 26 locales. Most of the rows are machine-translated.
