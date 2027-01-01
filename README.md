# Home design

The floor plans (2D) and the walkthrough (3D) of the house, always at the same version. Both are drawn from one file, [`house.json`](house.json), so a change there shows up in both.

| Ground floor | First floor |
|---|---|
| ![Ground floor](plans/ground.svg) | ![First floor](plans/first.svg) |

Also: [attic](plans/attic.svg), [section](plans/section.svg), [bathroom](plans/bathroom.svg), [site](plans/site.svg). What changed per version is in [CHANGELOG.md](CHANGELOG.md); wishes, decisions and open questions are in [docs/brief.md](docs/brief.md).

## Look at it

Online: [3D walkthrough](https://saschavhd.github.io/home-design/) and [2D plans](https://saschavhd.github.io/home-design/plans.html). They follow `main`.

On your own computer:

```
npm start
```

Then open http://localhost:8000 for the walkthrough, or http://localhost:8000/plans.html for the plans. Opening the files directly does not work, because browsers block that. The walkthrough has a button that downloads the model as a `.glb` file for Blender.

## Change something

1. Edit `house.json`. Everything is in metres, measured from the garden-left outside corner: `x` to the right, `y` toward the street. A `rect` is `[x, y, width, depth]`.
   The plot and its surroundings are under `site`, in the same coordinates: `plan` holds what the subdivision plan shows, `rules` holds the building limits, `planned` what we decided (driveway, path, garden hedges), and `imagined` what is made up (terrace, trees). `north.gardenFaces` is the true bearing of the garden side.
   A window with `"optional": { "id", "name", "show" }` gets its own switch in 3D and a dashed outline on the plan. `show` says whether it starts visible.
2. Run `npm run build` to redraw the files in `plans/`.
3. Run `npm run check`. It reports furniture in walls, overlaps, stairs that miss their opening, and plans that are out of date. GitHub runs the same check on every push.

Do not edit `plans/*.svg` or a downloaded `.glb` by hand: the next build overwrites the first, and nothing reads the second. Areas and the blue distances are calculated, so they follow by themselves. The text under `notes` in `house.json` does not, so reread it after a change.

The sliders and switches in the walkthrough only change what you see there. To keep a value, put it in `house.json`.

## Versions

- **Official:** `main`. Each approved design gets a Git tag such as `v18`, equal to `version` in `house.json`, with an entry in the changelog. GitHub adds the tag when the new version reaches `main`.
- **Draft:** a branch such as `draft/bigger-office`, with a version such as `v19-bigger-office`. Merge it to make it official, or delete it.
- **Compare two versions:** `git diff v18 v19 -- house.json`
- **Before v18** the plans and the model were kept apart, outside this repository.

## Files

| | |
|---|---|
| `house.json` | the house: rooms, doors, windows, stairs, roof, furniture, notes |
| `src/house.js` | reads it and calculates areas, stairs and roof for both views |
| `src/plan.js`, `plans.html` | 2D |
| `src/site.js` | the plot and its surroundings in 3D |
| `src/walk.js`, `index.html` | 3D, with one model per furniture type (`MODELS`) |
| `originals/` | reference photos and files from others, on your own computer only: Git ignores this folder |
| `vendor/three` | three.js 0.160.0 (MIT), included so old versions keep working |

These are design sketches, not construction drawings.
