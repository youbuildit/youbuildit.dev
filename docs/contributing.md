---
title: Contributing
description: Keep changes focused, checks reproducible, and the codebase small.
group: Development
---

# Contributing

Start with [Local development](local-development.md). Use a branch for your change and keep the scope focused. Describe the behavior before and after the change in your pull request.

## Run the shared checks

```bash
bun run check
bun run build
```

The pre-commit hook runs `check`. Pre-push runs `verify:browser`: it creates a disposable PostgreSQL database, applies migrations, builds production, and runs browser checks. Installation enables the hooks through Husky. Formatting failures can be repaired with `bun run format`; review the resulting diff before committing.

`check` covers formatting, ESLint, TypeScript, Markdown/link validation, Mermaid parsing, the line budget, and unit tests. Browser tests also check that diagrams render; they use an isolated PostgreSQL service seeded with the public challenge titles and summaries, under placeholder briefs, plus clearly labeled fixtures for the solution, ZIP and brief checks. Inside Flox, run `bunx playwright install chromium` once, then `bun run verify:browser`. This provisions a temporary PostgreSQL cluster and stops it afterward. Two runs at once need separate checkouts, because both build into `.next`. Each run picks free ports for the database and the site; set `BROWSER_DB_PORT` and `BROWSER_PORT` to choose them. Set `TEST_DATABASE_URL` to reuse a dedicated `youbuildit_test` database. The seed refuses other database names.

## Run the merge check

Before merging, a maintainer runs the merge check with Bellows on their own computer. Nothing runs on GitHub, so a pull request shows no check result. Anyone can run the same checks with `bun run check` and `bun run verify:browser`. A maintainer, with Flox and Bellows installed, runs this on the committed change:

```bash
git fetch origin
bellows verify --repository youbuildit/youbuildit.dev --base origin/main --profile local
```

It tests your commit as merged with `main`: a frozen install, `bun run check`, the Chromium install and `bun run verify:browser`, as `.bellows.yml` lists them. The maintainer merges only when it passes. Dependabot proposes weekly dependency updates, which need the same run.

Bellows runs the change and its install scripts as you, on your own computer. Read an outside or dependency change, its scripts and lockfile included, before you check it out and run it.

## Keep code lean

`scripts/loc-budget.json` records the repository's baseline authored source line count and existing oversized files. The total cannot grow past the baseline, and new source files must stay at or below 350 lines. Existing oversized files may shrink but cannot grow beyond their recorded ceiling.

Prefer deleting duplicate UI and sharing content over compressing readable code. Comments should explain decisions rather than narrate syntax. Changes to the budget require an explicit rationale in review.

## Update documentation

Edit the relevant Markdown page in `docs/`, with a title, description, and group in its front matter. Use relative `.md` links between pages; the website converts them to `/docs` routes. Use fenced `mermaid` blocks for diagrams. `bun run check` checks Markdown, local links, and diagram syntax.

## Commit

Use conventional commit prefixes such as `feat:`, `fix:`, `docs:`, or `ci:`. Keep the subject within 72 characters. Do not commit secrets or environment files.

## Report a problem

Open [an issue](https://github.com/youbuildit/youbuildit.dev/issues) with the route, reproduction steps, expected result, and observed behavior. Challenge ideas and content corrections are welcome; include the challenge URL when relevant.

## Plan a focused change

Before editing, identify the reader or developer workflow you want to improve. For example, “keyboard search should keep its selected result visible” is easier to implement and verify than “improve search.” Write down the current behavior, the desired behavior, and one way to demonstrate the difference.

Inspect the existing implementation and reuse its components and design tokens. For UI changes, check narrow and wide layouts, keyboard access, and empty or error states. For data changes, distinguish schema updates from content updates and work against a development database.

```mermaid
flowchart TD
  Problem[Describe the observable problem] --> Scope[Choose a focused change]
  Scope --> Implement[Update code and documentation]
  Implement --> Local[Run shared checks]
  Local --> Browser[Verify affected browser journeys]
  Browser --> Review[Review the diff and submit a pull request]
  Review --> Bellows[Bellows verifies the revision]
  Bellows --> Merge[Merge the reviewed change]
```

## Choose the right validation

| Change                              | Useful local checks                                                            |
| ----------------------------------- | ------------------------------------------------------------------------------ |
| Wording or documentation links      | `bun run docs:check` and a rendered-page review                                |
| Mermaid diagrams                    | `bun run docs:check` plus browser rendering                                    |
| Component behavior or styling       | Shared checks, affected browser journeys, and responsive review                |
| API or database behavior            | Unit tests, migrations in a disposable database, and relevant browser journeys |
| Dependencies or build configuration | Frozen install, shared checks, production build, and browser verification      |

The hooks still run their configured checks before a commit or push. Use targeted checks while iterating to find a problem quickly, then let the complete checks verify the final revision. A passing formatter cannot tell you whether a navigation control works, and a passing unit test does not prove a layout fits a phone.

If a check fails, read its first meaningful error before rerunning it. Formatting problems, type errors, missing environment variables, and browser assertion failures need different fixes. Report checks you could not run and the specific reason.

## Author documentation examples

Use a second-level heading for each topic that should appear in the page's table of contents. Keep heading names descriptive and unique within the page. Use relative links such as `solutions.md` so the repository and website share the same content structure.

A page starts with front matter:

```yaml
title: Example guide
description: Explain the outcome a reader can achieve with this guide.
group: Guides
```

Use fenced blocks with an explicit language, such as `bash`, `python`, `javascript`, `typescript`, `json`, or `yaml`, for syntax highlighting. Use `text` for output that should remain plain. Use `mermaid` for diagrams; do not wrap a Mermaid diagram in a JavaScript fence.

Introduce each runnable command with its working directory, prerequisites, and expected result. Label sample payloads and partial implementations as examples. Do not use real tokens, connection strings, or private data in sample output.

When adding a new page, register its slug in `lib/docs.ts` and link it from the overview. Check that the title, sidebar entry, heading anchors, code blocks, and diagrams render together. Existing pages only need their Markdown updated.

## Review the final diff

Before submitting, inspect `git diff` for accidental formatting churn, generated artifacts, fixture data, and local configuration. The line budget is intended to keep the implementation maintainable, not to encourage unreadable one-line code. Prefer removing duplication or an unnecessary abstraction to raising the limit.

A useful pull-request description explains the concrete trigger, the changed behavior, and the checks performed. Include screenshots when they help a reviewer assess a visual change, but also explain the behavior in text. If you changed a response shape or a setup command, update the corresponding guide in the same change.

When working from a fork, check which repository owns the base branch before submitting a pull request. Keep your feature work on a branch and do not force-push a shared `main`. A passing run on your fork does not mean the original repository has received the change.

## Go live

Merging changes nothing outside the repository: no release, database update or deployment happens by itself. To put `main` on the live site, a maintainer runs these steps in order, and stops at the first one that fails.

1. Check the revision, from a clean checkout of `main`. `git status --porcelain` must print nothing.

   ```bash
   git switch main
   git pull --ff-only
   git status --porcelain
   bellows verify --repository youbuildit/youbuildit.dev --base origin/main --mode head --profile local
   ```

2. Update the database when anything under `prisma/` changed since the last go-live. With no pending migration the command changes nothing, so run it when unsure. First install the locked dependencies, so that no install script runs while the live address is set:

   ```bash
   flox activate -- bun install --frozen-lockfile
   ```

   If that succeeds, in bash or zsh paste this line on its own, then enter the live database address from your secret store at the silent prompt, which keeps it out of files and shell history.

   ```bash
   read -rs PRISMA_DATABASE_URL
   ```

   Then apply the migrations:

   ```bash
   export PRISMA_DATABASE_URL
   flox activate -- bun run db:deploy
   ```

   Whether it succeeded or failed, remove the address from your shell:

   ```bash
   unset PRISMA_DATABASE_URL
   ```

   If the update failed, stop here. Before going on, check that the database host Prisma printed is the live one.

3. Deploy the site with a Vercel CLI that is signed in and linked to the existing project (`vercel link`).

   ```bash
   vercel deploy --prod
   ```

Then check the live site. Changed challenge content also appears at this step.

## Publish a release

A release is a numbered source snapshot, separate from going live. It needs the GitHub CLI signed in with permission to release, and the maintainer's yes each time.

```bash
scripts/release.sh
```

The script requires a clean checkout at `origin/main`, runs Bellows on it, then creates the next patch tag and a GitHub release with generated notes. It publishes nothing if a check fails, and does nothing when that commit already has a release. It also stops if the new tag appears at another commit while the checks run. If it fails after creating the tag, run it again. No package is published.
