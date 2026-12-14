# Garden House, a floor plan that opens into a 3D house — how it was made

By [@adrianabelarde](https://x.com/adrianabelarde) · [original post](https://x.com/adrianabelarde/status/2131606865507414464) · 994K views on X
A reference written from the author's own post; not the author's tutorial.

## The idea
An architectural piece that starts as a floor plan and opens into a 3D house: a cutaway, a walk through the rooms, and the outside at dusk. The hook is the author's claim that the model did it all in one go.

## What it's built with
- GPT‑6.3 Astra
- The post names nothing else, not even whether it is a web page, a 3D app or a rendered video.

## How the author made it
The whole post is “GPT-6.3 Astra one-shotted this btw”: one prompt, one result, by the author's account. There is no prompt, tool or time to report, so the Flowith steps below are one way to make something similar, not the author's method.

## Make one like it on Flowith
- House and views: Codex with GPT‑6.3 Astra, on its own Mac in the cloud, builds the house in Three.js or Blender, with the plan view, the cutaway and dusk lighting.
- Walk-through: Codex renders camera moves through the rooms and around the outside, and joins them with ffmpeg.
- Every result lands on one Flowith canvas, ready for the next step.

```text
Using GPT‑6.3 Astra, make an architectural piece like @adrianabelarde's Garden House: a floor plan that rises into a 3D house, a cutaway view, a walk through the interior, and the exterior at dusk. Make it about: [your subject]. Do it in one pass from this prompt, as Three.js in one HTML file or a Blender scene.
```
