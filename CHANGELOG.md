# Changelog

All notable changes to this project are documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

### Planned

- Screen for user preferences.

## [1.1.0] - 2026-12-01

### Added

- Bearer token sent on every request to the web services, and redirect to the login when the session expires.
- Reference prices in US dollars with the exchange rate of ExchangeRate-API (third party service).
- Customers view with search and purchase history (`/customers`, `/purchase-history-entries`).
- Cash shifts view to open and close a shift (`/cash-shifts`).
- Public terms and conditions view (`/terms`) linked from the app footer, the login and the register view.
- Welcome message on the register view for each segment (`?segment=frequent` and `?segment=premium`), used by the Landing Page call-to-action buttons.

### Changed

- New design for the login and register views: an orange panel with the PetStock paw of crates, which fills up while the login form is completed.
- Sign in and sign up error messages translated to English and Spanish.

### Fixed

- Accessibility: labels for form fields, `aria-label` on icon-only buttons and labels for checkboxes and switches.

### Removed

- Empty placeholder views (supplier, report detail and business configuration).

## [1.0.0] - 2026-11-13

### Added

- Sales and customers connected to the web services (`/sales`, `/payments`, `/customers`, `/purchase-history-entries`).
- Purchases connected to the web services (`/purchases`).
- Downloaded PDF reports registered in the web services (`/reports`).

### Fixed

- Missing translation key for the stock caption in the inventory view.

### Changed

- All modules of the web application use the PetStock web services; the json-server fake API is no longer used.

## [0.1.0] - 2026-11-10

### Added

- `.env.development` pointing to the local web services and `.env.production` pointing to the deployed web services.
- Sign up and sign in through `/users` and `/sessions`.
- Catalog and inventory connected to the web services; a supplier is required when registering a product.
- Profile edition through `PUT /users/{id}`, including the phone number.

### Changed

- The IAM, catalog, inventory and profile modules use the PetStock web services instead of the json-server fake API.
