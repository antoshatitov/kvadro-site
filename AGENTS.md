# Prototype Instructions

Run the local server yourself and open the preview in the browser available to this environment. Do not give the user server-start instructions when you can run it.

Before making substantial visual changes, use the Product Design plugin's `get-context` skill when the visual source is unclear or no longer matches the current goal. When the user gives durable prototype-specific design feedback, preferences, or decisions, record them in `AGENTS.md`.

When implementing from a selected generated mock, treat that image as the source of truth for layout, component anatomy, density, spacing, color, typography, visible content, and hierarchy.

Build app UI in `src/`. Keep `.openai/hosting.json`, `worker/index.js`, `scripts/prepare-sites-build.mjs`, and `tests/sites-worker.test.mjs` intact so the same local prototype can be handed to Sites. Before a Sites handoff, run `npm run build` and `npm run test:sites`; the build must leave `dist/client/index.html`, `dist/server/index.js`, and `dist/.openai/hosting.json`.

## KVADRO
- Russian single-page studio site. The opening shot uses the modern light two-storey home, dark hipped roof, garage on the left, early autumn foliage, realistic twilight lighting and soft shadows from the supplied references.
- Keep the smooth passage through the opening front door into the interior, with a shortcut to services. Test portrait framing, touch controls and reduced motion.

## GitHub and Sites

- Use `origin` for `antoshatitov/kvadro-site`. For future site changes, commit the intended files in a topic branch, push to GitHub and open or update a pull request against `main`. Run the build and tests before pushing. Keep generated output, credentials and local environment files out of commits.
- The original private Sites history is kept on the local `sites/production` branch in the publishing checkout. It includes a superseded video with sound. Keep this branch private. Never push it or merge its history into public GitHub branches.
- For a Sites release, open the existing Site on its publishing branch with the Sites workflow. Integrate the reviewed GitHub changes into that branch, preserving its history and the existing project ID. The initial import shares no Git ancestor, so use a one-way merge from GitHub with `--allow-unrelated-histories` on first integration. Resolve differences against the approved release, then build, test and publish. Return to the GitHub development branch when finished. Preserve owner-only access unless the owner explicitly requests a change.
