# The Crystal Palace rebuilt in Blender — how it was made

By [@Dimillian](https://x.com/Dimillian) · [original post](https://x.com/Dimillian/status/2131468152685121921) · 846K views on X · The author works on Codex at OpenAI, per their X bio
A reference written from the author's own post; not the author's tutorial.

## The idea
London's Crystal Palace, the glass hall destroyed by fire in 1936, standing again as a Blender scene the model built. It was posted as a first demo of the model, with the author calling it “one of the most impressive Blender scenes I ever saw a model build”.

## What it's built with
- GPT‑6.3 Astra
- Blender
- The post doesn't say which app or agent drove Blender.

## How the author made it
1. It's framed as a first look at the model: “The first demo I want to show you is a reconstruction of the destroyed Crystal Palace in London.”
2. The model built the scene in Blender.
3. The author also calls it “a good demo for video and audio understanding for animations” but doesn't explain what the model watched or listened to, or how.
4. No prompt, time or steps are shared.

## Make one like it on Flowith
- 3D scene: Codex with GPT‑6.3 Astra, on its own Mac in the cloud, models, lights and renders the building in Blender, using historical pictures from the web as reference.
- Animation: Codex animates the camera in Blender and joins the rendered frames with ffmpeg.
- Sound: the post mentions audio; if your piece has music or narration, make it with Flowith's audio models and have Codex time the cut to it.
- Every result lands on one Flowith canvas, ready for the next step.

```text
Using GPT‑6.3 Astra, make a Blender reconstruction like @Dimillian's Crystal Palace: a lost landmark rebuilt from historical references, its structure and materials in detail, and an animated camera move through it. Make it about: [your subject]. Build it in Blender with Python; render the animation and check the frames before finishing.
```
