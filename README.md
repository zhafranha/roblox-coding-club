# Roblox Coding Club

Static bilingual learning portal for browser practice and separate Studio work. English is the default. Progress is stored in this browser. Export a private backup before changing device or origin. Confirm import only after protecting any existing destination record.

From `portal/` use Node 24.16.0 and npm 11.16.0.

```sh
npm ci --ignore-scripts
npm exec -- playwright install chromium firefox webkit
npm run validate
npm run preview -- --host 127.0.0.1
```

Use the printed HTTP link under `/roblox-coding-club/#/`. Set `PORTAL_BASE` to the approved project path with both slashes before validation and preview. The browser cannot start the app by opening index.html directly.

Use `npm run dev -- --host 127.0.0.1` for editing. Keep synthetic browser fixtures and development examples local. Validation checks formatting, lint, bilingual content, unit tests, TypeScript, production output and browser tests. The production build runs no Luau.

Only reviewed paths in PUBLIC_SOURCE_ALLOWLIST.txt belong in this history. Keep unpublished curriculum outside Git. Stable IDs link translated course content to local progress. Release packaging additionally requires `node tools/check-release.ts` after validation. Version 1.0.0 includes 11 Week 1 lessons, 18 activities and five mission checks. Weeks 2–8 remain locked. Releases require manual approval. Only the validated contents of portal/dist may be served after authorization. Retain all four bundled notice files.

## Weekly Activities and Weekly Session

The four Student Home filters count lesson rows in course order. Use Left, Right, Home or End on the tabs. A partially completed lesson, saved worksheet text or a checked Studio step counts as in progress. Viewing a lesson alone earns no credit. The filter preference is local to the browser and separate from progress backups. If storage is unavailable, the selection lasts until the list unmounts.

The Week 1 overview and Student Home link to `#/schedule/week-01/weekly-session`. The optional `session` in week.json contains a student overview, objectives, preparation, tools, duration, agenda and next steps. Translate all prose in content/id.json. Reserve `weekly-session` for this route. Omit the field when there is no published session. The session adds no completion steps.

The locked Session Key is text only. Keep all drafts outside Git, content translations, public assets and builds. After the live session and explicit teacher approval, review both languages as a separate change. Include only approved student material, validate the exact source inventory and build, and obtain release authorization before publishing. There is no automatic unlock.
