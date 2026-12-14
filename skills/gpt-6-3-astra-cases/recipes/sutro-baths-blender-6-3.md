# The Sutro Baths rebuilt in Blender — how it was made

By [@sharifshameem](https://x.com/sharifshameem), whose X bio says they make models at OpenAI · [original post](https://x.com/sharifshameem/status/2131470229683548483) · 2.39M views on X
A reference written from the author's own post; not the author's tutorial.

## The idea
A Blender scene of San Francisco's Sutro Baths, a bathhouse that “was destroyed in a fire in 1966 so there's almost no footage of it.” The hook is seeing a lost building again, rebuilt from old records.

## What it's built with
- GPT‑6.3 Astra
- Blender

## How the author made it
1. Research first: Astra “found historic building plans and hundreds of old photos to create this historically accurate scene”.
2. The author says it took two prompts: one asking it to recreate the baths, and one asking it to keep improving the scene until it looked photorealistic.
3. The result: “6.3 Astra recreated the original Sutro Baths in Blender.”

The post doesn't give the prompts' wording, the time taken, or how the model worked Blender.

## Make one like it on Flowith
- Research: Codex with GPT‑6.3 Astra, on a Mac in the cloud, searches the web for plans and old photos; your own scans or photos on the canvas count as material too.
- 3D: Codex builds the scene in Blender on the same Mac and renders it, then keeps refining until it looks like a photograph.
- Video: ffmpeg on the Mac joins the rendered frames into the final clip.
- Sound: music or a voice-over from the audio models on Flowith.
- Every result lands on one Flowith canvas, ready for the next step.

```text
Using GPT‑6.3 Astra, make a historical 3D reconstruction like @sharifshameem's Sutro Baths: find historic building plans and old photos first, rebuild the place in Blender from them, then keep improving it until it looks photorealistic. Make it about: [your subject]. Render a short video of the finished scene.
```
