# Repository Guidelines

## Project Structure & Module Organization

This repository contains `erp_land`, a Tauri 2 desktop application with a React 19/TypeScript frontend built by Vite.

- `src/`: React UI, including `App.tsx`, the `main.tsx` entry point, CSS, and bundled assets in `src/assets/`.
- `public/`: static assets served directly by Vite.
- `src-tauri/src/`: Rust application code; `lib.rs` defines commands and initializes Tauri, while `main.rs` launches the app.
- `src-tauri/tauri.conf.json`, `capabilities/`, and `icons/`: desktop configuration, permissions, and application icons.
- Root TypeScript and Vite configuration files control frontend compilation and development.

## Build, Test, and Development Commands

Use pnpm, matching `pnpm-lock.yaml` and Tauri’s build hooks. Install Rust and the platform prerequisites for Tauri desktop development.

- `pnpm install`: install frontend dependencies.
- `pnpm dev`: start the frontend server on port 1420.
- `pnpm tauri dev`: launch the desktop application with the development server.
- `pnpm build`: run TypeScript checks and generate frontend output in `dist/`.
- `pnpm preview`: preview the built frontend.
- `pnpm tauri build`: build and bundle the desktop application.
- `cargo test --manifest-path src-tauri/Cargo.toml`: run Rust tests.

## Coding Style & Naming Conventions

TypeScript uses strict checking, including unused-variable and unused-parameter checks. Use PascalCase for React components, camelCase for JavaScript functions and variables, and snake_case for Rust functions. Follow surrounding indentation: most frontend configuration and CSS use two spaces; `App.tsx` and Rust use four. Preserve double quotes and semicolons in TypeScript. No ESLint or Prettier configuration is currently present. Format Rust with `cargo fmt --manifest-path src-tauri/Cargo.toml`.

## Testing Guidelines

No frontend test runner, test suite, or coverage threshold is configured. Validate changes with `pnpm build` and manually exercise desktop behavior through `pnpm tauri dev`, especially React-to-Rust command calls. Add Rust unit tests in `#[cfg(test)]` modules with descriptive snake_case names when introducing testable logic.

## Commit & Pull Request Guidelines

Git history is unavailable in this checkout, so no existing commit convention can be confirmed. Use concise, imperative commit subjects, such as `Add customer search`. Pull requests should describe the behavior changed, link relevant issues, list validation performed, and include screenshots for UI changes.
