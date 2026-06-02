# Computer Classes Essentials - Monorepo

This repository is a **Monorepo** containing WordPress plugins developed for the Computer Classes ecosystem. The primary product is **Computer Classes Essentials**.

## Architecture & Features

This repository utilizes a unified, modular architecture for efficient plugin development:

- **Shared UI / NPM Workspaces**: Common CSS and JS are managed in `packages/shared-ui`. Running `npm run build:ui` automatically compiles and distributes these assets to the individual plugins to maintain WP.org standalone compliance.
- **WooCommerce-Style Modularity**: The core logic dynamically loads independent modules (Dashboard, Integrations, Whitelabeling). If an integration is missing dependencies, it degrades gracefully.
- **Robust Testing Setup**: 
  - **PHPUnit**: Backend testing inside each plugin folder.
  - **Jest**: Frontend unit testing in the shared workspace.
  - **Playwright**: End-to-end browser testing at the repository root.

## Plugins Included

1. **Computer Classes Essentials**
   - Multisite-compatible with white-label support.
   - Student progress dashboard (shortcode: `[cce_student_dashboard]`).
   - Dynamic LMS Integrations (LearnDash, Sensei LMS) that sync live progress.
2. **Typing Master**
   - An interactive typing speed test plugin (`[typing_master]`).

## Quick Start (Docker Environment)

A unified Docker environment is configured to run all plugins at once.

1. Install dependencies:
   ```bash
   npm install
   ```

2. Build the shared UI assets:
   ```bash
   npm run build:ui
   ```

3. Spin up the WordPress test environment:
   ```bash
   docker compose up -d
   ```
   *Go to `http://localhost:8000` to setup WordPress (WP_ALLOW_MULTISITE is enabled).*

## Testing

You must run tests after modifying any file to ensure stability:
- **PHP Tests**: `npm run test:php`
- **UI/E2E Tests**: `npm run test`

## WP.org Release Tooling

All plugins located in the `plugins/` directory are fully standalone. They do not rely on symlinks to the monorepo parent directory. You can zip any individual plugin folder (e.g., `plugins/computer-classes-essentials`) and deploy it directly to the WordPress.org plugin directory.
