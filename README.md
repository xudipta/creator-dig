<div align="center">

<img src="docs/images/logo.svg" width="88" alt="creator-dig logo">

<h1>creator-dig</h1>

**Everyone has the topic. Only you have the story.**

A free plugin that interviews you, then writes your Reel, Short or TikTok script from your answers.

[![CI](https://github.com/xudipta/creator-wf/actions/workflows/ci.yml/badge.svg?branch=main)](https://github.com/xudipta/creator-wf/actions/workflows/ci.yml)
[![Licence: MIT](https://img.shields.io/badge/licence-MIT-blue)](plugins/creator-dig/LICENSE)
[![Claude Code plugin](https://img.shields.io/badge/Claude_Code-plugin-d97757)](#quick-start)

[Quick start](#quick-start) · [Why creator-dig](#why-creator-dig) · [Skills](#skills) · [Privacy](#privacy) · [Contributing](#contributing)

<br>

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/images/demo-dark.svg">
  <img src="docs/images/demo-light.svg" width="880" alt="Animated demo: a creator gives a vague answer about freelance pricing, creator-dig asks what really happened, and the bread bag story becomes a 30 second script.">
</picture>

<sub>Shortened from a real run. The creator and the story are invented for this demo.</sub>

</div>

## Quick start

In Claude Code, run:

```
/plugin marketplace add xudipta/creator-wf
/plugin install creator-dig@creator-wf
```

Then say what you want to make:

```
Help me make a reel about freelance pricing
```

It asks about five short questions, one at a time. Rough answers and voice dictation are fine.

## Why creator-dig

Give an AI tool only a topic and you get the script everyone else gets. creator-dig asks for the moment, the cost and the odd detail first.

| Same topic | First lines of the script |
|---|---|
| Plain AI prompt | "If you charge by the hour, you get paid less for being good at your job." |
| **creator-dig** | "A client once paid me in this. Cash. In a bread bag. And I said thank you." |

- **Pushes past vague answers.** Say "charge what you're worth" and it asks when that was true for you.
- **Rejects generic angles.** Every idea has to pass an "only you" test.
- **Never invents your story.** No made-up numbers, results or quotes. Each script lists its key claims so you can check them.
- **Ready to film alone.** Scripts come with timings and shots you can do on a phone.
- **Honest about attention.** It marks where viewers may leave and why, with no virality scores or promises.

## Skills

| Skill | Ask it | You get |
|---|---|---|
| [`dig`](plugins/creator-dig/skills/dig/SKILL.md) | "Help me make a reel about..." | An interview, then a finished script |
| [`angle`](plugins/creator-dig/skills/angle/SKILL.md) | "Here are my notes, find me an angle" | Up to three angles only you could make |
| [`script`](plugins/creator-dig/skills/script/SKILL.md) | "Turn this story into a 30 second script" | Hook, tension, payoff and what to show |
| [`attention-check`](plugins/creator-dig/skills/attention-check/SKILL.md) | "Where will people drop off in this?" | The weak lines, with better ones |
| [`delivery`](plugins/creator-dig/skills/delivery/SKILL.md) | "I sound flat when I read this" | How each line should feel and sound |

The skills use the open Agent Skills format. So far they have only been tested in Claude Code.

## Privacy

creator-dig has no server and collects nothing. Your answers stay in your conversation with your AI tool.

## Contributing

Ideas and bug reports are welcome in [issues](https://github.com/xudipta/creator-wf/issues). Please open one before a pull request, and don't post private stories or real client details. [`CLAUDE.md`](CLAUDE.md) has the project brief and repo rules.

[`archive/`](archive/) holds an earlier video-making pipeline, kept for reference.

## Licence

The plugin is released under the [MIT licence](plugins/creator-dig/LICENSE).
