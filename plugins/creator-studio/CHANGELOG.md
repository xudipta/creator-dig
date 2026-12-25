# Changelog

## 0.4.0

- `brand` can now try your app or website as a new customer, with your permission. It tells you which claims held up, what is worth filming, and what to keep off camera.
- The brand card and script check show those notes, and `video` uses them

## 0.3.0

- The `video` skill can now show real screen recordings of an app or website, with a caption
- It stops on missing or unsupported recordings, and on ones that are too short for the scene

## 0.2.0

- New `video` skill: turns a script and your brand kit into a silent vertical video with animated text, staged chats and a logo ending
- It stops on text that is too long or too quick to read, poor contrast, unlabelled staged chats, and anything your brand kit doesn't allow
- The brand kit can now hold video colours and a font

Video needs a tool that can run commands, such as Claude Code, plus Node 22.19 or newer and FFmpeg. It is made with HyperFrames, which is free and open source.

## 0.1.0

First version.

- `brand` builds a brand kit from your website, a guide or a short interview, and asks how you know each claim is true
- It makes a one-page brand card you can paste into any chat, including with creator-dig
- It checks scripts for words to avoid, claims you can't back up yet and numbers with no source

Tested in Claude Code only.
