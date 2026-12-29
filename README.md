# Agency Ecosystem

A local-first, interactive 3D workspace template for organizing your own AI-assisted work. Set up virtual offices on a map of Astana, define roles, manage task dependencies and review actual results from your authorized assistant.

**Start empty. Customize everything. Keep your work local.**

## [Open the live interactive demo](https://barri857.github.io/Agency-Ecosystem/)

Open the near-original map, click a numbered available-office marker, enter its empty interior, or click any Abu Dhabi Plaza building surface to inspect its 75-floor tower and fly into an empty floor, configure your own roles, and optionally create and accept a manually submitted fictional task result in the browser. No downloads, server, account, or payment required. The city uses original projected geometry, detailed landmark render functions, camera and painter-order logic, not a separately approximated set of boxes. Empty office interiors use source-derived 3D furnishing meshes. The Abu Dhabi tower inspection preserves the original WebGL geometry, context, camera controls and fly-through transition; when WebGL2 is unavailable it has a projected architectural model and the same 75-floor picker. WebGL2 enables GPU rendering; a software depth-buffer renderer draws those same meshes when WebGL2 is unavailable. Demo changes stay in browser storage; reset the sample whenever you like. Do not enter sensitive data. No AI agents, credentials, or external connections are exposed; use the local edition below for actual authorized work. The deployed static source is in the [gh-pages branch](https://github.com/barri857/Agency-Ecosystem/tree/gh-pages).

- 6,741 exact public render-list records using original geographic/architectural geometry and painter ordering, streets, green areas, water, trees and selected reference-informed silhouettes.
- 57 directly selectable empty office locations, 10 additional shared-location views, and a 75-floor tower selector. 42 source-derived empty furnishing layouts plus eight customizable neutral templates.
- User-defined offices, roles and tasks, with explicit approval gates and dependencies.
- A durable local task register, worker claims and leases, progress records, results and owner review.
- Provider-independent command-line bridge for a compatible AI assistant, with no paid service or background AI runtime bundled.

## Quick start

Requirements: Git, Node.js 20 or newer, and a modern browser. WebGL2 is optional for 3D interiors. A runtime Internet connection, npm package installation, external AI provider or API key is not required to use the local interface.

```sh
git clone https://github.com/barri857/Agency-Ecosystem.git
cd Agency-Ecosystem
node server.js
```

Open [http://127.0.0.1:8847](http://127.0.0.1:8847) in your browser. On Windows, you can also run **Open Agency Ecosystem.cmd**. Three.js is already bundled.

### Create your first office

1. Use a numbered available-office pin to enter its empty existing interior, or select a building and create a new unassigned office.
2. Choose a reusable suite layout, give the office a name, and add the desired role labels.
3. Open the office, place a task in its work queue, and set any upstream dependencies or required owner approval.
4. Complete the task manually, or assign it to an AI assistant that has authorized access to the local folder.

No personal offices, role assignments, tasks or activity records exist on a clean startup. The existing empty illustrated interior locations are available to configure. The interface does not imply any real association between an organization and a mapped property.

## Give it to your AI assistant

After cloning and launching the project, give a compatible local AI assistant access to the downloaded folder. As an example, ask it:

> Read README.md, AGENTS.md and ORCHESTRATION.md. Inspect the existing local workspace and create offices and roles for my business, keeping them in local state. Do only tasks I have actually authorized. Require approval for external messages, purchases and sensitive operations. Return evidence-backed results for my review, rather than inventing progress.

The local bridge supports task coordination:

```sh
node bridge.js ready
node bridge.js queue
node bridge.js task TASK_ID
```

Worker clients must follow [ORCHESTRATION.md](ORCHESTRATION.md) for claims, lease tokens, result packets, dependency checks, approval gates and owner acceptance. See [AGENTS.md](AGENTS.md) for the assistant contract.

The template **does not run, host or summon AI agents by itself**. A role is an assignment label; task events represent persisted records, not autonomous AI telemetry. Actual work requires a compatible assistant, a permitted operation, and independently supplied evidence.

## Local storage and security

The first workspace modification creates `.workspace/workspace.json`; this directory is excluded from Git. The application serves an exact static asset allowlist, not the workspace file. It binds only to the loopback address and checks Host and mutation origins.

- Keep personal records, authentication credentials, claim tokens and local runtime files out of public repositories.
- Back up runtime state separately and privately when appropriate.
- To use a different port, set `AGENCY_PORT` before starting the server and bridge.
- To store runtime state elsewhere, set `AGENCY_DATA_DIR` to a private folder. Use the same port and data directory for related commands.
- Do not expose this local server to the Internet or a shared network. Public hosting or multi-user use would require independent authentication, authorization and transport security.

## Development checks

```sh
node audit.js
node test.js
```

The audit checks the exact clean-release file allowlist, strict map/mesh schemas, private metadata exclusions, basic secret/path patterns and file hashes. Run it before creating a Git history, or on a fresh source-only export without `.git`. The functional test uses an isolated fictional workspace to exercise empty startup, static-file isolation, origin restrictions, office configuration, task approval/dependencies, claims, progress, result idempotency, owner acceptance and persistence.

If you maintain a separate private customization, do not copy its history or runtime database into a public release; see [PUBLIC-UPDATE.md](PUBLIC-UPDATE.md).

## Map, assets and license

The original application code is distributed under the [MIT License](LICENSE). Map data and bundled third-party material have their own licenses.

Geographic data: (c) [OpenStreetMap contributors](https://www.openstreetmap.org/copyright), derived database under [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/). Also contains modified Copernicus Sentinel data (2026), acknowledged in [DATA-NOTICE.md](DATA-NOTICE.md). Three.js 0.180.0 is bundled under its own [MIT notice](public/vendor/three/LICENSE).

The [public architecture source notes](ARCHITECTURE-SOURCES.md) document selected references and limitations. The city preserves public geometry and original architectural rendering logic with generic office markers and neutral labels; minor visual differences such as trees, shadows, and timing may remain. The city is a source-informed geographic visualization, not a survey, cadastral system, live map service or certified architectural model. Building heights, facade details and interiors are approximate; the reusable interiors are not actual surveyed floor plans. No original owner records, private documents, developer renders or proprietary reference photos are included.
