# Stage 6: Demo video (Remotion `demo-recorder` Engine)

Goal: render a 1080p30 technical presentation & live prototype demo video under the hackathon's time limit using `~/tools/demo-recorder` (Remotion + React SVG + Playwright Live Capture + Edge-TTS/GPT-SoVITS + sidechain-ducked BGM + FFmpeg).

Load the `demo-recorder` skill first (`skill` tool with `id: "demo-recorder"`). Do NOT use `scripts/browser/record.mjs` alone to dump a raw `.webm` browser scroll as the final video.

## Do

1. **Fact Validation Registry (`project/facts.json`)**:
   - Mirror the verified claims from `project/claims.md` into `project/facts.json` (`allowed_in_video: true`, `status: "verified"`, with concrete `evidence` paths) and include at least one explicit unverified/out-of-scope boundary (`status: "unverified"`, `allowed_in_video: false`) so `validate-facts.ts` passes.
2. **Custom SVG Assets & Data-Driven Remotion Storyboard (`planning/storyboard.json`)**:
   - Choose a `preset` in `planning/storyboard.json` that matches `design/direction.md` (`dark-premium`, `editorial`, `swiss`, `terminal`, `neo-brutal`, `playful`, `luxury`).
   - Create custom SVG schematics for the project (and copy them to `~/tools/demo-recorder/public/images/` if referenced as `images/<name>.svg`).
   - Author a cohesive 6–7 scene `planning/storyboard.json` combining visual explanation with real live product capture:
     - `opening_title` (`<OpeningScene />`): custom SVG schematic, 3 verified metric badges, and timed `animations` highlight.
     - `problem_flow` (`<ProblemScene />`): ALWAYS provide project-specific `diagram.nodes` (3–4 nodes) and `diagram.edges` (never omit `diagram`, or it will fall back to generic sensor nodes). Keep `animations[].text` concise (`<= 28` chars).
     - `exploded_view` or `engineering_concept` (`<ConceptScene />`): ALWAYS provide project-specific `exploded_parts` (4 layers) or `diagram` explaining the real architecture and sponsor tools.
     - 2 scenes of `real_footage_with_annotations` (`<PrototypeScene />`): set `live_capture: { url: "<live_url>", actions: [...] }` to drive the real deployed product via Playwright, paired with timed `animations` (`highlight` / `zoom`) and step sequence annotations.
     - `technical_validation` (`<ValidationScene />`): animated benchmark bars (`metrics`) from real measured results in `project/claims.md`, plus honest `limitations`.
     - `closing_summary` (`<ConclusionScene />`): summary badges and live URL.
3. **Validate & Render via `~/tools/demo-recorder`**:
   - Validate facts and schema first:
     `node ~/tools/demo-recorder/record-demo.js planning/storyboard.json --facts=project/facts.json --check`
   - Render the full 1080p30 H.264 MP4 with narration, synchronized captions, and sidechain-ducked BGM directly to `submission/assets/demo.mp4`:
     `node ~/tools/demo-recorder/record-demo.js planning/storyboard.json --facts=project/facts.json --bgm --out=submission/assets/demo.mp4`
4. **Mirror Timeline to `demo/storyboard.md` for Gate 6**:
   - Write `demo/storyboard.md` from `pipeline/templates/storyboard.md` matching the rendered video's scene start/end timestamps (mark live product/prototype scenes as `live` so at least 70% of the runtime is `live` and total duration is `<= video_max_seconds`).
5. **Visual Frame QA (`evidence/demo-frames/`)**:
   - Extract 7–8 frames across `submission/assets/demo.mp4`:
     `mkdir -p evidence/demo-frames && ffmpeg -y -i submission/assets/demo.mp4 -vf fps=1/10 evidence/demo-frames/f%02d.png`
   - Inspect the extracted frames using `read` to verify crisp SVG diagrams, real live Playwright capture inside `<PrototypeScene />`, zero clipped badges, and zero overlapping text. Fix and re-render if any visual defect appears.
   - Keep `human_approved_demo: yes` in `STATE.md`.

## Gate
`python3 scripts/gate.py 6`. Once it exits 0, immediately advance to Stage 7 without stopping.

## Stop if
The product cannot be captured doing its core flow in `live_capture`. Fix the product first.
