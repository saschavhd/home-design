# Working on this house design

`house.json` is the only source for both the 2D plans and the 3D walkthrough. README.md explains the format and the version rules.

- Make every design change in `house.json`, whether it was asked for in 2D or in 3D. Never hardcode a position in `src/`, and never edit `plans/*.svg`.
- After a change: reread `notes` and `labels` in `house.json`, run `npm run build` and `npm run check`, and look at both `plans.html` and `index.html`.
- A new kind of furniture needs a model in `MODELS` in `src/walk.js`. Without one it shows as a plain box. 2D draws a labelled box unless `SHAPES` in `src/plan.js` has a shape.
- Try-outs go on a `draft/...` branch. Only an approved design goes to `main`, with a new version, a changelog entry and a tag.
- Read `docs/brief.md` before changing the layout, and record new decisions there.
- Do not add an address or exact location: this repository may become public.
- The plot plan and the building rules are long and private, so they are not in this repository. They sit in the shared project files, in `home-design/originals/plot-documents/`. Read only the `README.md` there: it sums up the rules and figures that matter and says when an original is worth opening. Never copy names, document references or coordinates from that folder into this repository.
- Reference photos and other people's files go in `originals/`, which Git ignores. Draw textures and shapes in code instead of using those files.
