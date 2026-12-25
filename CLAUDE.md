# CLAUDE.md

This file is the project brief. Read it at the start of every session. It records decisions already made with the owner (Sudipta), so do not re-ask them.

## Goal

Build a script-writing plugin that any short-form video creator can install in the AI tool they already use. It combines established attention and storytelling methods with the one thing generic AI scripts lack: the creator's own stories, opinions and voice.

There are two plugins. `creator-dig` finds the story and writes the script. `creator-studio` keeps the brand kit and, step by step, will make the audio and video. The earlier video pipeline is in `archive/`.

## Decisions

- **Interview first.** The plugin draws real material out of the creator before writing. It never invents their stories, numbers or results.
- **"Only you" test.** An angle that anyone in the niche could have said is rejected.
- **No virality promises or scores.** Attention advice is a reasoned guess until real results back it up.
- **Claude first, portable by design.** Core instructions live in plain `SKILL.md` files (the open Agent Skills format). Keep them free of tool-specific features so they can move to Copilot, Codex, Cursor and others. Only claim support for a tool after testing it there.
- **Free to start.** No servers, accounts or paid services without asking the owner. A hosted connector (MCP) for syncing and analytics is a later phase.
- **Creators are not developers.** Skills speak plain language and never ask creators to edit files or run commands.
- **Scripts and video stay separate plugins.** `creator-dig` needs no software and works in any chat. `creator-studio` may need Node, Python and voice models.
- **Brand details never live in a plugin.** They stay in the business's own project. Examples in this repo use invented brands.
- **The repo is public.** Never commit a creator's private material or interviews with real people.

## Archive

`archive/` holds the old video pipeline (channels, pipeline, tests, output). Leave it alone unless asked. The owner will decide later what to delete and what to keep. Its tests run in their own workflow, only when `archive/` changes.

## Repo rules (apply to every change, including docs)

Every change follows this flow, no exceptions. Do not commit straight to `main`.

1. **Issue first.** Create a GitHub issue describing the change before touching any files. Use `chore` or a GitHub default label such as `enhancement` or `documentation`.
2. **Branch.** Create a branch from the latest `main` named `<type>/<area>/<issue-number>-<short-slug>`.
   - `type` is one of `feat`, `fix`, `docs`, `chore`, `refactor`.
   - The middle part is an area (`plugin`, `ci`, `repo`, `archive`). Skip it only when nothing fits.
   - Lowercase, hyphens only, slug under about five words, and it must describe the change.
   - Examples: `feat/plugin/12-voice-skill`, `fix/plugin/15-vague-answers`, `docs/repo/1-repo-rules`, `chore/ci/8-add-lint`.
   - Never use vague names such as `test`, `update`, `changes` or `branch1`.
   - If the environment assigns a branch name (for example a `claude/...` branch in a cloud session), use it, and make the PR title carry the descriptive part.
3. **Pull request.** Open a PR into `main` with the repo PR template. The description must contain `Closes #<issue>`. The PR title starts with the type, for example `feat: add voice skill`.
4. **CI must pass.** Wait for all checks to be green. If CI fails, fix it with a new commit on the same branch. Never skip, disable or weaken a check to get green.
5. **Squash-merge** the PR once CI passes. The squash commit title is the PR title.
6. **Delete the branch** after merging (remote and local). GitHub auto-delete is enabled, so confirm it is gone and run `git branch -d` locally. Then sync local `main`.

Other rules:
- One issue and one PR per logical change. Keep PRs small.
- Never commit secrets or large video files.
- Do not ask again about these rules. If a rule blocks the work, say so and ask one short question.

## Releases

A release PR bumps `version` in `plugin.json` and adds a matching entry at the top of that plugin's `CHANGELOG.md`. After it is merged, push a tag such as `creator-dig-v0.3.0` from `main` and the release workflow publishes it. Run `node scripts/check.mjs` to check versions, skills and links locally.

## Working agreements

- Start by proposing the smallest working version of the next step, then build it.
- Prefer plain, readable files and keep dependencies free.
- When a decision is missing, ask one short question rather than guessing.
