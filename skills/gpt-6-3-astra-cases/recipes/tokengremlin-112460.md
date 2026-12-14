# An open-world racing game turned cyberpunk city — how it was made

By [@TokenGremlin](https://x.com/TokenGremlin) · [original post](https://x.com/TokenGremlin/status/2132062028676112460) · 196K views on X
A reference written from the author's own post; not the author's tutorial.

## The idea
A browser racing game inspired by Forza Horizon, then turned into a cyberpunk city mixed with nature, all in one HTML file. The hook is how much it holds for “two prompts”.

## What it's built with
- GPT‑6.3 Astra
- Python scripts the model wrote, to make Blender projects
- Blender
- Three.js and WebGPU
- The post names a “$200 Pro plan” but not the app or agent.

## How the author made it
1. Prompt one: “build an open-world racing game inspired by Forza Horizon”.
2. Prompt two: “transform the world into a dystopian cyberpunk metropolis where advanced technology coexists with nature”.
3. “Astra wrote Python scripts to generate 10 original Blender projects.” Each car “has over 112,000 triangles”, with interiors, mirrors and a driver whose arms follow the wheel by inverse kinematics.
4. “Vehicle physics run at 120 Hz.” Engine, rain, waterfall and train sounds “are synthesized in real time”.
5. “Zero external assets.” It runs on Three.js and WebGPU in one 9.99 MB HTML file; J starts a cinematic city tour.
6. Time and cost, as the author gives them: “1 hour and 2 minutes” and “3.6% of my $200 Pro plan quota”.

## Make one like it on Flowith
- Code: Codex with GPT‑6.3 Astra, on its own Mac in the cloud, writes the Three.js and WebGPU game into one HTML file and drives it in a browser to test it.
- 3D models: Codex writes Python scripts that build the cars, robots and city in Blender on the same Mac.
- Sound: Codex synthesizes the engine, rain and train sounds in code, as the original does, with no audio files.
- Every result lands on one Flowith canvas, ready for the next step.

```text
Using GPT‑6.3 Astra, make an open-world driving game like @TokenGremlin's cyberpunk racer: first a racing game, then a second prompt that restyles the whole world, with cars modeled by Python-scripted Blender, 120 Hz physics and sound synthesized in real time. Make it about: [your subject]. One HTML file on Three.js and WebGPU, zero external assets, a key for a cinematic tour.
```
