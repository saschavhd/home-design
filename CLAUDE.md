# Working on this house design

`house.json` is the only source for both the 2D plans and the 3D walkthrough. README.md explains the format and the version rules.

- Make every design change in `house.json`, whether it was asked for in 2D or in 3D. Never hardcode a position in `src/`, and never edit `plans/*.svg`.
- After a change: reread `notes` and `labels` in `house.json`, run `npm run build` and `npm run check`, and look at both `plans.html` and `index.html`.
- A new kind of furniture needs a model in `MODELS` in `src/walk.js`. Without one it shows as a plain box. 2D draws a labelled box unless `SHAPES` in `src/plan.js` has a shape.
- Try-outs go on a `draft/...` branch. Only an approved design goes to `main`, with a new version, a changelog entry and a tag.
- After every push to a draft, update the private preview (below), so the draft can be judged in 3D and 2D before it is approved.
- Read `docs/brief.md` before changing the layout, and record new decisions there.
- Do not add an address or exact location: this repository may become public.
- Reference photos and other people's files go in `originals/`, which Git ignores. Draw textures and shapes in code instead of using those files.

## Private preview of a draft

One private Claude page, titled "House design preview", shows the current draft at a link that never changes. It does not follow the branch by itself: whoever changes the draft republishes it. An open page then reloads with the new version.

1. Commit the draft. Then, from a checkout that has `scripts/preview.mjs`: `node scripts/preview.mjs <branch> <empty folder>`. The branch itself does not need the script.
2. Find the page by its title in the list of artifacts (or ask its owner for the link), and republish every file the script printed to that same page: mode `replace`, label `<version> <commit>`. Do not create a second page, and do not put its link in this repository.
3. Open it and check that the bar at the top names your draft, and that both 3D and 2D show.

- The page shows one draft at a time. If it shows another draft that is still waiting for approval, ask before replacing it.
- After a design is approved, or a draft is dropped, publish `origin/main` to it. The bar then says that it shows the official design.
- The preview has no `.glb` download; the official site does.
