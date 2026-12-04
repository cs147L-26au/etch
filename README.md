# Etch

Etch is a CS 147 / CS 147L final project. Each day brings a packet of drawing prompts (seeds). You sketch one, snap the sketch and what inspired it, and the app plants it as a flower where you are. Flowers bloom in your weekly present, and you can tie them into bouquets to send to a friend or to yourself later.

Built with Expo SDK 58, React Native, TypeScript, Expo Router and Supabase.

## What it does

- **Seeds:** a new packet of drawing prompts every day, on Home.
- **Plant a sketch:** take two photos, your artwork and the place or thing that inspired it. The app saves your location and names the place, for example "Stanford University".
- **Sketches:** your flowers on a map or in a list. New ones stay locked until the weekly present opens on Sunday at 9:00 am, then they bloom.
- **Bouquets:** pick up to 7 bloomed flowers, add a title and a note.
- **Send it:**
  - **Share:** the app makes an animated GIF of the bouquet and opens the share sheet. Your friend sees it play in Messages, WhatsApp or email. They don't need the app.
  - **Send to yourself:** pick a day, and it shows up on Home as a gift to open then.
- **Your bouquets:** "Created" and "Received" lists. On a bouquet's page you can rename who it went to, reschedule, cancel or share it again.

## Run it (graders and teammates)

1. Put the `.env` file (from the Canvas submission, or from a teammate) in this folder. `.env.example` lists the variables.
2. Use Node.js 22 and install: `npm install`
3. Start Metro: `npm start`
4. Open **Expo Go** (SDK 58) on your phone and scan the QR code. The phone and the computer must be on the same Wi-Fi. If the network blocks that, use `npm run start:tunnel` instead.

Then pick one of the two test flows:

- **See the app with data:** tap "Log in" and use the demo login from the submission. The demo account has about two weeks of flowers around San Francisco (most bloomed, a few growing) and a few bouquets. The whole team shares it.
- **Try it as a new user:** tap "Create an account" with any unused email, for example `you+test1@stanford.edu`. You get the tour and an empty app. Anything you plant uses your real location.

`npm run demo:reset` puts the demo account back to its known state. It needs the secret key in `.env`. Setup, keys and the test flows in detail: [docs/supabase.md](docs/supabase.md).

## Development build

Everything runs in Expo Go. The team also has a development build (the "etch" app from the build leader's link or TestFlight). To use it:

```sh
npm run start:dev
```

Open the etch app on your phone and pick the server, or enter its address (`http://<your computer's IP>:8081`). `npm run start:dev:tunnel` works on any network.

A development build only has the native code that was in it when it was built. After someone adds a library with native code, the build leader has to rebuild before that feature works in the development build. Expo Go doesn't need a rebuild. The latest one is `react-native-share`, which sends the bouquet GIF together with each flower's artwork and inspo photo. Without it (Expo Go, or an older build), Share sends the GIF alone.

### For the build leader

Sign in with your own invited Expo account and check the project:

```sh
npx eas-cli@latest login
npx eas-cli@latest project:info
```

Then run the build you need:

```sh
# Development app for a phone. It loads code from Metro.
npx eas-cli@latest build --profile development --platform ios
npx eas-cli@latest build --profile development --platform android

# Development app for the iOS Simulator.
npx eas-cli@latest build --profile development-simulator --platform ios

# Standalone preview, with the current code built in.
npx eas-cli@latest build --profile preview --platform ios
npx eas-cli@latest build --profile preview --platform android
```

Share the install link. An iPhone must be registered in the class Apple Developer account before the build, or the build won't install on it. A preview build replaces the development app on that phone, so reinstall the development app before going back to `npm run start:dev`.

## Code layout

```text
src/app/        Routes (Expo Router). Thin files that render a screen.
src/features/   Screens and their parts: onboarding, home, plant, flowers, bouquets, settings.
src/ui/         Shared components (buttons, sheets, the map, the wrapped bouquet).
src/state/      Providers and hooks: auth, seed packets, flowers, places, the clock.
src/data/       Repositories. Supabase lives behind these interfaces.
src/domain/     Types and rules, such as when a flower blooms.
supabase/       Database migrations.
scripts/        The demo account reset and its photos.
```

The names and rules are in [docs/data-model.md](docs/data-model.md), and the course spec is in [docs/cs147l.md](docs/cs147l.md).

## Checks

Run these before you open a pull request:

```sh
npm run typecheck
npx expo install --check
```

Never commit `.env`. The secret key (`SUPABASE_SECRET_KEY`) must never get an `EXPO_PUBLIC_` prefix, because Expo copies those into the app.

## Credits

The demo account's place photos are from Wikimedia Commons, and its drawings are stand-ins from the team moodboard. Details and licenses: [scripts/demo-account/photos/CREDITS.md](scripts/demo-account/photos/CREDITS.md).
