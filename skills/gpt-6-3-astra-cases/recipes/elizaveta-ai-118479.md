# A dog that disappears when you pause — how it was made

By [@Elizaveta_ai](https://x.com/Elizaveta_ai), whose post doesn't say who made the video · [original post](https://x.com/Elizaveta_ai/status/2131841074440118479) · 6.57M views on X
A reference written from the author's own post; not the author's tutorial.

## The idea
A short video of a field of coloured dashes in which a dog shows only while the picture moves. The hook is the post's instruction: “Pause the video. The dog disappears”. A paused frame shows only dashes.

## What it's built with
- GPT‑6.3 Astra, per the post. No other tools are named.

## How the author made it
The post says too little to tell: only “GPT-6.3 Astra shotted this viral optical illusion.” It gives no prompt, tools or code, and doesn't say who prompted it.

## Make one like it on Flowith
- Code: Codex with GPT‑6.3 Astra, on a Mac in the cloud, writes a program that draws every frame (for example, dashes inside the dog's shape drift together while the rest are reshuffled each frame), then joins the frames into an MP4 with ffmpeg.
- Hidden shape: Nano Banana Pro or GPT Image 2.6 makes a clean silhouette of your subject for the code to hide.
- Every result lands on one Flowith canvas, ready for the next step.

```text
Using GPT‑6.3 Astra, make a motion illusion video like @Elizaveta_ai's disappearing dog: a full frame of coloured dashes, a figure that shows only while the frames move, and no single frame that gives it away. Make it about: [your subject]. Write it as code that renders the frames, then export one short MP4 with ffmpeg.
```
