<div align="center">

<img src="docs/images/logo.svg" width="88" alt="creator-dig logo">

<h1>creator-dig</h1>

**Everyone has the topic. Only you have the story.**

A free plugin for Reels, Shorts and TikTok. It interviews you, finds your angle, writes the script,<br>flags where viewers may drop off, and shows you how to say it.

[![CI](https://github.com/xudipta/creator-dig/actions/workflows/ci.yml/badge.svg?branch=main)](https://github.com/xudipta/creator-dig/actions/workflows/ci.yml)
[![Licence: MIT](https://img.shields.io/badge/licence-MIT-blue)](LICENSE)
[![Claude Code plugin](https://img.shields.io/badge/Claude_Code-plugin-d97757)](#quick-start)

[Quick start](#quick-start) · [Why creator-dig](#why-creator-dig) · [Skills](#skills) · [Privacy](#privacy) · [Contributing](#contributing)

<br>

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/images/workflow-dark.svg">
  <img src="docs/images/workflow-light.svg" width="880" alt="Animated workflow: dig interviews you, angle finds angles only you could make, script writes it, attention-check flags where viewers may drop off, and delivery shows you how to say each line.">
</picture>

<sub>The example creator and story are invented.</sub>

</div>

## Quick start

**In a browser:** open [claude.ai/plugins](https://claude.ai/plugins), choose **Add**, then **Add marketplace**, enter `xudipta/creator-dig` and install creator-dig.

**In Claude Code:**

```
/plugin marketplace add xudipta/creator-dig
/plugin install creator-dig@creator-dig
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
- **Works for products too.** It looks for the real moment behind your app or business, and stays inside your brand guide if you share one.
- **Ready to film alone.** Scripts come with timings and shots you can do on a phone.
- **Honest about attention.** It marks where viewers may leave and why, with no virality scores or promises.

## Skills

Use the whole workflow, or start at any step. Bring notes to `angle`, or a finished draft to `attention-check`.

| Skill | Ask it | You get |
|---|---|---|
| [`dig`](plugins/creator-dig/skills/dig/SKILL.md) | "Help me make a reel about..." | An interview, then a finished script |
| [`angle`](plugins/creator-dig/skills/angle/SKILL.md) | "Here are my notes, find me an angle" | Up to three angles only you could make |
| [`script`](plugins/creator-dig/skills/script/SKILL.md) | "Turn this story into a 30 second script" | Hook, tension, payoff and what to show |
| [`attention-check`](plugins/creator-dig/skills/attention-check/SKILL.md) | "Where will people drop off in this?" | The weak lines, with better ones |
| [`delivery`](plugins/creator-dig/skills/delivery/SKILL.md) | "I sound flat when I read this" | How each line should feel and sound |

The skills use the open Agent Skills format. So far they have only been tested in Claude Code.

## creator-studio

A second, optional plugin for businesses. Its [`brand`](plugins/creator-studio/skills/brand/SKILL.md) skill builds a brand kit from your website or a short interview, asks how you know each claim is true, and gives you a one-page card to paste into any chat. creator-dig then writes inside it.

```
/plugin install creator-studio@creator-dig
```

Voice, music and video are planned next. See the [creator-studio README](plugins/creator-studio/README.md).

## Privacy

The plugins have no server and collect nothing. Your answers stay in your conversation with your AI tool.

## Contributing

Ideas and bug reports are welcome, and you don't need to be a developer. See [`CONTRIBUTING.md`](CONTRIBUTING.md), and please don't post private stories or real client details.

[`archive/`](archive/) holds an earlier video-making pipeline, kept for reference.

## Licence

Released under the [MIT licence](LICENSE).
