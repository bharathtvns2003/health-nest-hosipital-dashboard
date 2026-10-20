# Care Context Web Page

## Modules

The app is split into modules (`doctor`, `nurse`, `frontdesk`, `admin`). The `ENABLED_MODULES` env var decides which ones an instance serves:

```bash
ENABLED_MODULES=doctor            # only /doctor; / redirects there
ENABLED_MODULES=doctor,nurse      # several modules in one instance
ENABLED_MODULES=all               # everything (also the default when unset)
```

Set it in `.env.local` (see `.env.example`) or inline. Disabled modules return 404. The value is read at request time, so one build can run as many instances as you like:

```bash
npm run build
npm run start:modules -- doctor:3001 nurse,frontdesk:3002
```

To add a module: add it to `src/constants/modules.ts`, build its UI in `src/features/<module>/`, and add a route in `src/app/<module>/page.tsx`.

## State management

Redux + redux-saga. Components use `useAppDispatch` / `useAppSelector` from `src/hooks/store.hooks.ts`; all API calls go through sagas using `apiClient` (`src/utils/api.utils.ts`). Set `NEXT_PUBLIC_API_BASE_URL` to point at the backend (defaults to this app's `/api`).

Each feature defines its own actions, reducer, saga and hook in `src/features/<module>/<feature>/<feature>.logic.ts`, then registers the reducer in `src/store/reducers/index.ts` and forks the saga in `src/store/sagas/index.ts`. See `src/features/doctor/schedule/schedule.logic.ts` for a complete example.

For plain sync state use `createAction` and `createReducer` from `src/utils/store.utils.ts`.

## Styling

Styles are SCSS only. Every `.scss` file starts with `@use "abstracts" as *;` (resolved through `sassOptions.loadPaths`).

```
styles/
  globals.scss          reset + base element styles; emits all theme CSS variables
  abstracts/
    _variables.scss     $color-* roles and their DEFAULT values   <- start here
    _tokens.scss        non-color scales: font sizes, radii, shadows, z-index...
    _functions.scss     spacing(4), font-size(md), radius(card), shadow(soft), alpha()
    _mixins.scss        respond-to(md), card, badge, button-*, brand-gradient, avatar
    _theme.scss         machinery: reads the defaults, derives -hover/-soft/-subtle
  themes/
    _<module>.scss      per-module color overrides (doctor, nurse, ...)
```

Component styles go in `Component.module.scss` next to the component.

### Where does a color come from?

```
.title { color: $color-primary; }
              |
              v
   var(--color-primary)          set at runtime by the nearest ancestor:
     |- :root                      -> default hex in abstracts/_variables.scss
     `- [data-module="doctor"]     -> "primary" in themes/_doctor.scss (if listed)
```

`DashboardTemplate` and `DoctorLayout` (rendered by `app/doctor/(workspace)/layout.tsx`) set `data-module` on their root, so every page in a module picks up its theme automatically.

Cmd+click on `$color-primary` jumps to `_variables.scss` and hover shows its role. That is the **default** value. If the color looks different on a module page, check that module's theme file. In browser devtools, the computed `--color-primary` shows which selector won.

### Common tasks

| I want to… | Do this |
| --- | --- |
| Change a color everywhere | Edit its hex in `abstracts/_variables.scss` |
| Change a color for one module | Add `"<name>": #hex` to `themes/_<module>.scss` (name = variable minus `$color-`) |
| Add a new color role | Add `$color-x: var(--color-x, #hex);` to `_variables.scss`; it becomes a theme key automatically |
| Add a size, radius or shadow | Add it to the map in `_tokens.scss`, use it via `radius(x)` / `shadow(x)` |
| Use a translucent color | `alpha($color-primary, 30%)` (follows the theme) |

Rules: no hex values in components (add a role instead); no magic numbers when a token exists.

### Editor setup

Install the recommended **Some Sass** extension and open this folder (not a parent folder) as the workspace. `.vscode/settings.json` points it at `styles/`, so Cmd+click and hover work across `@use`.

## Project structure

Coding conventions (folder layout, config, styling and state rules) are in [`AGENTS.md`](AGENTS.md); `CLAUDE.md` imports it so AI tools follow the same rules.

```
src/
  app/          Next.js routes only (thin pages that render features) + mock api/ handlers
  features/     <module>/<feature>/: UI, <feature>.logic.ts, styles, feature-only components/
  components/   Shared UI: <Name>/ across modules, <module>/<Name>/ within one module
  config/       All literals: <module>/<feature>.config.ts, <module>/endpoints.config.ts, env config
  constants/    Module definitions and cross-module endpoints
  store/        store.ts + reducer/saga registration
  hooks/        Shared React hooks
  utils/        Shared logic (<topic>.utils.ts)
  templates/    Page layouts shared across features
  proxy.ts      Blocks routes of disabled modules
styles/         globals.scss, abstracts/ (tokens, functions, mixins), themes/
public/         Static assets
scripts/        Build and utility scripts
```

This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.
