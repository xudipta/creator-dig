# creator-studio

Your brand in one place, so every video says true things in the same voice. It pairs with [creator-dig](../creator-dig/README.md), which finds the story and writes the script.

## Use it

- "Make a brand kit for my bakery, here's our website"
- "What can we honestly claim about our app?"
- "Try our app like a new customer. What should we film?"
- "Check this script against our brand"
- "Turn this script into an animated reel"

| Skill | What it does |
|---|---|
| `brand` | Builds your brand kit, asks for proof of each claim, tries your app or website if you say yes, and checks scripts against it |
| `video` | Turns a script into a silent, animated vertical video in your colours, with screen recordings of your product if you have them |

## Install

**In a browser:** open [claude.ai/plugins](https://claude.ai/plugins), choose **Add**, then **Add marketplace**, enter `xudipta/creator-dig` and install creator-studio.

**In Claude Code:**

```
/plugin marketplace add xudipta/creator-dig
/plugin install creator-studio@creator-dig
```

To update, see the [main README](../../README.md#update).

## Good to know

- Your brand details stay in your own project or chat. They are never stored in the plugin.
- A claim without proof goes on a "not yet" list and stays out of your scripts.
- The check catches words and numbers. It can't tell whether a sentence is misleading, so read the script too.
- Videos have no voice or music yet. Voice is planned next.
- `video` needs a tool that can run commands, such as Claude Code, plus Node 22.19 or newer and [FFmpeg](https://ffmpeg.org). It uses [HyperFrames](https://github.com/heygen-com/hyperframes) (Apache 2.0), which it downloads on first use.
- It never posts anything. Every video is a draft until you approve it.
- So far it has only been tested in Claude Code.

## Licence

MIT. See `LICENSE`.
