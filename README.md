<p align="center">
  <img src="docs/images/hero.svg" width="880" alt="creator-dig: everyone has the topic, only you have the story. A dig goes from the topic, past what anyone could say, down to a story only you can tell.">
</p>

<p align="center">
  <a href="https://github.com/xudipta/creator-wf/actions/workflows/ci.yml"><img src="https://github.com/xudipta/creator-wf/actions/workflows/ci.yml/badge.svg?branch=main" alt="CI status"></a>
  <a href="plugins/creator-dig/LICENSE"><img src="https://img.shields.io/badge/licence-MIT-14213d" alt="Licence: MIT"></a>
</p>

**creator-dig is a free plugin that interviews you before it writes your Reel, Short or TikTok script.** Most AI tools write from a topic, so you get what everyone else gets. This one asks for the moment, the cost and the odd detail first, then builds the script from your answers.

## See it work

<p align="center">
  <img src="docs/images/demo.svg" width="880" alt="Animated demo: a creator gives a vague answer about freelance pricing, creator-dig asks what really happened, and the bread bag story becomes a 30 second script.">
</p>

<sub>Shortened from a real run. The creator and the story are invented for this demo.</sub>

## Same topic, different opening

| | First lines of the script |
|---|---|
| **Plain AI prompt** | "If you charge by the hour, you get paid less for being good at your job." |
| **After the interview** | "A client once paid me in this. Cash. In a bread bag. And I said thank you." |

The first is decent advice that any freelancer could post. The second belongs to one person. The interview makes the difference.

## Why creators use it

- **It won't accept a vague answer.** Say "charge what you're worth" and it asks when that was true for you.
- **It rejects angles anyone could post.** Every idea has to pass an "only you" test.
- **It never invents your story.** No made-up numbers, results or quotes. Each script lists its key claims so you can check them.
- **You can film it alone, on a phone.** Every script comes with timings and simple shots.
- **It is honest about attention.** It marks where viewers may leave and why, with no virality scores or promises.

## What's inside

| Skill | Ask it something like | What you get |
|---|---|---|
| `dig` | "Help me make a reel about freelance pricing" | An interview, then a finished script |
| `angle` | "Here are my notes, find me an angle" | Three angles only you could make |
| `script` | "Write this story as a 30 second script" | Hook, tension, payoff and what to show |
| `attention-check` | "Where will people drop off in this?" | The weak lines, and better ones |
| `delivery` | "I sound flat when I read this" | How each line should feel and sound |

## Install

In Claude Code:

```
/plugin marketplace add xudipta/creator-wf
/plugin install creator-dig@creator-wf
```

Then say what you want to make a video about. Rough answers and voice dictation are fine.

The skills use the open Agent Skills format. So far they have only been tested in Claude Code.

## Your material stays yours

The plugin has no server, needs no extra account and collects nothing. Your answers stay in your conversation with your AI tool.

## In this repo

- [`plugins/creator-dig/`](plugins/creator-dig/) is the plugin, under the MIT licence
- [`CLAUDE.md`](CLAUDE.md) is the project brief and repo rules
- [`archive/`](archive/) is an earlier video-making pipeline, kept for reference
