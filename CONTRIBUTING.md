# How to Add or Edit a Page

This guide is for modders, including those who have never used GitHub. You can do everything in your web browser, and a computer is easier than a phone.

You can't break anything. Nothing you change goes live until NexLink Core has checked it.

**Jump to:**

- [Claim your page](#claim-your-page)
- [Edit your page](#edit-your-page)
- [Add a new page](#add-a-new-page)
- [After you send it](#after-you-send-it)
- [How to format your text](#how-to-format-your-text)
- [What to write](#what-to-write)
- [Rules](#rules)
- [Common problems](#common-problems)
- [GitHub words explained](#github-words-explained)

## Before you start

Create a free [GitHub account](https://github.com/signup), or sign in if you have one. Use the same account every time, because your page is linked to it.

## Claim your page

Claiming tells us the page is yours, so that only you and the people you work with can change it. You do this once for each page.

**Is your page not here yet?** Skip this for now and [add it](#add-a-new-page) first.

1. Open the [claim form](https://github.com/NexLink-Core-LLC/PoT-Guides/issues/new?template=claim_page.yml).
2. Enter the name of your page, such as `absentia`, and your Discord name. The form is public, so don't include private details.
3. Click the green button to send it. An automatic reply appears within a few minutes. If it says it couldn't find your page, edit your claim and use one of the names it lists.
4. Copy the web address of your claim and send it to NexLink Core on Discord, from the Discord account you use for your mod. That is how we know it's you.
5. Wait for the reply that starts with "Verified". You can now edit your page.

**Do several people work on your mod?** Each person who wants to edit the page sends their own claim.

## Edit your page

1. Open the [`modders`](./guides/path-of-titans/modders) folder for a modder page, or [`utility-mods`](./guides/path-of-titans/utility-mods) for a utility mod guide. Click the file with your name or your mod's name.
2. Click the **pencil** at the top right of the text.
3. The first time, GitHub asks you to **fork** the repository. Click the green button. This makes your own copy to work in.
4. Make your changes. Click **Preview** to see roughly how they will look.
5. Click the green **Commit changes...** button. Describe your change in a few words, such as "Update Discord link", then click **Propose changes**.
6. Click **Create pull request**. This opens a short form.
7. Give it a title, such as `docs: update absentia`. Say what you changed and go through the checklist. To tick a box, put an `x` between the brackets: `[x]`.
8. Click **Create pull request** again to send it.

**Don't stop at step 5.** We can't see your changes until you have clicked **Create pull request** both times.

## Add a new page

You don't need to claim a page before you add it.

1. Open the template you need and click the **Copy raw file** button (two small squares) above the text:
   - [Modder page](./templates/modder-page.md), if you make modded dinosaurs
   - [Mod guide](./templates/mod-guide.md), for any other mod
2. Start a new file in the right place:
   - [New modder page](https://github.com/NexLink-Core-LLC/PoT-Guides/new/main/guides/path-of-titans/modders)
   - [New utility mod guide](https://github.com/NexLink-Core-LLC/PoT-Guides/new/main/guides/path-of-titans/utility-mods)
   - [New guide for another kind of mod](https://github.com/NexLink-Core-LLC/PoT-Guides/new/main/guides/path-of-titans). Type the folder name and a `/` before the file name, such as `gameplay-mods/`.
3. If GitHub asks you to **fork** the repository, click the green button.
4. Type the file name in the box at the top. See [how to name your file](#how-to-name-your-file).
5. Paste the template into the large box and replace the example text with your own.
6. Follow [Edit your page](#edit-your-page) from step 5. Use a title such as `docs: add my-mod guide`.
7. Once your page has been added, [claim it](#claim-your-page) so that only you can edit it.

**Don't want to write the guide yourself?** Fill in the [mod submission form](https://github.com/NexLink-Core-LLC/PoT-Guides/issues/new?template=mod_submission.yml) and choose "No, I'm requesting someone else document it".

### How to name your file

Use only lowercase letters, numbers and hyphens (`-`), with no spaces. End the name with `.md`.

| Type of page | File name | Example |
|---|---|---|
| Modder page | `your-name.md` | `absentia.md` |
| Mod guide | `path-of-titans-your-mod.md` | `path-of-titans-ptrtidbits.md` |

## After you send it

Your changes now have their own page on GitHub, called a **pull request**. Automatic checks look for common mistakes, then a person reviews it.

- **Is a check waiting for approval?** That is normal the first time. We have to start it for you.
- **Green tick:** the automatic checks passed. We will review it next.
- **Red cross:** something needs fixing. See below.
- **Did we leave a comment?** We may have a question or ask for a change. You can reply on the same page.
- **Merged:** we accepted your changes. They reach the website after a final check, so they won't appear there straight away.

### How to fix a red cross

1. Open your pull request and read any automatic comment. It tells you if the problem is about who owns the page.
2. Otherwise, click the **Files changed** tab. Notes beside your text say what to fix.
3. Click the three dots (**...**) at the top right of your file, then **Edit file**.
4. Fix the problem and click **Commit changes...**. Save to the branch GitHub has already selected.

Your pull request updates and the checks run again. Don't open a second one.

## How to format your text

Pages use **Markdown**, which is plain text with a few symbols:

| To get this | Type this |
|---|---|
| Page title (first line only) | `# My Mod` |
| Section heading | `## Commands` |
| Smaller heading | `### Admin commands` |
| **Bold text** | `**Bold text**` |
| Bullet point | `- My first point` |
| Link | `[Join our Discord](https://discord.gg/your-invite)` |
| Command or setting name | `` `/example` `` |
| Image | `![My dinosaur](https://i.postimg.cc/your-image.png)` |

### Game.ini settings

Put three backticks and `ini` above your settings, and three backticks below them. The backtick key is usually at the top left of the keyboard.

````
```ini
[MyModSettings]
ExampleSetting=true
```
````

### Note boxes

Use a note box for something readers must not miss:

```
> [!NOTE]
> Restart your server after changing this setting.
```

You can replace `NOTE` with `TIP`, `IMPORTANT`, `WARNING` or `CAUTION`. Each box holds one paragraph of text.

### Images

Images must be hosted on one of these sites:

- `i.postimg.cc`: upload your image to [Postimages](https://postimages.org) and copy the **direct link**
- `web-cdn.alderongames.com`
- `imagebin.nexlinkservers.com`

Dragging an image into the GitHub editor won't work, because it is saved somewhere else.

## What to write

### Modder pages

- **The top of the page** is your introduction. Say who you are and add your Discord, donation or other links.
- **A section named after a creature**, such as `## Acrocanthosaurus`, appears under that creature on the website. Don't change the creature's name, or the two won't match.
- **Any other section**, such as `## Our Team`, appears below your introduction.

Icons, stats and curve overrides are not in this file. NexLink Core keeps those up to date. We check new or changed donation links with you before we accept them.

### Mod guides

| Section | What to include |
|---|---|
| Title and introduction | What the mod does and who it is for |
| Configuration | The `Game.ini` settings, what each one does and its default |
| Commands | Each command, what it does and who can use it |
| Troubleshooting | Common problems and how to fix them, if there are any |

See the [PTRTidbits guide](./guides/path-of-titans/utility-mods/path-of-titans-ptrtidbits.md) for an example. Write for someone setting up your mod for the first time, and keep paragraphs short.

## Rules

**About your content:**

- Make sure it is correct and tested.
- Only use text and images that are yours, or that you have permission to use.
- Keep it about your mod or your team. No spam or unrelated advertising.
- Follow the [Code of Conduct](./CODE_OF_CONDUCT.md).

**Checked automatically:**

- The first line is the title, with one `#`. Every other heading uses `##` or `###`.
- There is no `---` block at the top of the file.
- Every code block is closed and uses straight quotes (`"`), not curly ones (`“ ”`).
- Links are full web addresses starting with `https://`, or `#heading` for a heading on the same page.
- There is no HTML, apart from simple tags such as `<br>` and `<ins>`. Put placeholders such as `<player>` in backticks.
- There are no real Discord webhook addresses. Anyone who has one can post in your channel.

You also get a warning if a code block has no language, such as `ini`. A warning doesn't stop your page from being accepted.

## Common problems

**There is no pencil, or I can't click it.**
Check that you are signed in to GitHub and have opened a single file, not a folder.

**It says my page has not been claimed yet.**
[Claim your page](#claim-your-page) and wait for the "Verified" reply. Then open your pull request, click **Close pull request**, and click **Reopen pull request** to check it again.

**It says the page belongs to another modder.**
If you work on that mod too, send your own [claim](#claim-your-page). If you think it's a mistake, message NexLink Core on Discord.

**I want to rename or delete my page.**
Ask NexLink Core on Discord. You can't do this yourself.

**I made my changes, but nobody has replied.**
Look for your changes in the [list of pull requests](https://github.com/NexLink-Core-LLC/PoT-Guides/pulls). If they aren't there, you may have missed the last steps of [Edit your page](#edit-your-page).

**I'm still stuck.**
Message NexLink Core on Discord. Tell us what you were trying to do, and send a screenshot if you can.

## GitHub words explained

| Word | What it means |
|---|---|
| Repository (repo) | The project folder that holds all the pages |
| Fork | Your own copy of the project, where you make changes |
| Commit | Saving your changes with a short description |
| Branch | A separate version of the files, used to keep your changes apart until they are accepted |
| Pull request (PR) | Asking us to add your changes |
| Merge | Accepting your changes |
| Issue | A form or message sent to us, such as a claim |

## Already know GitHub?

Fork the repository, make your changes and open a pull request to `main`. Use `docs: add <mod-name> guide` or `docs: update <mod-name>` as the title. With Node.js installed, you can run the formatting check yourself:

```
node scripts/check-guides.mjs
```
