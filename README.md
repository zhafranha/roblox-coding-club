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
