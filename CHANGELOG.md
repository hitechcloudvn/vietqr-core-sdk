# Changelog

> **English** | [Tiếng Việt](CHANGELOG.vi.md)

---

All notable changes to the VietQR Core SDK are documented in this file.
The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [1.0.0] - 2026-11-16

### Added

- VietQR Core SDK suite with 55+ language SDKs under `sdks/` (Python, Node.js/TypeScript, PHP, Go, Rust, C/C++, .NET/F#/VB.NET, Java, Kotlin, Dart, Ruby, Swift and more), each with its own tests.
- Rust gateway service (`server/`) — PaaS/SaaS quicklink & deeplink gateway with cross-platform release builds.
- EMVCo QR / NAPAS 247 VietQR payload builders and validators, multi-QR support, and QRIBFTTC card transfers.
- Mobile banking deeplinks for 44 Vietnamese banks.
- SVG vector QR engine with 7 templates and the Web Studio (QR scan & bank prefix search) published on GitHub Pages.
- VNPay 2.1.0 HMAC-SHA512 payment signing support.
- Enterprise plugins: WooCommerce/WordPress, WHMCS, HostBill, and Laravel/framework integrations.
- Bilingual documentation (`docs/en` + `docs/vi`): API reference, architecture, deployment, EMVCo specs, plugins, and SDK guides.
- GitHub Actions CI/CD: multi-language test matrix, cross-platform gateway release builds on `v*` tags, Docker image publishing, and GitHub Pages deployment.

### Fixed

- Mobile banking deeplink launcher overhaul and the official light-mode theme.
- CI build errors: macOS runner updates and `workflow_dispatch` tag handling in release builds.

### Changed

- UI aligned to the HiTechCloud Developers Portal and QR origin standards.
- SDK package manifests standardized to the `hitechcloudvn` org.

[1.0.0]: https://github.com/hitechcloudvn/vietqr-core-sdk/releases/tag/v1.0.0
