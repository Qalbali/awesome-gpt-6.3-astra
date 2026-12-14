# A 64 KiB demo in ARM assembly — how it was made

By [@0x00B1](https://x.com/0x00B1) · [original post](https://x.com/0x00B1/status/2131492760255369600) · 563K views on X · The author does research at OpenAI, per their X bio
A reference written from the author's own post; not the author's tutorial.

## The idea
A demoscene-style piece, picture and sound, that fits in 64 KiB and is written entirely in ARM assembly for an M5, Apple's chip. The hook: an OpenAI researcher calling it “the first model that writes better assembly than me”.

## What it's built with
- GPT‑6.3 Astra
- ARM assembly, targeting an M5
- The post names no assembler, agent or other tool.

## How the author made it
The post says little about how. In the author's words it was a “one-shot 64KiB demo written entirely in ARM assembly for an M5”, meaning written in one go. There is no prompt, build step or time, and nothing on how the picture and sound were made.

## Make one like it on Flowith
- Code: Codex with GPT‑6.3 Astra, on its own Mac in the cloud, writes the assembly, builds and runs it in the terminal, and checks the program stays under 64 KiB.
- Every result lands on one Flowith canvas, ready for the next step.

```text
Using GPT‑6.3 Astra, make a demoscene piece like @0x00B1's 64 KiB ARM assembly demo: real-time visuals, sound made by the code, and the whole program written in ARM assembly under 64 KiB. Make it about: [your subject]. Target an Apple Silicon Mac; use only what macOS needs to open a window and play audio.
```
