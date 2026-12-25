---
name: video
description: Turns a finished short-form script and a brand kit into a vertical 9:16 video with animated text, staged chats, real screen recordings and a logo ending, for Reels, Shorts and TikTok. Use when someone has a script and wants the video, reel, short, motion graphic, app demo or animated ad made from it without filming.
---

# Video

This makes a silent, animated-text video from a script. It suits products, tips and announcements. If the story depends on a person's face or voice, say so: filming it will usually work better.

## What you need

- **A finished script.** If there is none, use the `script` or `dig` skill from creator-dig, or ask for one.
- **A brand kit** at `brand/brand.json`. If there is none, use the `brand` skill. It needs `look.video`, which holds the background, text and accent colours. Ask for them if they are missing, and don't guess a brand's colours.
- **A computer where you can run commands,** with Node 22.19 or newer and FFmpeg. In a chat without that, make the storyboard only, and say the video needs a tool such as Claude Code.

If FFmpeg is missing, ask before installing it.

## 1. Storyboard

A viewer reads this video, often with the sound off. So rewrite the script for the screen; don't paste the spoken lines in.

- One idea per scene, 12 words at most. Cut words before you add time.
- The first scene is also the thumbnail: the hook, readable at once. No logo opening.
- Change something every 2 to 4 seconds.
- End on the payoff, then one short next step.
- Aim for 15 to 30 seconds.

Save it as `videos/<short-name>/storyboard.json` in their project:

```json
{
  "title": "Yesterday's loaf",
  "scenes": [
    { "type": "line", "seconds": 3, "text": "This loaf got cheaper overnight.", "highlight": "cheaper" },
    { "type": "chat", "seconds": 6, "title": "Flat 4", "caption": "Every flat has this chat", "note": "Illustrative",
      "messages": [
        { "from": "Noor", "text": "Who's getting bread?" },
        { "from": "me", "text": "Yesterday's is half price", "typed": true }
      ] },
    { "type": "line", "seconds": 3, "text": "Yesterday's loaf. Still good.", "tone": "accent" },
    { "type": "end", "seconds": 3, "text": "Come by before it's toast.", "link": "crumbline.example" }
  ]
}
```

- `line` is big text. `chat` is a staged group chat of up to 4 messages. `end` shows the logo and a link.
- `screen` shows a real recording of an app or website. See below.
- `highlight` picks out words from the text, or from a chat or recording's caption. `tone: "accent"` fills the screen with the brand colour; use it for turns, not every scene.
- `image` adds a picture to a `line` or `end` scene. The path starts from the storyboard's folder. Use only images they own or gave you.
- In a chat, `from: "me"` sits on the right, and the brand's own name gets a brand border. `typed` shows the message being typed.
- `note` is small print. Every staged chat needs one, such as "Illustrative". Put the brand's disclaimers here too.

### Showing a real product

If the script is about an app or website, ask for a screen recording. The real thing is more convincing than a staged chat. If the brand kit has `tried`, film what is under `show` and leave out what is under `avoid`.

```
{ "type": "screen", "seconds": 4, "clip": "order.mp4", "from": 1.5, "focus": 100,
  "caption": "Order before you leave home", "note": "Real app, made-up order" }
```

- `clip` is an mp4, mov or webm file next to the storyboard. `from` is the second to start at.
- Only part of a tall phone screen fits. `focus` picks which part: 0 is the top, 100 the bottom.
- `caption` is required, up to 36 letters. Use one action per scene, 3 to 5 seconds each.

Ask them to record on a phone, held upright, with notifications off, large text, and made-up names. If you have a browser you can control and they agree, you can record a website yourself in a test account.

Watch the whole recording before using it. Look for real names, messages, codes, prices and claims, because the brand check can't read inside a recording. Leave out anything private or wrong. If you cut a wait or used made-up details, say so in the `note`.

Never stage a chat as a real customer, or show the product doing something it doesn't do.

Show them the storyboard as a simple table and get a yes before building.

## 2. Build and check

Run these yourself; don't ask them to.

```
node <skill folder>/scripts/video.mjs check <storyboard> <brand.json>
node <skill folder>/scripts/video.mjs build <storyboard> <brand.json> videos/<short-name>/project
```

The check stops on text that is too long or shown too briefly, colours that are hard to read, unlabelled chats, and words or numbers the brand kit doesn't allow. Fix the storyboard. Don't weaken the brand kit to get past it.

Then, inside the project folder:

```
npx -y hyperframes@0.10.72 check
npx -y hyperframes@0.10.72 snapshot --at <a time near the end of each scene, separated by commas>
```

The video is made with [HyperFrames](https://github.com/heygen-com/hyperframes), a free open source tool. The first run downloads it and a browser. Set `HYPERFRAMES_TELEMETRY=0` and `DO_NOT_TRACK=1` so it doesn't send usage data. Fix every error. Warnings about silence, or about splitting the file into parts, are expected.

**Look at every still.** Check for words cut off, a hard-to-read line, an awkward line break, and a first frame that works as a thumbnail. Show them the stills before the full render.

## 3. Render

```
npx -y hyperframes@0.10.72 render --output <short-name>.mp4
```

Tell them where the file is, how long it is, and that it has no sound. Suggest adding music in the app they post from, where it is licensed for them.

Then list what to check before posting: each claim, each note, and anything staged. Never post it for them. It is a draft until they say it's done.
