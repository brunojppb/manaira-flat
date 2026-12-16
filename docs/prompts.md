# Prompt cookbook

[Back to the tour](../README.md) · [Architecture and implementation notes](../AGENTS.md)

First decide how long the change should last. For a quick experiment, choose **Layouts → Save a copy**, name the design and edit it in the browser. For a new object, a new tool, or a default that everyone sees, open this repository in your coding agent and use a prompt below.

## A reusable brief

> In **[layout and room]**, change **[object or control]** to **[finish, color, dimensions and position]**. Keep **[things that must stay]**. Apply this to **[one preset, all presets, or the catalog]**. Check **[specific camera view and walking route]**. Run the tests and build. Show the result from the same angle as before.

Choose a layout by name. **Light boho** has the built-in bench, **Terracotta** reverses the lounge, and **Existing flat** keeps the original kitchen opening. If you attach a photo, say which details to borrow and which measurements must stay fixed.

## Colors and finishes

### Change the controls

> Use #b4235a for the primary buttons and white for the text and icons. Keep the hover state dark enough for white text. Use a pale tint with dark labels on selected tabs. Check Present, Add furniture and Save layout on a phone and desktop. Keep the 3D furniture colors unchanged.

### Reupholster one sofa

> In Light boho only, change the living room sofa fabric to muted blue #6285A0. Keep the cushions, legs, rug and position. Leave the catalog default and the other two presets alone. Show the room in daylight and evening light.

### Change a material across the remodels

> In both open-kitchen layouts, give the living and dining room floor a lighter oak finish. Keep visible grain and a staggered plank pattern. Preserve the existing floor tile in the kitchen, bathrooms and laundry. Keep Existing flat unchanged. Compare the two floor finishes from the hallway.

## Furniture

### Try another gym layout

> Make a copy of Light boho. In Office & gym, put a pair of charcoal hex dumbbells and a coral kettlebell beside the mat. Keep the bike in front of the painted arches. Check all four viewpoints and leave space to roll the chair away from the desk.

### Extend the Gym catalog

> Add a freestanding adjustable bench to Gym, 115 × 44 cm with a seat height of 45 cm. Give it a steel frame, rubber feet and two rounded upholstered pads. The finish swatch should recolor both pads. Keep the presets unchanged. Test adding and resizing the bench, then confirm it blocks walking while the exercise mat stays walkable.

### Add another piece from the catalog

> Place a second cane chair near the writing desk in Bedroom 2 in Light boho. Match the first chair. Check that the wardrobe and the doorway remain accessible. If it doesn't fit, show me the clearance problem before shrinking anything.

### Create a new object

> Add a low walnut shoe bench to the Seating catalog. Make it 90 cm wide, 32 cm deep and 45 cm high, with four tapered legs and a woven lower shelf. Let the finish swatch recolor the frame. Give it a thumbnail and a matching plan footprint. Keep it out of the default layouts. Verify I can add, rotate, resize, duplicate and delete it, then undo and reload.

### Work from a reference image

> Use the attached photo for the weave, rounded back and proportions of a dining chair. Make a new catalog entry called Curved cane chair. Use a 45 × 50 cm footprint and a seat height of 46 cm. Retain the original chair as a separate option. Show both chairs beside the same dining table for comparison.

## Layouts and cameras

### Compare two kitchen ideas

> Create a fourth built-in layout called Sunday breakfast based on Light boho. Replace the rectangular table with a round one and keep two chairs. Preserve the kitchen window, sink, refrigerator and scanned exterior walls. Leave all three original presets and saved copies intact. Test restoring this new preset, saving a copy and walking from the living room into the kitchen.

### Match a photo angle

> Add a dining nook viewpoint facing the sink from the living room. Start at a 1.55 m eye height. Frame the whole table and the preserved window like the attached picture. Keep the existing Whole flat and room starting positions. Verify the new viewpoint is reachable and looks good on a narrow screen.

### Fix one awkward interaction

> In Third person, walk from the hall through the suite doorway and turn toward the bed. The camera jumps when it reaches the door frame. Reproduce that movement, smooth the camera transition, and keep the avatar and camera clear of walls. Check First person still follows the original path.

## Building and street

> In Garage, move the highlighted sample bay to the second space from the left in the rear row as seen from the gate. Keep 18 bays and move the camera target with the marker. Show the result from above and from the lift lobby.

> Use this balcony photo to adjust the nearby rooftops, distant towers and tree heights. Keep the fourth-floor elevation and all measured openings unchanged. Compare First person → Balcony in daylight and evening with Surroundings enabled. Keep the photo and all identifying details private.

## Review the result

- **Check scope.** A catalog default affects newly added pieces. A preset can supply its own color. A saved layout can retain an older value. Use a fresh browser profile to see shipped defaults without deleting your work.
- **Ask for a repeatable comparison.** Specify the room, view, lighting and screen size. For example, request the same daylight view of the kitchen at 1440 × 960 before and after.
- **Treat dimensions as design inputs.** Ask the agent to label estimates and report any clearance it cannot verify. Keep measured walls and proposed openings distinct.
- **Protect private materials.** Keep scans, videos and reference photos outside this public repository. Use screenshots of the rendered app for documentation.
