# Changelog

## v21-deeper-house

Draft.

- **Depth:** 9.00 m instead of 8.50 m. The front wall stays on the building line, so the house grows 0.50 m into the garden. The patio, the stone path and the start of the garden hedges move along.
- **Where it goes:** on both floors to the rooms on the garden side. The street side (office, hall, stairs, sitting area, children's rooms) keeps its sizes, so stairs, walls and pipes stay lined up between the floors.
- **Kitchen and dining:** +3.6 m². At least 1.11 m around the island (was 0.91 m), 0.50 m more worktop on the hob side, and more room between the table, the garden doors and the sofa. The window beside the table moves 0.25 m.
- **Storage:** +0.9 m², with room for a hot-water tank of 300 litres. The shelves on the left are 1.98 m instead of 2.16 m, those on the right 1.60 m instead of 1.50 m.
- **Bathroom:** +1.3 m². The basins move past the end of the hot tub, so the passage between them grows from 0.70 m to 0.98 m.
- **Parents:** +2.0 m². 0.90 m beside the bed on the garden side (was 0.55 m) and 1.27 m in front of the wardrobe (was 1.12 m).
- **Laundry:** +1.2 m² and a cupboard of 1.51 m instead of 1.01 m.
- **Roof:** same slope and eaves. The ridge is 21 cm higher, 9.68 m above the ground. The attic has 28.9 m² with 2 m of headroom or more (was 24.3 m²).
- **Path:** grass tiles instead of stone, except from the street to the front door. That part now runs right beside the driveway instead of straight to the door. Garden paths stay 41.7 m², of the 42.3 m² allowed.
- **Driveway:** two cars side by side on 5.00 × 7.50 m against the bike path, with a green strip under each car: 28.7 m² of paving instead of 36.5 m². Near the bike path it narrows to 4.00 m, and the opening in the hedge moves 1.00 m to the right. This needs an exception from the city.
- **Checks:** a note when more than one car stands in the front garden, and at most 50% of the front and side garden paved.
- **Drawings:** page height, 3D camera, inset map and several labels now follow the depth in `house.json`.

- **Optional windows:** the office window on the street side and the window behind the sofa can be switched on and off in 3D, under "Heights, windows, furniture". They start switched off, and are dashed on the plan.
- **Office:** a desk of 4.00 × 0.80 m over the full length of the left outside wall, under the window.
- **Hedges:** a hornbeam hedge of 2.00 × 0.30 m along the left and right side, from the front wall of the house to the end of the garden, 0.35 m from the plot line. Two imagined shrubs moved out of the way.

## v20

2026-12-30. The plot and its surroundings, lower storeys and new floors. The rooms keep their sizes. There is no v19: that number was only used for the draft of the floors.

- **Plot:** Lot 3 at its real size, with the building zone and the house on the front line of that zone, 3.00 m from both side boundaries.
- **North:** the garden faces 63° (east-north-east) instead of the 45° assumed so far, so the sun in 3D and the sun labels on the plans changed.
- **Surroundings:** street, bike path, hedges, fences, the neighbours' houses, Lots 1 and 2 and the land behind. All from the subdivision plan.
- **Driveway:** 4.00 m wide on the left, from the bike path to 1 m before the front wall, with an opening in the street hedge.
- **Stone path:** around the house, except at the terrace. 1.00 m wide in front and 0.80 m on the other sides.
- **Sitting area:** no rug, a rectangular wooden coffee table of 0.70 × 0.40 m instead of the round one, and a black cabinet with dark brown wooden doors (IKEA BESTÅ, 1.80 × 0.42 m) with the TV standing on it.
- **Heights:** storeys of 2.90 m instead of 3.00 m, ceilings of 2.50 m instead of 2.60 m, and the ground floor 10 cm above the ground. The kroonlijst stays under 6 m, measured from the public street side as the zoning plan asks. Steps of 19.3 cm to the first floor and 22.3 cm to the attic.
- **Attic hatch:** the opening is 2.71 m long instead of 2.36 m, for headroom on the first attic steps: at least 2.05 m, where the outer corner would have had 1.83 m. Two leaves of 2.26 m swing up, and the last 0.45 m is a thin fixed panel.
- **Rules:** the subdivision rules are under `site.rules`, and `npm run check` tests the house against them.
- **Imagined:** terrace, front path, trees, shrubs, and possible houses on Lots 1 and 2. Kept apart from the plan, and each can be switched off in 3D.
- **3D:** the garden doors are open, so you can walk through the garden and to the street.
- **2D:** a new site plan.
- **Dark tile everywhere:** the light tile in the hall, both WCs and the laundry becomes the dark 60 × 60 cm tile of the living area. So does the false wall in the shower.
- **Click PVC:** the striped wood floor in the office, bedrooms, landing, corridor and attic becomes click PVC, a bit darker and in one even tone.

## v18

2026-12-30. The first version in which the 2D plans and the 3D walkthrough share one source. The 2D plans catch up with everything that was already in the 3D model:

- **Attic stair:** the lowest turning steps run on to the street wall. Landing and corridor go from 9.5 to 9.1 m², the stairs from 2.7 to 3.1 m².
- **Attic:** a hatch in two leaves instead of railings, with the opening 2.36 m long. A window of 1.20 × 1.30 m in each side wall, two roof windows of 0.78 × 1.40 m on the garden slope, and a table tennis table. New 2D plan of the attic.
- **Dining:** the 2.80 m opening is a pair of garden doors, down to the floor. ÅLHULT table (1.70 × 0.80 m instead of 2.00 × 0.95 m) with six GRÖNSTA chairs.
- **Sitting:** Times Square sofa bed (3.25 × 1.56 m instead of 2.40 m) with a round 60 cm coffee table.
- **Laundry:** dryer on top of the washer, turned toward the room, with a low cupboard beside it. The window moved 1.00 m to the right.
- **Finishes (3D only):** dark 60 × 60 cm tile in the living area, kitchen, storage and bathroom; dark ash kitchen with a black worktop.

Small differences between the old drawings, settled here:

- Shower taps follow the 2D bathroom drawing; the 3D model had them 6 cm off.
- The hot tub is 1.40 × 1.40 m in both; the 3D model had 1.38 m.
- The ceiling upstairs is 2.60 m, as in the 3D model; the v17 section suggested 2.65 m.
