# Contributing Guide

Thank you for your interest in contributing to the Path of Titans Mod Documentation Hub. This guide explains how to submit or update mod documentation.

## Who Can Contribute

Any approved modder or community member with accurate, original knowledge of a mod is welcome to contribute.

## How to Contribute

1. **Fork this repository** or create a new branch from `main`.
2. **Add your mod guide** under the appropriate category in `/guides/path-of-titans/`, or edit an existing one.
3. **Submit a pull request** targeting the `main` branch.

All pull requests are reviewed before merging. A maintainer will check your submission for accuracy, structure, and formatting.

## File and Folder Naming Rules

- Use **lowercase** letters only
- Separate words with **hyphens** (`-`)
- Prefix mod filenames with `path-of-titans-` (e.g., `path-of-titans-ptrtidbits.md`)
- Place guides in the appropriate category folder under `/guides/path-of-titans/`

Example categories: `utility-mods`, `gameplay-mods`, `cosmetic-mods`

## Guide Structure

Each mod guide is a single Markdown file that should include:

| Section | Purpose |
|---|---|
| Title & overview | What the mod does and who it's for |
| Configuration | `Game.ini` settings with defaults and explanations |
| Commands | Available commands, admin commands, and permissions |
| Troubleshooting | Common issues and fixes (if applicable) |

See [`guides/path-of-titans/utility-mods/path-of-titans-ptrtidbits.md`](./guides/path-of-titans/utility-mods/path-of-titans-ptrtidbits.md) for a reference example.

## Formatting Rules

- All files must be written in **Markdown** (`.md`)
- Use clear, descriptive **headings** (`#`, `##`, `###`)
- Use **code blocks** for config snippets, file paths, and commands
- Write in plain language — assume the reader is a beginner
- Keep paragraphs short and scannable

## Content Expectations

- All information must be **accurate and tested**
- Do not copy content from other sources without permission
- Do not include spam, advertising, or self-promotion
- Keep everything relevant to the mod being documented

## Pull Request Naming Convention

Use the following format for your PR title:

```
docs: add <mod-name> guide
```

For updates to existing guides:

```
docs: update <mod-name>
```

Examples:
- `docs: add ptrtidbits guide`
- `docs: update ptrtidbits`

## Review Process

Every pull request is reviewed by a maintainer before it can be merged. You may be asked to make changes if your submission doesn't meet the guidelines above. This process ensures the documentation stays reliable and consistent.
