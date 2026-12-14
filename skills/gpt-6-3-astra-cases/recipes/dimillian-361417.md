# Afterlight, a global illumination demo in the browser — how it was made

By [@Dimillian](https://x.com/Dimillian) · [original post](https://x.com/Dimillian/status/2131676819099361417) · 1.28M views on X
A reference written from the author's own post; not the author's tutorial.

## The idea
Afterlight is a 3D scene you open in a web browser: an abandoned indoor pool, lit with global illumination (light that bounces between surfaces). The author calls it “probably the most impressive demo you can experience right in your browser”.

## What it's built with
- GPT‑6.3 Astra
- A web browser, where it runs. The post names no engine or library.

## How the author made it
1. The starting goal was narrow: “My initial goal was to make it implement a cleanroom version of global illumination”, that is, lighting code written from scratch.
2. Then the project grew: “but we went much further.”
3. The post links the live demo: https://afterlight-piscine-des-ormes.openai.chatgpt.site/

The post gives no prompts, time or cost.

## Make one like it on Flowith
- Code: Codex with GPT‑6.3 Astra, on a Mac in the cloud, writes the lighting and the scene as a web page and checks it in the browser there.
- Look: Nano Banana Pro or GPT Image 2.6 makes mood pictures of the place for Codex to match; anything on the canvas is material.
- Every result lands on one Flowith canvas, ready for the next step.

```text
Using GPT‑6.3 Astra, make a real-time 3D web demo like @Dimillian's Afterlight: write global illumination from scratch first, then build an atmospheric place around it, like an abandoned indoor pool. Make it about: [your subject]. One web page that runs in a normal browser, nothing to install.
```
