# Working on Manaíra Flat

This is a local 3D apartment editor. Keep the surveyed shell, proposed remodeling work and user edits separate. See the [README](README.md) for the tour and [prompt cookbook](docs/prompts.md) for example requests.

## Run and check

- From a new checkout, run `mise install`, `mise run setup`, then `mise run dev`. The [mise configuration](mise.toml) pins Node and provides npm tasks. No API keys are required.
- Run `mise run test` and `mise run build` after code changes. The equivalent commands are `npm test` and `npm run build`.
- Use `mise run preview` to check the built site. Also check `dist/Manaira.html` when changing asset paths, bundling or dependencies. Keep both builds usable without remote fonts, textures or services.
- Use `mise run preview-pages` for a local Cloudflare Pages check. The Pages build clears `dist/` and writes only the web viewer. Run `mise run build` afterward to regenerate the offline file. Keep the output path in [wrangler.jsonc](wrangler.jsonc) aligned with Vite and the [dashboard settings](README.md#deploy-to-cloudflare-pages). Keep [.node-version](.node-version) in sync with [mise.toml](mise.toml). The `deploy-pages` task publishes to Cloudflare.
- Keep private footage, IFC and USDZ files, local settings, dependencies and generated builds out of Git. The repository is public. Use rendered app screenshots in `previews/`.
- Use the GitHub CLI (`gh`) for GitHub access. Include full URLs when referencing issues or pull requests.

## Architecture

The browser loads [index.html](index.html) and [src/main.js](src/main.js) through Vite. The app uses ES modules, the DOM and Three.js. There is no framework or backend. Keep layout data serializable and independent of WebGL.

| File | Responsibility |
| --- | --- |
| [src/survey.json](src/survey.json) | Generated floor polygon, wall axes, openings, slab area and height. Treat this as the original measurement record. |
| [src/plan.js](src/plan.js) | Room bounds and viewpoints, wall adjustments, furniture catalog, presets, rotated footprints, collision checks and routes. This module runs in Node tests without a DOM. |
| [src/building.js](src/building.js) | Constructs the slab, ceiling, walls, windows, doors, balcony and fixed kitchen details. Selects full or cutaway walls by view and orbit angle. |
| [src/site.js](src/site.js) | Defines estimated plot boundaries, tower heights, visible layers and parking positions in local metres. Floor four is at Y = 0. The street is on +X and the balcony faces +Z. |
| [src/tower.js](src/tower.js) | Generates the residential wings, roof, circulation core and illustrative cutaways. Owns exterior cameras, sky and lighting. |
| [src/streetscape.js](src/streetscape.js) | Builds the open garage, entrance, lift lobby, streets, vehicles, greenery and neighboring blocks. Batches static primitives by geometry and material. |
| [src/materials.js](src/materials.js) | Generates canvas textures, caches geometries and materials, and provides primitive helpers. Avoid mutating a cached material for just one object. |
| [src/furniture.js](src/furniture.js) | Builds each piece in local coordinates. The scene and catalog thumbnails share this factory. |
| [src/nook.js](src/nook.js) | Builds the movable coffee station, dining accessories, inset sink, tiled backsplash and hanging shelf. |
| [src/studio.js](src/studio.js) | Models the office and gym furniture, equipment and fixed finishes. The mirror uses a live reflection on supported eye-level cameras and a plain surface for previews. |
| [src/viewer.js](src/viewer.js) | Owns the renderer, cameras, room clipping, lights, object picking, drag gestures, walking, avatar, selection outline and thumbnail rendering. |
| [src/main.js](src/main.js) | Handles `data-act` events, panels, active layout, selection, history, persistence and PNG export. |
| [src/style.css](src/style.css) | Defines the UI theme, responsive panels and touch controls. [public/logo.svg](public/logo.svg) is the brand mark and favicon. |
| [tools/portable.js](tools/portable.js) | Inlines the built JS module, stylesheet, logo and font. It assumes one module and one stylesheet. Recheck that assumption before splitting bundles. |

### Rental Market

The header toggles between the persistent editor and [the dashboard](src/market.js) using `#rental-market/<section>`. Keep the inactive editor inert and preserve the current camera, history and theme. [Market styles](src/market.css) reuse theme tokens. [rent.js](src/rent.js) owns property facts, comparable packages, scenario presets and income calculations. Run [rent tests](test/rent.test.js) and check both themes on narrow screens.

Append observed months to [research.json](src/research.json). The version 1 archive uses `period` and optional `published` in YYYY-MM, `reviewed` in YYYY-MM-DD, a matching FipeZAP PDF `report`, and `city` and `district` in BRL/m². Use null for a missing district observation. Optional fields are `sample`, `monthly`, `ytd`, `yearly`, `yield` and `growth` (neighborhood to annual percentage). Percentages use points. Check sources manually, preserve gaps and use [mergeArchive](src/research.js) to verify the update. Imports merge locally under `manaira-research-v1`. Never replace historical months with forecasts.

Keep the location at neighborhood and city level. Omit identifying URLs, plan details and identifying material from the repository, builds, screenshots and research exports. [The owner generator](tools/owner.js) is a separate manual, local-only step. Never run it from a build or deploy task.

### Building and surroundings

The viewer constructs a separate exterior scene on first use. Mode `-1` explores the site. The fourth-floor cutaway reuses the live flat and its active furniture. Other units use a simplified plan. In flat modes, `manaira-surroundings` controls a tinted background pass independently of layout history. Keep Plan isolated. Use `viewer.render()` for both display and export so the passes stay in sync.

Keep the street address, map links, coordinates, building signage and original photos out of the app and repository. Use [the site tests](test/site.test.js) to check layer visibility and bay clearance. Check the tower, street, floor four and garage in both themes, then compare the balcony with Surroundings on and off. For README screenshots also capture **Building → Tower** and **Building → Street** at their default camera positions.

### Edit lifecycle

1. `presets()` supplies the initial layouts. The browser restores `{ layouts, active }` from localStorage under `manaira-studio-1.1` when present. The viewer holds a reference to the active layout.
2. Call `startEdit()` once before a change, including the start of a continuous drag or slider gesture. Mutate the plain item data. Call `save()` when the edit finishes.
3. Use `viewer.refresh(index)` for transforms, `viewer.refresh(index, true)` for a changed finish, and `viewer.load(layout())` for structural changes such as adding or removing items. Selection uses array indices. Reconcile it after a reload.
4. The animation loop draws when `pending` is set. Mark the scene dirty if a new control changes rendering directly. Keep runtime Three.js objects out of history and storage.

Entering a preset name in a prompt targets the shipped defaults. A saved browser copy can mask a change to those defaults. Verify new presets in an isolated browser profile. Preserve user layouts and migrate old data when changing the schema. The first three layouts currently support restore, while copies support deletion. If adding a fourth preset, update the index check in `layouts()` and the restore logic, and account for saved copies at index 3.

## Common changes

### Change a color

- **Interface** — Start with `--accent` in [src/style.css](src/style.css), currently `#b4235a`. Hover, soft selection and focus colors derive from it. Pair filled buttons with white `--on-accent` labels and icons. Use `--ink` on pale controls. Check at least 4.5∶1 contrast for normal text on all button fills. The viewer reads the accent for the selection box on startup. Update the SVG stroke separately if the brand color changes.
- **Appearance** — The script in [index.html](index.html) resolves the theme before the viewer loads. [src/main.js](src/main.js) handles the System, Light and Dark picker and listens for device changes. Store `manaira-theme` outside layout state and undo history. Style both themes with the tokens in [src/style.css](src/style.css). Keep apartment lighting and material colors independent of the UI.
- **One layout** — Pass the color to the appropriate `item()` in `furnished(style)`. Light boho uses `boho`, Terracotta uses `clay`, and Existing flat uses `current`.
- **New pieces** — Set the default in `catalog`. An explicit color in a preset overrides that default. The editor swatches live in `colors` in [src/main.js](src/main.js).
- **Material** — Look for `cloth(c)`, `wood(c)` or fixed details in [src/furniture.js](src/furniture.js). A global texture change affects every piece using that texture.

### Light boho kitchen

`withNook()` in [src/plan.js](src/plan.js) applies the bright kitchen to Light boho. The layout's `nook` flag controls fixed finishes. Each original dining piece also carries its own `nook` flag for rendering and duplication. The freestanding coffee station is one catalog item. Keep its backing and shelves together when moving it. Preserve the kitchen window on wall 575.

`upgradeRooms()` checks the previous furniture against `kitchenItems()` and `diningItems(false)` before upgrading the first preset. Keep those baselines stable. Test the aisle, all three camera positions in `nookViews` and migration with [the kitchen tests](test/nook.test.js).

### Office and gym

The `studio` flag controls the fixed finishes and room name independently of the kitchen's `open` flag. In [src/plan.js](src/plan.js), `officeItems()` places editable pieces and `studioViews` holds the four camera stops. Preserve `originalBedroom()` as a migration baseline. Only the first two presets with unchanged legacy bedroom furniture upgrade automatically. For a custom bedroom, **Try office & gym on a copy** replaces items centered inside Bedroom 3 in a cloned layout.

Register new fitness equipment in `studioModels` and `catalog`. Use `mounted` for wall pieces and `floorCoverings` for walkable mats. Batch repeated static meshes inside a single item. Keep lights and reflectors outside those batches. Check [the studio tests](test/studio.test.js) and compare Entry, Desk, TV wall and Door after moving anything. Keep the original survey opening behind the wardrobe intact.

### Add a catalog object

1. Give it a stable key in `catalog`. Each tuple holds the label, width in metres, depth in metres, category and default hex finish. Height comes from the mesh. Categories and thumbnail entries are derived from the catalog.
2. Add a matching case in `furniture(o, preview)`. Build into `g` around the origin with the base at Y = 0. For boxes, `B(x, y, z, width, height, depth, material, radius)` uses center coordinates. Keep the footprint consistent with the catalog and make the main surface respond to `c`.
3. Add an `item(kind, x, z, degrees, color)` in `furnished()` only if the requested layout should include it by default. The helper converts degrees to radians. Stored rotations and camera yaw are radians. Uniform scale starts at 1.
4. Review `navigable()` for body and camera clearance. New items block both by default. Verify that low furniture, wall art and rugs behave appropriately.
5. Test adding, dragging, rotating, scaling, recoloring, duplicating, replacing, undoing and reloading. Check the thumbnail, plan footprint, room view and walking path.

### Change geometry or viewpoints

- Use metres. IFC X maps to world X and IFC Y maps to negative Z. World Y points up. Room bounds are `[minX, minZ, maxX, maxZ]` and spots are `[x, z, yaw]`. Keep the first room as Whole flat.
- `wallsFor(open)` applies the kitchen proposal to wall 191 and adds an inferred bathroom partition. Keep the scanned window and original opening available. Update the fixed counter geometry and navigation obstacle together if changing the pass-through.
- [tools/survey.py](tools/survey.py) recognizes this specific magicplan export. To compare a local original, run `mise run survey -- "/path/to/Apt Manaíra.ifc" > /tmp/manaira-survey.json` and `diff -u src/survey.json /tmp/manaira-survey.json`. New entity IDs, axes or placements require reviewing the extractor and wall-specific code.

## Verification

[The tests](test/plan.test.js) check geometry, reachability and click-to-walk paths for all shipped layouts. Add focused cases for new navigation rules. They cannot detect lighting, clipping, mobile overlap or broken thumbnails.

For visual changes, use Playwright MCP with a fresh profile. Check desktop and narrow screens, inspect the console and close with `browser_close`. For documentation screenshots use 1440 × 960, daytime lighting and the Light boho preset. Capture the initial view, then **Layouts** plus **Add furniture**, then **First person**. Move the pointer off controls and let thumbnails load before capture. For each view, keep Appearance on System and emulate both light and dark color schemes. Save each pair in `previews/` as `name.png` and `name-dark.png`. Keep the README picture sources and light fallback in sync.
