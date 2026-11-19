# Index

Etch: the CS 147 / CS 147L final project. Expo + React Native + TypeScript app.
Follow @AGENTS.md (Expo's rules: check the versioned docs before you use an Expo API).

- Repo: `cs147L-26au/etch`. Team repo: every team member pushes here, so keep changes small and reviewable.
- Versions: `package.json`. Scripts: `package.json`.
- Before you finish a task, run `npm run typecheck` and `npx expo install --check`.
- This repo has no ESLint or Prettier config yet. Do not add one without the team's agreement.
- Final project requirements: the spec in [docs/cs147l.md](docs/cs147l.md#final-project-spec). Read the spec itself, not a summary.
- Data model, names and code structure: [docs/data-model.md](docs/data-model.md). Use its glossary words in code, the schema, routes and docs (for example `flower`, never `sketch`, for the planted entity). Follow its layer rules: route files stay thin, code lives in `src/features/`, `src/ui/`, `src/state/`, `src/data/`, `src/domain/`.
- UI copy: no "text · text" middle-dot separators. Reword, or split into separate elements.
- Product concept, design and team context: `../CLAUDE.md` (the CS 147 index).

## Patterns (CS 147L)

Course choices that the docs below do not decide for you. Source: [docs/cs147l.md](docs/cs147l.md).

- Components: arrow function, props destructured with a `type ...Props`, `export default` after it, `const styles = StyleSheet.create(...)` at the bottom.
- Default export for one-item files. Named exports for multi-item files.
- Colors, fonts, spacing in one theme file. No hard-coded colors in components.
- HTTP: axios with `async`/`await` + `try`/`catch`. Show loading, error, and empty states.
- Request code and API types live outside components. Components call custom hooks.
- Navigation: Expo Router, pages only in `src/app/`. More than one navigator type (the spec requires complex navigation). Read params with `useLocalSearchParams()`.
- Database: Supabase, behind the interfaces in `src/data/`. The app must both read and write data. Setup, keys, migrations and the two test flows (guest, demo account): [docs/supabase.md](docs/supabase.md). Schema changes go in a new file in `supabase/migrations/`, never in an old one.
- Secrets: API keys go in `.env` (gitignored). Never commit `.env`. The team uploads it to Canvas.
- Accessibility: `accessibilityRole` / `accessibilityLabel` / `accessibilityState` on custom controls, image `alt`, 44 pt targets (`hitSlop`), works with large text.
- Must run in Expo Go until the team adds a native library. After that, use the development build. Behave the same on iOS and Android.
- Native builds: only the build leader has access to the EAS project. Do not run `eas build` or `npx expo run:*` unless asked.

## Docs

Read the official docs before you implement something or make a design choice.
Do not work from memory: these APIs change between versions. Use the docs to compare
options and to explain the tradeoff when you choose. The links below are entry points,
not a complete list. Follow them to whatever page the task needs, and use any other
official source that applies.

- **Expo:** [docs.expo.dev](https://docs.expo.dev/) · [llms.txt](https://docs.expo.dev/llms.txt) (index of every page) · SDK reference for the version in `package.json`: [v58](https://docs.expo.dev/versions/v58.0.0/)
- **Expo Router:** [Introduction](https://docs.expo.dev/router/introduction/) · [Core concepts](https://docs.expo.dev/router/basics/core-concepts/) · [API reference](https://docs.expo.dev/versions/v58.0.0/sdk/router/). The "Expo Router" section of llms.txt lists every router page (layouts, stacks, tabs, modals, params).
- **React Native:** [reactnative.dev/docs](https://reactnative.dev/docs/getting-started) · [Components and APIs](https://reactnative.dev/docs/components-and-apis) · [Accessibility](https://reactnative.dev/docs/accessibility) · [Performance](https://reactnative.dev/docs/performance)
- **React:** [Learn](https://react.dev/learn) · [Reference](https://react.dev/reference/react) · [Rules of React](https://react.dev/reference/rules)
- **Supabase:** [Expo React Native quickstart](https://supabase.com/docs/guides/getting-started/quickstarts/expo-react-native) · [JavaScript client reference](https://supabase.com/docs/reference/javascript/introduction)
- **Accessibility standard:** [WCAG 2.2 quick reference](https://www.w3.org/WAI/WCAG22/quickref/)
- **Libraries:** read the docs of a library before you add it or use a new part of it. Check Expo Go support for its SDK version first.
