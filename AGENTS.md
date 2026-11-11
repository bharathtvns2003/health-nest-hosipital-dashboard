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
  app/(auth)/sign-in, app/(auth)/workspace  the ONE sign-in for every role, then the workspace chooser
  app/<module>/(auth)/…                 module pages without the frame (landing, welcome)
  app/api/<path>/route.ts               mock API handlers at the backend's own paths (rule 13)
  app/api/<module>/_mocks/              mock data shared by several mock routes (private folder, not a route)
  features/<module>/<feature>/
    <Feature>.tsx                       page UI ("use client" if it uses the hook)
    <Feature>.module.scss               page styles
    <feature>.types.ts                  API request/response types and view types
    <feature>.actions.ts                Redux actions (createAsyncActions / createAction)
    <feature>.reducer.ts                the feature's slice (createReducer / createAsyncReducer)
    <feature>.saga.ts                   wires actions to service calls (createApiSaga), plus side steps such as remembering ids
    <feature>.utils.ts                  pure to…() functions that turn API data into view data
    <feature>.hooks.ts                  use<Feature>(): everything the UI needs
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
  services/<area>.service.ts            one typed function per shared backend endpoint (authApi, staffApi, appointmentsApi…)
  services/<module>/<area>.service.ts   the same for a module's endpoints (consultationsApi, patientsApi, scheduleApi…)
  utils/<topic>.utils.ts                logic shared across features (dates, strings, api, store)
styles/abstracts/                       design tokens, functions, mixins
```

Example: `/doctor/schedule` → `app/doctor/(workspace)/schedule/page.tsx` → `features/doctor/schedule/Schedule.tsx`. Folders in parentheses are route groups and don't appear in the URL.

## Rules

1. **Pages are thin.** `app/**/page.tsx` imports the feature from `@/features/<module>/<feature>` and renders it. No logic, markup or styles there.
2. **One file per job, inside the feature folder.** A feature's non-UI code is split by role: `<feature>.types.ts`, `<feature>.actions.ts`, `<feature>.reducer.ts`, `<feature>.saga.ts`, `<feature>.utils.ts` and `<feature>.hooks.ts` (create only the ones the feature needs). Opening the feature folder shows the whole feature; each file stays short. Always use the `.role.ts` suffix, never `<feature>.ts`: on macOS `schedule.ts` and `Schedule.tsx` collide.
3. **UI files are UI only.** `.tsx` files render and wire callbacks. They do not call APIs, build Redux actions, or hold business logic. Small UI-only state such as "which tab is open" can live in the hook.
4. **Subparts are presentational.** Components under `features/**/components/` get data and callbacks through props. They may import config, `import type` from `../../<feature>.types` and pure functions from `../../<feature>.utils`, but not the store, hooks or the API.
5. **Promote components on second use only.** A component starts inside its feature. When a second feature of the same module needs it, move it to `components/<module>/<Name>/`. When another module needs it, move it to `components/<Name>/`. Never create a shared component "just in case".
6. **One folder per component.** `<Name>/<Name>.tsx` + `<Name>/<Name>.module.scss`. No `index.ts` barrels inside component folders; import the file directly (`./components/DayTabs/DayTabs`). Only the feature root has an `index.ts`.
7. **No hardcoded values in features or components.** Labels, headings, messages, option lists, formats, durations, nav items and placeholder data go in `config/<module>/<feature>.config.ts` (export a `<FEATURE>_CONFIG` object `as const`). Enumerations that drive types (e.g. `SLOT_STATUSES`) also live in config, and the `.types.ts` file derives the type from them.
8. **Endpoints are the backend's own paths.** Module APIs go in `config/<module>/endpoints.config.ts`, written exactly as `md_files/doctor-dashboard-api-contract.md` gives them (`/api/doctor/...`, `/api/health-profiles/...`); they do not derive from `MODULES.<module>.basePath`. Endpoints every staff module uses (auth, facilities, staff, appointments, vitals) go in `constants/endpoints.ts`.
9. **No inline styles.** Never use `style={…}` in `.tsx`. The one allowed exception: a single CSS custom property for a value only known at runtime, e.g. `style={{ "--bar-height": `${h}%` }}`, consumed in SCSS.
10. **SCSS uses tokens only.** Every file starts with `@use "abstracts" as *;`. Use `$color-*` variables, `spacing()`, `font-size()`, `font-weight()`, `line-height()`, `letter-spacing()`, `radius()`, `shadow()`, `duration()`, `easing()`, `z()`, `alpha()`, layout variables (`$border-width`, `$content-max-width`, `$aside-width`, `$breakpoints` via `respond-to()`) and mixins (`panel`, `brand-gradient`, `button-*`, …). No raw hex, px or rem values; if a token is missing, add it to `styles/abstracts` first.
11. **Shared logic goes in `utils/`.** Anything used by more than one feature (date formatting, initials, API client, store helpers) belongs in `utils/<topic>.utils.ts`, not in a feature.
12. **State and API calls follow "API integration and state" below.** No exceptions: that section is the contract for every feature.
13. **Mock data lives in route handlers that mirror the backend path**, never in config or the feature: `/api/doctor/dashboard/stats` is answered by `app/api/doctor/dashboard/stats/route.ts`, and the backend's `/auth/*` routes by `app/auth/*/route.ts`. Data used by several routes goes in `app/api/<module>/_mocks/`. Mocks answer in the backend's envelope (`{ status, data }`, errors as `{ status: "error", message: CODE, error }`). With `NEXT_PUBLIC_API_BASE_URL` unset the mocks answer (same origin); setting it sends the same paths to the backend.
14. **Module layout and header.** `app/doctor/(workspace)/layout.tsx` renders `DoctorLayout` (sidebar, profile, `data-module="doctor"` theme) once for every workspace page; never wrap a page in it yourself. Each page renders `<DoctorHeader title={…} />` (`@/components/doctor/DoctorHeader/DoctorHeader`) as its first element; pass extra header content as children. The active nav item comes from the URL: add the page's route to `DOCTOR_ROUTES` and to the matching nav item's `activeOn` in `config/doctor/shell.config.ts`. Pages that must not show the sidebar go in `app/doctor/(auth)/`. Other modules follow the same pattern with their own `<Module>Layout` / `<Module>Header`.
15. **Pages without the sidebar** live in `app/(auth)/` (the shared sign-in and workspace chooser) and `app/<module>/(auth)/` (the doctor's landing and welcome); their layouts render `AuthLayout`, which only sets the theme. Brand pages paint their background with `BrandBackdrop` and show `BrandLogo` (`components/`); brand text is `BRAND` in `config/brand.config.ts`. Entrance animations use the `rise` mixin (add `@include rise-keyframes;` at the top of the module).
16. **The signed-in doctor** comes from `useDoctorProfile()` in `features/doctor/profile/profile.hooks.ts` (sidebar `ProfileCard`, welcome, prescription pad), loaded from `GET /api/staff/profiles/me`. Tokens and the session (facility, staff id and `staffType`) live in `@/utils/session.utils`. There is one sign-in (`AUTH_ROUTES.signIn`, `features/auth/sign-in`): it opens the account's only workspace, or the chooser (`AUTH_ROUTES.workspace`, `features/auth/workspace`) when it holds several roles or facilities. Each module's layout wraps its pages in `<SessionGuard allow={<MODULE>_SHELL_CONFIG.staffTypes}>` (`components/SessionGuard`), and its sidebar offers "Switch workspace" and sign-out (`useSignOut()` from the auth workspace hooks). Never hardcode the doctor's name or details.
17. **Shared hooks** go in `src/hooks/<topic>.hooks.ts` (e.g. `useElapsedSeconds` in `time.hooks.ts`). Hooks must not read `Date.now()` or `new Date()` while rendering (cacheComponents prerender fails); read the clock in effects or timers. Use the time hooks instead of hand-written timers: `useToday()` (today in IST, the backend's date), `useNow(ms)`, `useInterval(callback, ms, enabled)`.
18. **Pages with an id in the URL** (`app/<module>/(workspace)/<page>/[id]/page.tsx`): with `cacheComponents` on, params are runtime data, so the page reads them inside `<Suspense>` and passes the id down: `<Suspense>{params.then(({ id }) => <Feature id={id} />)}</Suspense>`. Build links with `joinPath(DOCTOR_ROUTES.<page>, id)` from `@/utils/path.utils`. Any client component calling `usePathname()`/`useParams()` above such a page must sit inside `<Suspense>` too (see `DoctorNav`).
19. **Text with values goes through templates.** Config holds `"Consultation · {name}"`; the `.utils.ts` or `.hooks.ts` file fills it with `fillTemplate` from `@/utils/string.utils`. Never build user-facing sentences by concatenating literals in code.
20. **Show friendly errors.** A failure action carries the backend's error code (`"SLOT_HAS_BOOKING"`, `"NETWORK"`…). The hook turns it into text with `toErrorMessage(code, CONFIG.errors)`, where the config maps codes to messages and has a `default`. Never show the raw `ApiError` text. Shared codes (`NETWORK`, `TIMEOUT`, `HTTP_5xx`, `SESSION_EXPIRED`, `WRONG_ROLE`, `UNKNOWN`) already have messages in `config/errors.config.ts`; list them in a feature's config only to word them differently. Show the message with `<ErrorMessage message={…} />` (`components/ErrorMessage`, `variant="banner"` for page-level failures), never a hand-styled `<p role="alert">`.

## API integration and state

All server data flows one way, and every step has one owner:

```
UI (.tsx) ──callback──> use<Feature>() ──dispatch(action)──> saga ──service fn──> apiClient ──> API
   ^                                                            │
   └──── use<Feature>() <── useAppSelector <── reducer <── success / failure action
```

1. **Talk to the API only through actions.** UI and hooks never call `apiClient`, `fetch`, or any HTTP library. To load or save, the hook dispatches a request action (`fetchX.request(id)`, `saveX.request(body)`); a saga makes the call and dispatches the result. No fetching in `useEffect` bodies, event handlers or Server Components.
2. **Every backend call is one function in `src/services/`.** `apiClient` (`@/utils/api.utils`) is the only HTTP client, and only service files call it. Each service function owns one endpoint: method, path (from `ENDPOINTS` / `DOCTOR_ENDPOINTS` + `joinPath`, never string literals), query, body and response type, e.g. `consultationsApi.addMedicine(consultationId, body)`. Sagas call these functions, never `apiClient`, so a change to an endpoint is made once, in its service. Group functions by backend area (`<area>Api` objects), with shared endpoints in `services/` and a module's in `services/<module>/`. Services may `import type` the request/response types from a feature's `.types.ts`.
3. **Actions come only from the generators** in `@/utils/store.utils`:
   - `createAsyncActions<Request, Response>("<module>/<feature>/<verb>")` for anything that hits the API. It gives `request` / `success` / `failure`.
   - `createAction<Payload>("<module>/<feature>/<verb>")` for local changes (`setFilter`, `addMedicine`, `resetSignIn`).
   - Never write `{ type: "…" }` objects, action-type string constants, or hand-rolled action creators. Use verbs for names (`fetch`, `save`, `complete`, `set…`, `add…`, `remove…`, `reset`).
4. **Reducers come only from the generators**: `createAsyncReducer(actions, initialData)` for plain "load some data" state, `createReducer(initialState, (on) => [...])` for anything else. No `switch (action.type)`. Handlers are pure: return a new object, never mutate, never read the clock, random numbers or storage. Put such values in the payload instead (`startConsultation(Date.now())`, `addMedicine(crypto.randomUUID())`).
5. **Sagas use `createApiSaga`.** Write `takeLatest(actions.request.type, createApiSaga(actions, scheduleApi.day))`, or a small arrow when the payload needs unpacking (`({ staffId, slots }) => staffApi.saveAvailability(staffId, slots)`). Don't hand-write `try/catch` + `call` + `put`; if a flow truly needs more, extend `store.utils` so every feature gets it. Use `takeLatest` unless there is a reason not to, and comment the reason.
6. **Async state has one shape**: `{ data, status: "idle" | "loading" | "succeeded" | "failed", error }` (`createAsyncState`). A feature with several calls keeps a `…Status` field per call (see `profile.reducer.ts`). The hook turns it into `isLoading`, `isSaving` and a config error message. Components never see `status` strings or raw errors.
7. **Store access lives in the feature's hook.** Only `.hooks.ts` files use `useAppDispatch` / `useAppSelector` (from `@/hooks/store.hooks`, never the plain react-redux ones). Select the feature's own slice. To use another feature's data or actions, call a hook that feature exports (`useDoctorProfile()`, `useProfileSave()`), not its slice or action creators.
8. **Redux holds server data and cross-page state only.** Draft form fields, the open tab and a selected row stay in `useState` inside the hook. Anything computable from state (titles, filtered rows, chart bars) is computed with pure functions + `useMemo`, never stored.
9. **Guard data by id.** Slices are shared across visits, so a page with an id ignores data left from another id while the new one loads (`data?.patient.id === patientId ? data : null`).
10. **The types file owns the API contract.** Request and response types live in `<feature>.types.ts`. The mock route handler `import type`s them, so both sides break together when the shape changes. API dates are ISO strings (`"YYYY-MM-DD"` or full ISO), formatted only through `@/utils/date.utils`.
11. **Mock handlers behave like a real API.** Validate input and return real status codes (`400` bad input, `404` unknown id, `201` created). Keep shared in-memory data in `_mocks/` on `globalThis`, and call `await connection()` before reading it in a GET.
12. **Side effects after a call** (navigate, toast) happen in the hook, reacting to the status: e.g. `if (submitted && saveStatus === "succeeded") router.push(…)`. Sagas don't navigate.
13. **Registering is part of the change.** Add the reducer to `src/store/reducers/index.ts` and fork the saga in `src/store/sagas/index.ts` in the same change that creates them.

## Clean code

1. **TypeScript is strict and honest.** No `any`, no `@ts-ignore`, no non-null `!` to silence errors. Use `as` only where TypeScript can't know the type (CSS custom properties, JSON request bodies, `Object.keys` / `Object.fromEntries`, DOM event targets, the `store.utils` generators), never to hide a real mismatch. Derive union types from config arrays (`(typeof SLOT_STATUSES)[number]`) instead of retyping them.
2. **Names say what things are.** Components and types are `PascalCase`, hooks `use…`, booleans `is…` / `has…` / `can…`, handlers returned by hooks `on…` (`onSave`, `onFilterChange`). View-ready types end in `View` / `Row` / `Bar` and are built by `to…()` functions.
3. **Pure functions do the work.** Turning API data into what the UI shows (`toQueueRow`, `toBpChart`) is an exported pure function in `<feature>.utils.ts`, unit-testable without React. Hooks wire state to those functions; they don't hide logic inline.
4. **Imports go one way**: `app → features → components → config / utils / hooks`. Use the `@/` alias for anything outside the current feature. A feature imports another feature only through its `index.ts` (UI), its `.hooks.ts` or its `.types.ts`, never its components, actions or reducer. Shared components never import a feature's store logic; `DoctorLayout` rendering `ProfileCard` is the one sanctioned case.
5. **Effects synchronise, they don't compute.** Use `useEffect` to dispatch a request, start or clear a timer, or navigate. Don't call `setState` synchronously inside one (lint enforces this), and never read `Date.now()` / `new Date()` while rendering.
6. **Accessible by default.** Actions are `<button type="button">`, navigation is `<Link>`. Icon-only buttons need `aria-label`; decorative icons and visuals get `aria-hidden`. Charts need a text alternative (`aria-label` per bar or reading). Every animation stops under `prefers-reduced-motion: reduce`.
7. **No leftovers.** No `console.log`, commented-out code, unused exports, or TODOs without an owner. Delete code instead of disabling it. Comments explain *why*, not *what*.
8. **Small files.** A component that passes ~200 lines or renders two unrelated things gets split into subparts (`components/<Name>/`).
9. **Done means green.** `npx tsc --noEmit`, `npx eslint src` and `npx next build` all pass. The build catches prerender errors the other two miss.

## Adding a page (checklist)

1. `config/<module>/<feature>.config.ts`: labels and settings; add endpoints to `config/<module>/endpoints.config.ts`.
   Add one function per new endpoint to the matching `services/<module>/<area>.service.ts` (or a new one).
2. `app/api/<module>/<resource>/route.ts`: mock handlers.
3. In `features/<module>/<feature>/`: `.types.ts` (API types), `.utils.ts` (pure `to…()` functions), `.actions.ts` (`createAsyncActions` / `createAction`), `.reducer.ts` (`createAsyncReducer` / `createReducer`), `.saga.ts` (`createApiSaga`) and `.hooks.ts` (the `use<Feature>()` hook). Register the reducer and saga in `src/store`.
4. `features/<module>/<feature>/<Feature>.tsx` + `.module.scss` + `index.ts`, with subparts in `components/<Name>/`.
5. `app/<module>/(workspace)/<feature>/page.tsx` renders `<Feature />`; the feature starts with `<ModuleHeader title=… />`. Add the route to the module's routes config and a nav entry (or an `activeOn` path) in its shell config.
6. Check: `npx tsc --noEmit`, `npx eslint src` and `npx next build` pass; `grep -rn "style={" src` finds nothing new; no literals left in `.tsx`; `grep -rnE "apiClient|fetch\(" src/features` finds nothing (calls go through `src/services/`).
