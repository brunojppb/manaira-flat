<p align="center">
  <img src="public/logo.svg" width="54" alt="">
</p>
<h1 align="center">Manaíra Flat</h1>
<p align="center">
  Explore a nine-storey tower, step inside a fourth-floor apartment, and compare two kitchen remodels.
</p>
<p align="center">
  <a href="#quick-start">Quick start</a> &nbsp;·&nbsp;
  <a href="#take-a-tour">Take a tour</a> &nbsp;·&nbsp;
  <a href="#rental-market">Rental Market</a> &nbsp;·&nbsp;
  <a href="#deploy-to-cloudflare-pages">Cloudflare Pages</a> &nbsp;·&nbsp;
  <a href="docs/prompts.md">Prompt cookbook</a> &nbsp;·&nbsp;
  <a href="AGENTS.md">Architecture</a>
</p>

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="previews/editor-dark.png">
  <source media="(prefers-color-scheme: light)" srcset="previews/editor.png">
  <img src="previews/editor.png" alt="Light boho in the 3D editor, with the layout picker on the left and the furniture catalog on the right" width="100%">
</picture>

**What changes if we open the kitchen wall and keep the window?** In **Light boho**, choose **Layouts → View dining nook**. Switch between **Table**, **Coffee station** and **Sink** to explore the new kitchen. Select **Existing flat** in Layouts to compare the original opening.

<table>
  <tr>
    <th>The whole flat</th>
    <th>The dining nook</th>
  </tr>
  <tr>
    <td width="50%">
      <picture>
        <source media="(prefers-color-scheme: dark)" srcset="previews/overview-dark.png">
        <source media="(prefers-color-scheme: light)" srcset="previews/overview.png">
        <img src="previews/overview.png" alt="Cutaway view of the furnished flat and balcony" width="100%">
      </picture>
    </td>
    <td width="50%">
      <picture>
        <source media="(prefers-color-scheme: dark)" srcset="previews/dining-dark.png">
        <source media="(prefers-color-scheme: light)" srcset="previews/dining.png">
        <img src="previews/dining.png" alt="View across the cane chairs toward the banquette, plant shelf and preserved kitchen window" width="100%">
      </picture>
    </td>
  </tr>
  <tr>
    <td align="center">Orbit the model or focus on one room.</td>
    <td align="center">Check the sightline at standing height.</td>
  </tr>
</table>

## Quick start

You need a browser with WebGL 2. The app runs locally with Three.js and Vite. There is no account, server database, or external asset service.

### Install the tools

On macOS with [Homebrew](https://brew.sh/), run the following once. Skip any tools you already have.

```sh
brew install git gh mise
gh auth login
```

On other systems, install [Git](https://git-scm.com/downloads), [GitHub CLI](https://cli.github.com/) and [mise](https://mise.jdx.dev/getting-started.html), then run `gh auth login`. GitHub CLI is only used here to fetch the project. If you already have a checkout, start inside it with `mise install`.

```sh
gh repo clone brunojppb/manaira-flat
cd manaira-flat
mise install
mise run setup
mise run dev
```

Open the URL printed by Vite, usually [localhost:5173](http://localhost:5173). If mise asks for trust, review [mise.toml](mise.toml) and run `mise trust` in this directory.

Mise selects Node.js 26.13.1 with npm. Setup runs `npm ci` against the lockfile. The optional survey task installs Python 3.14.2 on demand. The app already includes the processed floor plan.

<details>
<summary>Already using Node.js without mise?</summary>

Use the Node version pinned in [mise.toml](mise.toml). Run `npm ci` and `npm run dev`. The other commands below also accept their npm equivalents.

</details>

## Take a tour

### Rental Market

Open **Rental Market** in the header to explore asking rents in Manaíra, João Pessoa. **Flat studio** returns to your current view and layout.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="previews/market-dark.png">
  <source media="(prefers-color-scheme: light)" srcset="previews/market.png">
  <img src="previews/market.png" alt="Rental Market overview with monthly asking rents and neighborhood growth" width="100%">
</picture>

- **Overview** links observed months to the underlying reports. N/A marks missing neighborhood data. The averages describe advertisements and cannot establish this apartment’s fair rent.
- **Comparables** filters by inclusions, size or proximity. The median includes only packages with known condominium terms. Check availability and utility inclusions before using a listing.
- **Simulator** compares a proposed package with full occupancy at the reference rate. Public examples start from the package median. Expenses start at zero. Enter monthly IPTU, condominium and maintenance, a management percentage and an estimated value for yields. Annual net deducts twelve months of fixed expenses and management on collected income. Break-even uses gross receipts. Inputs stay in memory until reload.
- **Negotiation** separates contractual indexation, negotiated changes and review under Brazilian law.
- **Research & Sources** exports the monthly archive as JSON. To add a month, copy one entry in the exported file and update the period, review date, report and observed figures. Import the file locally. Identical entries are skipped and conflicting changes are rejected. Export a backup before clearing browser storage or changing browsers.

#### Local planning copy

The public website and the standard offline build contain public research and hypothetical scenarios. For private planning, keep a JSON file in a private directory outside the checkout. Use positive BRL numbers for `current`, `adjustment`, `conservative`, `target` and `ask`, dates in `DD/MM/YYYY` for `start` and `next`, and four dates in `steps` (month/year or day/month/year) for adjustment, research, discussion and signing.

After `mise run build`, run `node tools/owner.js /absolute/path/to/rent-plan.json`. Open the resulting `Manaira-owner.html` directly from disk. The command writes beside the JSON file and refuses to overwrite an existing copy. Both files contain plaintext financial details. Keep both private and never host or commit them. Research exports exclude this plan.

### Bright boho kitchen

The oak coffee cabinet carries its own shelves on a cream back panel, so the hallway stays open. In **3D view**, choose **Living & dining** to reposition the cabinet, espresso machine, kettle and shelves as a unit. Find another under **Add furniture → Kitchen → Coffee station**.

If you've edited the original Light boho kitchen or dining furniture, choose **Layouts → Try new kitchen on a copy**. The copy keeps the rest of your layout. Your original stays available alongside it.

### Office & gym

<table>
  <tr>
    <td width="50%">
      <picture>
        <source media="(prefers-color-scheme: dark)" srcset="previews/office-dark.png">
        <source media="(prefers-color-scheme: light)" srcset="previews/office.png">
        <img src="previews/office.png" alt="Cutaway of the office and gym, with a clear mat between the workstation and TV wall" width="100%">
      </picture>
    </td>
    <td width="50%">
      <picture>
        <source media="(prefers-color-scheme: dark)" srcset="previews/gym-dark.png">
        <source media="(prefers-color-scheme: light)" srcset="previews/gym.png">
        <img src="previews/gym.png" alt="Oak workstation and spin bike against the blush and ochre arches" width="100%">
      </picture>
    </td>
  </tr>
</table>

In **Light boho** or **Terracotta**, choose **Layouts → Explore office & gym**. Try **Entry**, **Desk**, **TV wall** and **Door** to see the room from four angles. Back in **3D view**, **Add furniture** opens the **Gym** category. Place a loaded rack or arrange individual kettlebells and pairs of dumbbells. Switch to **Office** for the workstation, chair and plant shelf.

**Existing flat** keeps Bedroom 3. If you've already edited that bedroom, choose **Try office & gym on a copy** to keep your changes. The proposed sage wardrobe covers a glazed opening in the survey. Move the wardrobe to inspect it before planning a built-in.

### From the street to the balcony

<table>
  <tr>
    <td width="50%">
      <picture>
        <source media="(prefers-color-scheme: dark)" srcset="previews/tower-dark.png">
        <source media="(prefers-color-scheme: light)" srcset="previews/tower.png">
        <img src="previews/tower.png" alt="Scale model of the tower and its street, with the fourth floor marked" width="100%">
      </picture>
    </td>
    <td width="50%">
      <picture>
        <source media="(prefers-color-scheme: dark)" srcset="previews/street-dark.png">
        <source media="(prefers-color-scheme: light)" srcset="previews/street.png">
        <img src="previews/street.png" alt="Street view looking up at the entrance, balconies and bedroom windows" width="100%">
      </picture>
    </td>
  </tr>
</table>

1. Choose **Building** and drag to orbit. Try **Street** for a view from the pavement or **Top view** for the plot from above.
2. Select **4 · Your flat** to peel away the upper floors. The street-side flat shows your current layout. Use the numbered buttons to compare levels, or **Tower** to put the roof back.
3. Choose **Garage** or **G**. Select **Lift lobby** or **Sample bay** to zoom in. Use **Fit to view** to return.
4. Choose **Enter flat** and turn on **Surroundings** (the trees switch). In 3D the building fades behind the flat. Choose **First person → Balcony** to look out over the neighborhood. Turn the switch off for the original view. The browser remembers this preference.

The tower has two flats per level above an open garage. The exterior, neighboring flats, 18 parking bays, highlighted space and streets are illustrative. Only the edited flat uses the surveyed interior. No map connection is needed.

### Apartment cameras

| View | How to use it |
| --- | --- |
| **3D view** | Drag empty space to orbit, Shift-drag to pan, and scroll or pinch to zoom. Use the fit button to recenter. |
| **Plan** | Pick a room label to isolate it. Choose **Whole flat** to return. |
| **First person** | Drag to look. Use WASD, arrow keys, touch controls, or tap a clear floor spot to walk there. |
| **Third person** | Follow a figure through the rooms and see how much space the furniture leaves. |
| **Seated** | Check the view from a 1.2 m eye height. |
| **Webcam** | Preview the reverse angle and click to toggle a silhouette. This is a simulation and never accesses the camera. |

### Appearance and lighting

Use **Appearance** (the half-filled circle in the header) to choose **System**, **Light**, or **Dark**. System follows your device as it changes. The browser remembers your preference across layouts.

The **sun or moon** controls the apartment lighting independently. Try a dark interface with daylight inside the flat to compare fabric colors. Use the camera button to save a PNG or **Present** to hide the controls. Press **Esc** to return.

### Try a design

1. In **Layouts**, choose **Existing flat**, **Light boho**, or **Terracotta**. Use **Save a copy** to name a variation.
2. Drag an object to move it. Select it to change the finish, scale, or angle. Select a rug first so you can drag it in 3D.
3. Use **Add furniture** to browse the catalog. **Details → All objects** also lists pieces hidden by cutaway walls.
4. Walk from the living room into the kitchen. Free placement allows overlaps, so check the doorways from both sides.

Edits stay in this browser at this address. Undo and redo last for the current session. A copied HTML file includes the starting designs. It does not carry saved edits to another device.

### Ask a coding agent for a change

> In Light boho, change the banquette upholstery to sage green #9BAC91. Keep the wood, chair frames, kitchen window and other layouts unchanged. Show the result from the dining nook in First person.

The [prompt cookbook](docs/prompts.md) covers new furniture, UI colors, materials, camera positions and layout variations. [AGENTS.md](AGENTS.md) maps each kind of change to the source files and checks.

## Build and verify

| Mise | npm | Result |
| --- | --- | --- |
| `mise run test` | `npm test` | Checks survey geometry, walking routes, floor visibility and parking layout. |
| `mise run build` | `npm run build` | Creates the static site in `dist/` and a single offline file at `dist/Manaira.html`. |
| `mise run preview` | `npm run preview` | Serves the most recent production build locally. |

**To share an offline walkthrough**, build once and open `dist/Manaira.html` in a WebGL 2 browser. The file includes the code, fonts, textures and model.

## Deploy to Cloudflare Pages

Run `mise run preview-pages` (or `npm run pages:dev`) to build and try the site at [localhost:8788](http://localhost:8788). Setup installs Wrangler locally. The preview needs no Cloudflare account.

### Automatic deployments from GitHub

In the [Cloudflare dashboard](https://dash.cloudflare.com/), open **Workers & Pages → Create application → Continue to Pages → Import an existing Git repository**. Select **brunojppb/manaira-flat** and use these [build settings](https://developers.cloudflare.com/pages/configuration/build-configuration/).

| Setting | Value |
| --- | --- |
| Project name | `manaira-flat` |
| Production branch | `main` |
| Framework preset | None |
| Root directory | Leave blank to use the repository root |
| Build command | `npm run build:pages` |
| Build output directory | `dist` |

Choose **Save and Deploy**. The [Pages build image](https://developers.cloudflare.com/pages/configuration/build-image/) reads the Node version from [.node-version](.node-version). No environment variables or API keys are needed. With [Git integration](https://developers.cloudflare.com/pages/get-started/git-integration/), pushes to `main` update production and other branches get previews by default.

**What gets published?** The Pages build clears `dist/` and writes the viewer, floor plan, starter layouts and public rental research. Layout edits and imported research stay in the browser and are separate for localhost, preview URLs and the production domain.

Both builds use `dist/`. After a Pages build, preview or deployment, run `npm run build` to regenerate `dist/Manaira.html` for offline use.

<details>
<summary>Manual deployment with Wrangler</summary>

For a new [Direct Upload](https://developers.cloudflare.com/pages/get-started/direct-upload/) project, run these commands from `main` after setup. Skip the project creation step if the project already exists. Cloudflare requires a new project if you later want to switch from Direct Upload to Git integration.

```sh
npx wrangler login
npx wrangler pages project create manaira-flat --production-branch main
mise run deploy-pages
```

`mise run deploy-pages` (or `npm run pages:deploy`) rebuilds and publishes the current checkout using [wrangler.jsonc](wrangler.jsonc). To build without publishing, use `mise run build-pages` or `npm run build:pages`.

</details>

## Where the measurements come from

The magicplan IFC4 export gives a **75.34 m² slab footprint** including walls, approximately **2.48 m** wall height, 24 wall axes, eight doors, seven windows and one kitchen opening. Both remodels widen the opening to 3.64 m. The viewer straightens the wall axes and joins small gaps.

The balcony and a missing kitchen-to-bathroom partition are estimates based on the walkthroughs. The furniture, finishes, camera positions and outside scenery are illustrative. Verify dimensions and construction feasibility on site. The repository contains the [derived survey](src/survey.json) and rendered previews. The raw scans and personal footage stay outside the repository.
