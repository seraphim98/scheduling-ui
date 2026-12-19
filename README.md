# Scheduling UI

A React and TypeScript web application for managing events, people, and recipes. The interface uses Cloudscape components and communicates with the scheduling API through `SchedulerClient`.

## Features

- **Events** — view events by date, create events with attendees, and delete selected events.
- **People** — browse, add, and delete people.
- **Recipes** — browse, add, and edit recipes and ingredients, and create a combined shopping list from selected recipes.

Use the sidebar to navigate between Events, People, and Recipes.

## Prerequisites

- Node.js 18 or newer and npm.
- The scheduling API, available at `https://localhost:7071`.

In development, Vite proxies requests from `/api` to the local API. The proxy is configured in `vite.config.ts`; the API must be running for data-backed screens to load or save information.

## Getting started

Install dependencies and start the development server:

```sh
npm install
npm run dev
```

Open the local URL printed by Vite.

## Project commands

| Command | Description |
| --- | --- |
| `npm run dev` | Start the Vite development server. |
| `npm run build` | Type-check the application and create a production build in `dist/`. |
| `npm run preview` | Serve the production build locally. |
| `npm test` | Run the Vitest unit test suite once. |
| `npm run test:watch` | Run tests in watch mode. |
| `npm run lint` | Run ESLint. |

The lint command currently reports an invalid rule configuration for `allowObjectPatternsAsParameters` in `.eslintrc.cjs`.

## Tests

Tests are in `tests/` and use Vitest, jsdom, and React Testing Library. They cover the application and UI components, as well as `SchedulerClient` request behavior.

## Source layout

- `src/components/` — application layout and feature screens.
- `src/components/recipes/` — recipe and shopping-list screens.
- `src/Clients/` — API client.
- `src/models/` and `src/props/` — application data models and component props.
- `tests/` — unit and component tests.
