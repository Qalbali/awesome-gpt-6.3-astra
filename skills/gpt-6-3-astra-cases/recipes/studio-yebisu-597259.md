# A 19-shot film rendered in C++ — how it was made

By [@studio_yebisu](https://x.com/studio_yebisu) · [original post](https://x.com/studio_yebisu/status/2131579293029597259) · 501K views on X
A reference written from the author's own post; not the author's tutorial.

## The idea
A short film of rice terraces, koi, wind chimes and fireflies, rendered by C++ code with no filmed footage. The hook is the author's challenge: “もう Three.jsの時代は終わり” (the Three.js era is over) and “時代はC++” (now it's C++). The post is in Japanese; the translations are ours.

## What it's built with
- GPT‑6.3 Astra
- C++ (“これ、C++”, this is C++)
- The post names no other tool, app or agent.

## How the author made it
1. No camera footage: “実写素材ゼロ” (zero live-action material).
2. Time, as the author gives it: “工程は約1時間7分” (about 1 hour 7 minutes of work).
3. Scale: “全19カットで約3,240万ポリゴン” (19 cuts, about 32.4 million polygons in all).
4. The post doesn't say how the frames were rendered or edited, whether there is sound, or what the prompt was.

## Make one like it on Flowith
- Shot plan: lay out the cuts on Storyboard first.
- Code: Codex with GPT‑6.3 Astra, on its own Mac in the cloud, writes the C++ scenes and renderer, compiles them, and renders each cut to frames in the terminal.
- Edit: ffmpeg on the same Mac turns the frames into shots and joins them into one film.
- Every result lands on one Flowith canvas, ready for the next step.

```text
Using GPT‑6.3 Astra, make a short film like @studio_yebisu's C++ piece: about 19 cuts of detailed nature scenes, tens of millions of polygons, every frame rendered by your own C++ code. Make it about: [your subject]. No filmed footage or external assets; render frames in C++ and join them with ffmpeg.
```
