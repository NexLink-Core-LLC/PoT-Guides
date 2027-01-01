# Contributing Guide

Thank you for your interest in contributing to the Path of Titans Mod Documentation Hub. This guide explains how to submit or update mod documentation.

## Who Can Contribute

Modders can edit their own pages once they have claimed them. Anyone who works on a mod is welcome to add a guide for it.

## Claim Your Page

You only do this once for each page. After that, only you and the other owners can change it.

1. Open a [claim](https://github.com/NexLink-Core-LLC/PoT-Guides/issues/new?template=claim_page.yml) with the GitHub account you will edit with, and enter the name of your page.
2. Send the link to your claim to NexLink Core on Discord, from the account you use for your mod. That is how we know it's you.
3. Wait for the "Verified" reply on your claim. You can then edit your page.

If several people work on your mod, each of them opens their own claim. If your mod has no page yet, add it with a pull request first, then claim it once it is merged.

## How to Contribute

1. **Fork this repository** or create a new branch from `main`.
2. **Add your mod guide** under the appropriate category in `/guides/path-of-titans/`, or edit an existing one. For a new guide, start from a copy of [`templates/mod-guide.md`](./templates/mod-guide.md).
3. **Submit a pull request** targeting the `main` branch.

All pull requests are reviewed before merging. A maintainer will check your submission for accuracy, structure, and formatting.

## Your Modder Page

If you make modded dinosaurs, you also have a page on the NexLink Core website. You can edit it in [`guides/path-of-titans/modders/`](./guides/path-of-titans/modders), in the file named after you or your team.

- **The top of the file** is your introduction. Say who you are, and add your Discord, donation, Trello or other links.
- **A section named after a creature**, such as `## Acrocanthosaurus`, appears under that creature on your page. Keep the name exactly as it is in the file.
- **Any other section**, such as `## Our Team`, appears below your introduction.

Icons, stats and curve overrides are not in this file. NexLink Core keeps those up to date.

You can only edit pages you have [claimed](#claim-your-page). Changes to donation links are checked with the modder before they are merged. If you have no file yet, copy [`templates/modder-page.md`](./templates/modder-page.md).

## File and Folder Naming Rules

- Use **lowercase** letters only
- Separate words with **hyphens** (`-`)
- Name modder pages after the modder, such as `modders/absentia.md`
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

Merged guides are also published on the NexLink Core website, so these rules are checked automatically on every pull request:

- Start the file with one `# Title`, and use `##` or `###` for every other heading
- Do not add a `---` block at the top. The website adds its own page details
- Close every code block, and use straight quotes (`"`) inside them, not curly ones
- Add a language to code blocks, such as ` ```ini ` for `Game.ini` settings (you get a warning if it is missing)
- For note boxes, use `> [!NOTE]`, `[!TIP]`, `[!IMPORTANT]`, `[!WARNING]` or `[!CAUTION]`, with one paragraph of text
- Do not use HTML, apart from simple tags such as `<br>` and `<ins>`. Put placeholders such as `<player>` in backticks
- Use full web addresses (`https://...`) for links, or `#heading` for a heading on the same page
- Host images on `web-cdn.alderongames.com`, `i.postimg.cc` or `imagebin.nexlinkservers.com`
- Never include a real Discord webhook address

If the check fails, open the **Files changed** tab of your pull request to see what to fix and where. If you have Node.js, you can run the same check yourself with `node scripts/check-guides.mjs`.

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
