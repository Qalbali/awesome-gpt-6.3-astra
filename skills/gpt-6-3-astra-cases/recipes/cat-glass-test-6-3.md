# A cat pushes a glass off the table — how it was made

By [@gabrielchua](https://x.com/gabrielchua), whose X bio says they are a DX engineer at OpenAI · [original post](https://x.com/gabrielchua/status/2131479019971555620) · 125K views on X
A reference written from the author's own post; not the author's tutorial.

## The idea
A short animated clip of a cat pushing a glass of water off a table, offered as a new test for models in place of the familiar “pelican on a bicycle” drawing test. The hook is the swap itself: “Bye bye pelican on a bicycle”.

## What it's built with
- GPT‑6.3 Astra. The post names no other tools and doesn't say how the clip was rendered.

## How the author made it
The post says little: it notes that “GPT-6.3 Astra can now natively perceive audio and video.”, and the author “asked for a cat pushing a glass of water off the table.” It gives no prompt wording, tools or time.

## Make one like it on Flowith
- Animation: Codex with GPT‑6.3 Astra, on a Mac in the cloud, builds the scene in code or Blender, animates the push and the fall, and renders the clip with ffmpeg.
- Filmed look: Veo 3.1 makes the clip with sound; Kling 4.0 and Seedance 2.5 also make short clips.
- Every result lands on one Flowith canvas, ready for the next step.

```text
Using GPT‑6.3 Astra, make a short animated test clip like @gabrielchua's cat-and-glass test: a cat, a glass of water and a table, with the cat pushing the glass off the edge. Make it about: [your subject]. Have the model build, animate and render the whole clip itself.
```
