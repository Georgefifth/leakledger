---
name: demo-video
description: Plan, record and check a hackathon demo video using ~/tools/demo-recorder (Remotion + React SVG + Playwright Live Capture + TTS + FFmpeg). Use in stage 6 alongside the demo-recorder skill.
---

## Always use `~/tools/demo-recorder` (Remotion Pipeline)

Load the `demo-recorder` skill (`skill` tool with `id: "demo-recorder"`) and render the Stage 6 video through `~/tools/demo-recorder/record-demo.js`:

```bash
node ~/tools/demo-recorder/record-demo.js planning/storyboard.json --facts=project/facts.json --check
node ~/tools/demo-recorder/record-demo.js planning/storyboard.json --facts=project/facts.json --bgm --out=submission/assets/demo.mp4
```

Do **not** use the bare `scripts/browser/record.mjs` script as your final video renderer — raw headless browser scrolls with no cursor, no visual choreography, and no Remotion scene structure produce messy, hard-to-follow videos.

## Rules for a Clean Remotion + Live Capture Video

1. **Always supply project-specific `diagram` and `exploded_parts`**:
   - In `problem_flow` scenes, always define `diagram: { nodes: [...], edges: [...] }` for this specific product.
   - In `exploded_view` scenes, always define `exploded_parts: [...]` for this specific architecture.
2. **Real Live Product Capture in `<PrototypeScene />`**:
   - Include at least 2 `real_footage_with_annotations` scenes with `live_capture: { url, actions }` that drive the real deployed app (`config.live_url`), with timed `animations` (`highlight` / `zoom`) that match the actual actions on screen.
3. **Satisfy `scripts/gate.py 6`**:
   - Write `demo/storyboard.md` with timed `| start | end | live/slide/title |` rows matching your video so `gate.py 6` verifies total duration (`<= video_max_seconds`), resolution (`>= 1280px` wide), and `>= 70%` live coverage.
4. **Frame-by-Frame Visual QA**:
   - Extract frames with `ffmpeg -y -i submission/assets/demo.mp4 -vf fps=1/10 evidence/demo-frames/f%02d.png` and inspect them with `read` to verify zero text truncation or layout collisions.
