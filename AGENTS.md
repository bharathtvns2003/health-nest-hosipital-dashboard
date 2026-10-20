<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

# Project conventions

These rules apply to every module (`doctor`, `nurse`, `frontdesk`, `admin`) and to all generated code. Reference implementations: the doctor Schedule page (`src/features/doctor/schedule/`, with save + local edits) and the doctor Dashboard (`src/features/doctor/dashboard/`, read-only data, filters, chart). Copy their shape when adding a page.

## Folder layout

```
src/
  app/<module>/(workspace)/layout.tsx   module frame (sidebar, theme); stays mounted across pages
  app/<module>/(workspace)/<page>/page.tsx  route only: renders the feature, nothing else
  app/<module>/(auth)/…                 module pages without the frame (sign-in, welcome)
  app/api/<module>/<resource>/route.ts  mock API handlers (until the backend exists)
  features/<module>/<feature>/
    <Feature>.tsx                       page UI ("use client" if it uses the hook)
    <Feature>.module.scss               page styles
    <feature>.logic.ts                  ALL non-UI code for the feature (see below)
    index.ts                            public export: export { <Feature> } from "./<Feature>";
    components/<Name>/                  subparts used ONLY by this feature
      <Name>.tsx
      <Name>.module.scss
  components/<Name>/                    shared across modules (Toast, LogoMark, …)
  components/<module>/<Name>/           shared by 2+ features of one module (DoctorLayout, DoctorHeader, …)
  config/<module>/<feature>.config.ts   every literal the feature displays or tunes
  config/<module>/endpoints.config.ts   the module's API paths (e.g. DOCTOR_ENDPOINTS)
  config/<module>/routes.config.ts      the module's page URLs (e.g. DOCTOR_ROUTES); link with these, never a literal path
  constants/endpoints.ts                endpoints shared across modules only
  utils/<topic>.utils.ts                logic shared across features (dates, strings, api, store)
styles/abstracts/                       design tokens, functions, mixins
```

Example: `/doctor/schedule` → `app/doctor/(workspace)/schedule/page.tsx` → `features/doctor/schedule/Schedule.tsx`. Folders in parentheses are route groups and don't appear in the URL.

## Rules

1. **Pages are thin.** `app/**/page.tsx` imports the feature from `@/features/<module>/<feature>` and renders it. No logic, markup or styles there.
2. **One logic file per feature: `<feature>.logic.ts`.** It holds the feature's types, pure functions, Redux actions, reducer, saga and a `use<Feature>()` hook that returns everything the UI needs. Name it `.logic.ts`, never `<feature>.ts`: on macOS `schedule.ts` and `Schedule.tsx` collide.
3. **UI files are UI only.** `.tsx` files render and wire callbacks. They do not call APIs, build Redux actions, or hold business logic. Small UI-only state such as "which tab is open" can live in the hook.
4. **Subparts are presentational.** Components under `features/**/components/` get data and callbacks through props. They may import config and `import type` from `../../<feature>.logic`, but not the store or the API.
5. **Promote components on second use only.** A component starts inside its feature. When a second feature of the same module needs it, move it to `components/<module>/<Name>/`. When another module needs it, move it to `components/<Name>/`. Never create a shared component "just in case".
6. **One folder per component.** `<Name>/<Name>.tsx` + `<Name>/<Name>.module.scss`. No `index.ts` barrels inside component folders; import the file directly (`./components/DayTabs/DayTabs`). Only the feature root has an `index.ts`.
7. **No hardcoded values in features or components.** Labels, headings, messages, option lists, formats, durations, nav items and placeholder data go in `config/<module>/<feature>.config.ts` (export a `<FEATURE>_CONFIG` object `as const`). Enumerations that drive types (e.g. `SLOT_STATUSES`) also live in config, and the logic file derives the type from them.
8. **Endpoints are module-based.** Module APIs go in `config/<module>/endpoints.config.ts`, built from `MODULES.<module>.basePath`. Only cross-module endpoints go in `constants/endpoints.ts`.
9. **No inline styles.** Never use `style={…}` in `.tsx`. The one allowed exception: a single CSS custom property for a value only known at runtime, e.g. `style={{ "--bar-height": `${h}%` }}`, consumed in SCSS.
10. **SCSS uses tokens only.** Every file starts with `@use "abstracts" as *;`. Use `$color-*` variables, `spacing()`, `font-size()`, `font-weight()`, `line-height()`, `letter-spacing()`, `radius()`, `shadow()`, `duration()`, `easing()`, `z()`, `alpha()`, layout variables (`$border-width`, `$content-max-width`, `$aside-width`, `$breakpoints` via `respond-to()`) and mixins (`panel`, `brand-gradient`, `button-*`, …). No raw hex, px or rem values; if a token is missing, add it to `styles/abstracts` first.
11. **Shared logic goes in `utils/`.** Anything used by more than one feature (date formatting, initials, API client, store helpers) belongs in `utils/<topic>.utils.ts`, not in a feature.
12. **State management is Redux + redux-saga, defined in the feature.** Build actions/reducers/sagas with `createAction`, `createAsyncActions`, `createReducer`, `createApiSaga` from `@/utils/store.utils`, call the API through `apiClient` from `@/utils/api.utils`, then register the reducer in `src/store/reducers/index.ts` and fork the saga in `src/store/sagas/index.ts`. Action types are namespaced `<module>/<feature>/<action>`.
13. **Mock data lives in route handlers** under `app/api/<module>/…`, never in config or the feature. The feature calls the real endpoint path, so switching to the backend only means setting `NEXT_PUBLIC_API_BASE_URL`.
14. **Module layout and header.** `app/doctor/(workspace)/layout.tsx` renders `DoctorLayout` (sidebar, profile, `data-module="doctor"` theme) once for every workspace page; never wrap a page in it yourself. Each page renders `<DoctorHeader title={…} />` (`@/components/doctor/DoctorHeader/DoctorHeader`) as its first element; pass extra header content as children. The active nav item comes from the URL: add the page's route to `DOCTOR_ROUTES` and to the matching nav item's `activeOn` in `config/doctor/shell.config.ts`. Pages that must not show the sidebar go in `app/doctor/(auth)/`. Other modules follow the same pattern with their own `<Module>Layout` / `<Module>Header`.

## Adding a page (checklist)

1. `config/<module>/<feature>.config.ts`: labels and settings; add endpoints to `config/<module>/endpoints.config.ts`.
2. `app/api/<module>/<resource>/route.ts`: mock handlers.
3. `features/<module>/<feature>/<feature>.logic.ts`: types, actions, reducer, saga, hook. Register the reducer and saga in `src/store`.
4. `features/<module>/<feature>/<Feature>.tsx` + `.module.scss` + `index.ts`, with subparts in `components/<Name>/`.
5. `app/<module>/(workspace)/<feature>/page.tsx` renders `<Feature />`; the feature starts with `<ModuleHeader title=… />`. Add the route to the module's routes config and a nav entry (or an `activeOn` path) in its shell config.
6. Check: `npx tsc --noEmit` and `npx eslint src` pass; `grep -rn "style={" src` finds nothing new; no literals left in `.tsx`.

## Not yet migrated

`src/features/doctor/PatientList.tsx` is an early Redux example that predates these rules and isn't used by any page. Don't copy it.
