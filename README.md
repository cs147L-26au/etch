# etch

Sketch without Stress

Kelly | Elsa | Ahyan | Jia

GitHub repo: [https://github.com/cs147L-26au/etch](https://github.com/cs147L-26au/etch)

## 🌷 Target audience

Etch is for creatives who feel burned out and have lost the joy of making. It starts with something small that you notice, like a color on your walk or a pattern on the sidewalk.

Each day, Etch gives you a small seed of inspiration: a drawing prompt. You draw it on paper, snap the drawing and what inspired it, and plant it as a flower where you are. Once a week your flowers bloom and come back to you as a bouquet. Tie your flowers into bouquets and send them to a friend, or to yourself for later.

## 🌷 Design tools

We designed Etch in Figma and built it as a working phone app with Expo (React Native and TypeScript). Accounts, flowers, photos and bouquets are saved in Supabase. The app runs on iPhone and Android through Expo Go, and every screen is made for a phone held in portrait.

## 🌷 Overview

### Task 1 (simple): Pick a seed

Three seeds a day → each grows a different flower → draw it on paper, no timer.

### Task 2 (moderate): Plant a sketch

Snap your art and the inspo → it grows on your map → open it again later, when your weekly bouquet blooms on Sunday.

### Task 3 (complex): Create and share a bouquet

Pick bloomed flowers → add a short note → send it to a friend as a GIF, or schedule it for you.

## 🌷 Operating instructions

### Task 1: Pick a seed

**Goal:** You have a free hour this afternoon and want a small reason to go outside. Use etch to choose what to look for.

**Screens and components**

1\. **Home, seed packet:** Today's packet says how many seeds you have. Tap Tear open, and today's seeds slide out, each with a drawing prompt.

2\. **Pick a seed:** Tap Pick seed on the one you want. The next screen shows the prompt and how to grow it: go outside and look, draw it on paper, then capture and plant it. There is no timer. Draw it, then tap I've drawn it.

<img src="docs/readme/task1-steps.jpg" width="40%" alt="Task 1 screens: seed packet, pick a seed">

### Task 2: Plant a sketch

**Goal:** You just drew something on paper at the park. Use etch to save your sketch and what inspired it, then open it again later in your weekly bouquet.

**Screens and components**

1\. **Snap your artwork:** The camera opens. Point it at your drawing and tap the shutter, or pick a photo from your library.

2\. **Snap your inspo pic:** Then take a photo of what inspired it, such as the place you're in. Tap Retake both to start over, or Plant sketch to save.

3\. **Sketches map:** Etch saves your location and names the place, for example "Stanford University". Your new flower appears on the map with a lock: it grows until your next weekly bouquet. Use Map and List at the top to switch views. If you already know what to draw, tap Plant sketch on the map. This doesn't use up one of today's seeds.

4\. **Your bouquet is ready:** Every Sunday at 9:00 am, the flowers you planted that week bloom. A card on Home says "Your bouquet is ready", and in Bouquets, under Received, the weekly bouquet says "Ready to open". Tap either one. Later in the week, the Home card shows "This week's bouquet" with View.

5\. **Open bouquet:** Tap Open bouquet. The wrapped bouquet opens, with a note from Etch on its string, for example "Good job this week! You drew 7 pieces."

6\. **Your sketches:** Tap the bouquet ("Tap to view sketches"). Each one shows your artwork, your inspo pic and where you made it. These flowers are now ready to go into bouquets.

7\. **A flower:** Later, tap a bloomed flower on the map to see your artwork with your inspo pic tucked behind it, the date and the place.

<img src="docs/readme/task2-steps.jpg" width="80%" alt="Task 2 screens: snap artwork, snap inspo pic, sketches map, bouquet ready, open bouquet, your sketches, a flower">

### Task 3: Create and share a bouquet

**Goal:** You have a few weeks of sketches. Tie some into a bouquet with a note, and send it to a friend or to yourself months from now.

**Screens and components**

1\. **Bouquets tab:** Tap Create a bouquet.

2\. **Pick flowers:** Tap up to 7 bloomed flowers. The number on each one is its order in the bouquet. Flowers that are still growing show a lock. Tap Next.

3\. **Name it and write a note:** Give the bouquet a name and write a note. Both are optional. Suggest a note shows an idea under the buttons: tap Add to my note to use it, or Another idea for the next one. Add place names adds the places you picked to the note. Tap Next.

4\. **Preview:** See the bouquet as they'll see it, with the places it came from. Tap the bouquet to look at the sketches, then tap Looks good.

5\. **Send it:** Type who it's for (optional), then pick one:

- **Share:** Etch makes an animated GIF of your bouquet, followed by each sketch's artwork and inspo pic, and opens the share sheet. Pick Messages, WhatsApp, email or any app. Your friend sees it play in the chat and doesn't need Etch.
- **Send to yourself:** pick a day. Until then it waits under Created in Bouquets. On that day it shows up on Home as a gift to yourself and moves to Received, marked "From me".

6\. **Sent:** You see "Bouquet sent", or "Bouquet scheduled" for a gift to yourself. Tap View in Bouquets to find it under Created. On its page, change who it's for or share the GIF again. For a gift to yourself, pick a new day or cancel it there.

<img src="docs/readme/task3-steps.jpg" width="80%" alt="Task 3 screens: bouquets tab, pick flowers, add a note, preview, send it, the GIF they get, sent, bouquet page">

## 🌷 Testing setup

Use a phone in portrait mode. You don't need to go anywhere or bring art supplies: any photo works, and the demo account already has flowers.

**CS 147 teaching team:** install Etch from the TestFlight invite. The teaching team makes this build from our repo, so there is nothing to set up. Log in with the demo account. We sent its email and password to the teaching team privately.

**Run it from the code (CS 147L graders and anyone else):** you need Node.js 22 on a computer and Expo Go (SDK 58) on your phone.

1. Download the code from [github.com/cs147L-26au/etch](https://github.com/cs147L-26au/etch).
2. Add a `.env` file to the project folder. CS 147L graders: use the `.env` file from our Canvas submission. Anyone else: copy `.env.example` to `.env` and connect your own Supabase project, as [docs/supabase.md](docs/supabase.md) in the repo explains. A new project starts empty, with no demo account.
3. Run `npm install`, then `npm start`.
4. Scan the QR code with your phone. The phone and the computer must be on the same Wi-Fi.
5. **Choose how to test:**
   - **Demo account (best for the weekly bouquet in Task 2, and Task 3):** tap Log in and use the demo email and password from our submission. It has about two weeks of flowers around San Francisco, most of them bloomed, a weekly bouquet to open, and a few bouquets.
   - **New account (best for Tasks 1 and 2):** tap Create an account with any unused email, for example `you+test1@stanford.edu`. You get the tour and an empty app, and anything you plant uses your real location.

Testing tools in Settings: when the app runs from `npm start`, Settings has a For testing section.

- Jump to when the bouquet opens moves the app clock to next Sunday at 9:00 am, so you can open the weekly bouquet in Task 2 with the flowers you just planted. Back to real time undoes it.
- Start over as a new user deletes that account and its data, then opens the welcome screen.

`npm run demo:reset` puts the demo account back to its starting state.

## 🌷 Limitations

This is a working app, but some parts are simpler than the full design:

- New flowers stay locked until the next Sunday at 9:00 am. To test without waiting, use the demo account, or Jump to when the bouquet opens in Settings.
- Etch never learns who you text. The share sheet doesn't tell the app which contact you picked, so "who it's for" is whatever you type, and the bouquet's page lets you change it later.
- Your friend gets a GIF, not a live bouquet. They watch it in the chat, but they can't open it in Etch or reply.
- A gift to yourself appears on Home on its day. There is no push notification yet.
- The app needs camera and location access. Without location, a flower is saved with no place name.

**Hard-coded items**

- The seed prompts come from a fixed list of 60 prompts that we wrote.
- Each flower's species (cherry blossom, geranium, pressed larkspur and so on) comes from its seed's category, not from your drawing.
- Etch's weekly note fills in a template with how many pieces you drew and about how far you walked between them.
- Suggest a note picks from a fixed list of 10 note ideas that we wrote.
- The demo account's flowers, places and bouquets are example data that we made. Its place photos come from Wikimedia Commons, and its drawings are stand-ins from our moodboard. Credits are in `scripts/demo-account/photos/CREDITS.md`.

**Wizard of Oz techniques**

None in the three tasks: the camera, your location and place name, saving to the database, the weekly bloom and the GIF all run for real. The only stand-in is the testing clock in Settings, which pretends it's Sunday so you don't have to wait a week.

## 🌷 Accessibility

**Considerations**

- **Screen readers:** buttons, tabs, map pins and photos have labels for VoiceOver and TalkBack, and custom controls say what they are, for example a button or a header.
- **Text size:** all text grows with the phone's text size setting. Body text has no limit. Titles and buttons stop growing between 1.5 and 2 times their size, so they still fit on one line. Body text starts at 20 pt and captions at 17 pt, because testers and our heuristic evaluators said the med-fi text was too small.
- **Contrast:** after the heuristic evaluation we made the camera labels darker. "Inspo pic" went from 4.7:1 to 7.3:1 and "Then, what inspired it" from 3.3:1 to 6.3:1, above the WCAG AA minimum of 4.5:1.
- **Reduce Motion:** when it is on in the phone's settings, animations, such as the seed packet tearing open, skip to their last frame.
- **Touch targets:** small icon buttons, such as close and retake, have a larger tap area than they show.

**Limitations**

- The map is slow to use with a screen reader, because you move from pin to pin. The List view shows the same flowers in order, so use List with VoiceOver or TalkBack.
- A screen reader calls each photo "the artwork" or "the place" and reads the place name, but it cannot say what you drew or photographed.
- The bouquet GIF that your friend gets has no description in their chat app.
- Planting a sketch needs a drawing on paper and two photos, so it depends on your hands and the camera. There is no other way to add a flower yet.

## For the team

Supabase setup, migrations, the `place-name` function, the demo account reset and the two test flows: [docs/supabase.md](docs/supabase.md). Data model and code structure: [docs/data-model.md](docs/data-model.md).
