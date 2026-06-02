# AI Agent Instructions for this Repository

> **Target Audience:** Any AI Assistant or Agent working in this workspace.

## Repository Architecture: WordPress Plugin Monorepo

This repository is a **Monorepo** designed to manage multiple WordPress plugins efficiently. It uses NPM workspaces to share frontend UI assets across plugins while ensuring that each plugin remains standalone and compatible with the WordPress.org directory.

### Directory Structure
```text
/ (Root)
├── docker-compose.yml       <-- Single shared WordPress environment
├── package.json             <-- NPM Workspace root
├── plugins/                 <-- Individual, standalone WP plugins
│   ├── computer-classes-essentials/
│   └── typing-master/
└── packages/                <-- Shared libraries and components
    └── shared-ui/           <-- Shared CSS/JS (compiled into plugins)
```

### Guidelines for Future Development:

1. **Shared UI & Build Process:**
   - Any common CSS or JavaScript should be developed in `packages/shared-ui`.
   - Never symlink assets from the `packages/` directory into a plugin directory.
   - Run `npm run build:ui` from the root to compile and *copy* the shared assets into the respective plugin's `assets/` folders.

2. **WP.org Compliance (CRITICAL):**
   - **Independence:** Every plugin in `plugins/` MUST be completely self-contained. It must work if its folder is zipped and uploaded to a clean WordPress installation.
   - **Prefixing:** If shared PHP libraries are ever introduced, they MUST be prefixed uniquely for each plugin (e.g., using PHP Scoper or manual prefixing) to avoid fatal errors if a user installs two of our plugins simultaneously.
   - **Readme & Headers:** Every plugin must have a valid `readme.txt` and proper Plugin Headers in its main PHP file.

3. **Testing Requirements (CRITICAL):**
   - You MUST run tests after modifying any file to ensure stability.
   - Run `npm run test:php` for PHP backend testing.
   - Run `npm run test` for UI/E2E testing.
   - Do not commit or present code if tests are failing.

4. **Docker Environment:**
   - The single `docker-compose.yml` file at the root maps the entire `plugins/` directory into WordPress. Run `docker compose up -d` at the root to test all plugins simultaneously.

### Current Products
- **Computer Classes Essentials:** A Multisite-compatible plugin with white-label support, student progress dashboards, and LMS integrations (LearnDash, Sensei).
- **Typing Master:** A plugin that embeds interactive typing speed tests.

*When asked to build a new product or feature, review these instructions to ensure the monorepo ecosystem remains intact and WP.org compliant.*
