# creator-studio

Your brand in one place, so every video says true things in the same voice. It pairs with [creator-dig](../creator-dig/README.md), which finds the story and writes the script.

## Use it

- "Make a brand kit for my bakery, here's our website"
- "What can we honestly claim about our app?"
- "Check this script against our brand"

| Skill | What it does |
|---|---|
| `brand` | Builds your brand kit, asks for proof of each claim, and checks scripts against it |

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
- Voice, music and video are planned next. They are not here yet.
- So far it has only been tested in Claude Code.

## Licence

MIT. See `LICENSE`.
