# etch

Sketch without Stress

Kelly | Elsa | Ahyan | Jia

GitHub repo: [https://github.com/cs147L-26au/etch](https://github.com/cs147L-26au/etch) | Figma File: [A8-Prototype](https://www.figma.com/design/UdmNbujdBJAxcY0pmBmA6e/A8-Prototype)

## 🌷 Target audience

Etch is for creatives who feel burned out and have lost the joy of making. Creativity doesn't have to start with a masterpiece. Sometimes it starts with noticing something small: a color on your walk, a pattern on the sidewalk.

Each day, Etch gives you a small seed of inspiration: a drawing prompt. You draw it on paper, snap the drawing and what inspired it, and plant it as a flower where you are. Once a week your flowers bloom and come back to you as a bouquet. You can tie your flowers into bouquets to keep, to send to a friend, or to send to yourself later.

## 🌷 Design tools

We designed Etch in Figma and built it as a working phone app with Expo (React Native and TypeScript). Accounts, flowers, photos and bouquets are saved in Supabase. The app runs on iPhone and Android through Expo Go, and every screen is made for a phone held in portrait.

## 🌷 Overview

### Task 1: Plant a sketch

Open today's seed packet → pick a seed → draw it on paper → snap your artwork and the place that inspired it → see your flower on the map.

### Task 2: Open your weekly present

On Sunday, open the bouquet Etch made from your week → read Etch's note → look back at each sketch and where you made it.

### Task 3: Make and send a bouquet

Pick up to 7 bloomed flowers → name the bouquet and write a note → preview it as they'll see it → share it as a GIF, or send it to yourself for later.

## 🌷 Operating instructions

### Task 1: Plant a sketch

**Goal:** Turn one of today's seeds into a flower. You draw on real paper, and Etch keeps the drawing together with the place it came from.

**Screens and components**

1\. **Home, seed packet:** Today's packet says how many seeds you have. Tap Tear open, and today's seeds slide out, each with a drawing prompt.

<img src="docs/readme/task1-home-packet.jpg" width="220" alt="Home with today's seed packet">

2\. **Pick a seed:** Tap the seed you want. The next screen says "Draw it on paper." Draw it, then tap I've drawn it.

<img src="docs/readme/task1-draw-it-on-paper.jpg" width="220" alt="A seed with the steps: go outside and look, draw it on paper, capture and plant sketch">

3\. **Snap your artwork:** The camera opens. Point it at your drawing and tap the shutter, or pick a photo from your library.

<img src="docs/readme/task1-snap-artwork.jpg" width="220" alt="Plant sketch camera with the artwork photo taken">

4\. **Snap your inspo pic:** Then take a photo of what inspired it, such as the place you're in. Tap Retake both to start over, or Plant sketch to save.

<img src="docs/readme/task1-plant-sketch.jpg" width="220" alt="Both photos taken, with Retake both and Plant sketch">

5\. **Sketches map:** Etch saves your location and names the place, for example "Stanford University". Your new flower appears on the map with a lock: it grows until your next weekly present. Use Map and List at the top to switch views.

<img src="docs/readme/task1-sketches-map.jpg" width="220" alt="Sketches map with a locked flower">

6\. **A flower:** Tap a bloomed flower to see your artwork with your inspo pic tucked behind it, the date and the place.

<img src="docs/readme/task1-flower.jpg" width="220" alt="A bloomed flower with its artwork, inspo pic, date and place">

### Task 2: Open your weekly present

**Goal:** See your week of sketches come back to you as a bouquet.

**Screens and components**

1\. **Home, your bouquet is ready:** Every Sunday at 9:00 am, the flowers you planted that week bloom. A card on Home says "Your bouquet is ready." Tap it. Later in the week, the same card shows "This week's bouquet" with View, and past ones are under Received in Bouquets.

<img src="docs/readme/task2-bouquet-ready.jpg" width="220" alt="Your bouquet is ready, with Open bouquet">

2\. **Open bouquet:** Tap Open bouquet. The wrapped bouquet opens, with a note from Etch on its string, for example "Good job this week! You drew 7 pieces."

<img src="docs/readme/task2-open-bouquet.jpg" width="220" alt="The opened bouquet with Etch's note">

3\. **Your sketches:** Tap the bouquet ("Tap to view sketches"). Each one shows your artwork, your inspo pic and where you made it. These flowers can now go into bouquets.

<img src="docs/readme/task2-week-sketches.jpg" width="220" alt="One of the week's sketches with its inspo pic">

### Task 3: Make and send a bouquet

**Goal:** Gather some of your flowers into a bouquet and send it to a friend, or to yourself in the future.

**Screens and components**

1\. **Bouquets tab:** Tap Create a bouquet.

<img src="docs/readme/task3-bouquets-tab.jpg" width="220" alt="Bouquets tab">

2\. **Pick flowers:** Tap up to 7 bloomed flowers. The number on each one is its order in the bouquet. Flowers that are still growing show a lock. Tap Next.

<img src="docs/readme/task3-pick-flowers.jpg" width="220" alt="Pick flowers, with two picked and three locked">

3\. **Name it and write a note:** Give the bouquet a name and write a note. Both are optional. Suggest a note writes one for you from the places you picked. Tap Next.

<img src="docs/readme/task3-add-note.jpg" width="220" alt="Add a note">

4\. **Preview:** See the bouquet as they'll see it, with the places it came from. Tap the bouquet to look at the sketches, then tap Looks good.

<img src="docs/readme/task3-preview.jpg" width="220" alt="Bouquet preview">

5\. **Send it:** Type who it's for (optional), then pick one:

- **Share:** Etch makes an animated GIF of your bouquet and opens the share sheet. Pick Messages, WhatsApp, email or any app. Your friend sees it play in the chat and doesn't need Etch.
- **Send to yourself:** pick a day. On that day it shows up on Home as a gift to yourself.

<img src="docs/readme/task3-send-it.jpg" width="220" alt="Who it's for, with Share and Send to yourself"> <img src="docs/readme/task3-gif.jpg" width="220" alt="The GIF your friend gets">

6\. **Sent:** You see "Bouquet sent." Tap View in Bouquets to find it under Created. On its page you can change who it's for, reschedule or cancel a gift to yourself, or share the GIF again.

<img src="docs/readme/task3-sent.jpg" width="220" alt="Bouquet sent"> <img src="docs/readme/task3-bouquet-page.jpg" width="220" alt="The sent bouquet's page">

## 🌷 Testing setup

Use a phone in portrait mode. You don't need to go anywhere or bring art supplies: you can photograph anything, and the demo account already has flowers.

**CS 147 teaching team:** install Etch from the TestFlight invite. The teaching team built it from this repo on Dec 7, so there is nothing to set up. Log in with the demo account. We sent its email and password to the teaching team privately.

**Run it from the code (CS 147L graders and anyone else):** you need Node.js 22 on a computer and Expo Go (SDK 58) on your phone.

1. Download the code from [github.com/cs147L-26au/etch](https://github.com/cs147L-26au/etch).
2. Add a `.env` file to the project folder. CS 147L graders: use the `.env` file from our Canvas submission. Anyone else: copy `.env.example` to `.env` and connect your own Supabase project, as [docs/supabase.md](docs/supabase.md) in the repo explains. A new project starts empty, with no demo account.
3. Run `npm install`, then `npm start`.
4. Scan the QR code with your phone. The phone and the computer must be on the same Wi-Fi.
5. **Choose how to test:**
   - **Demo account (best for Tasks 2 and 3):** tap Log in and use the demo email and password from our submission. It has about two weeks of flowers around San Francisco, most of them bloomed, a weekly present to open, and a few bouquets.
   - **New account (best for Task 1):** tap Create an account with any unused email, for example `you+test1@stanford.edu`. You get the tour and an empty app, and anything you plant uses your real location.

Testing tools in Settings: when the app runs from `npm start`, Settings has a For testing section.

- Jump to when the bouquet opens moves the app clock to next Sunday at 9:00 am, so you can do Task 2 with flowers you just planted in Task 1. Back to real time undoes it.
- Start over as a new user deletes that account and its data, then opens the welcome screen.

The demo account can be put back to its starting state with `npm run demo:reset`.

## 🌷 Limitations

This is a working app, but some parts are simpler than the full design:

- New flowers stay locked until the next Sunday at 9:00 am. To test without waiting, use the demo account, or Jump to when the bouquet opens in Settings.
- Etch never learns who you text. The share sheet doesn't tell the app which contact you picked, so "who it's for" is whatever you type, and you can change it later on the bouquet's page.
- Your friend gets a GIF, not a live bouquet. They can't open it, reply or save it in Etch.
- A gift to yourself appears on Home on its day. There is no push notification yet.
- The app needs camera and location access. Without location, a flower is saved with no place name.

**Hard-coded items**

- The seed prompts come from a fixed list of 60 prompts that we wrote.
- Each flower's species (cherry blossom, geranium, pressed larkspur and so on) comes from its seed's category, not from your drawing.
- Etch's weekly note and Suggest a note fill in a template with your numbers and place names.
- The demo account's flowers, places, photos and bouquets are example data that we made.

**Wizard of Oz techniques**

None in the three tasks: the camera, your location and place name, saving to the database, the weekly bloom and the GIF all run for real. The only stand-in is the testing clock in Settings, which pretends it's Sunday so you don't have to wait a week.

## 🌷 Accessibility

**Considerations**

- **Screen readers:** buttons, tabs, map pins and photos have labels for VoiceOver and TalkBack, and custom controls say what they are, for example a button or a header.
- **Text size:** all text grows with the phone's text size setting. Body text has no limit. Titles and buttons stop growing between 1.5 and 2 times their size, so they still fit on one line. Body text starts at 20 pt and captions at 17 pt, because testers and our heuristic evaluators said the med-fi text was too small.
- **Contrast:** after the heuristic evaluation we made the camera labels darker. "Inspo pic" went from 4.7:1 to 7.3:1 and "Then, what inspired it" from 3.3:1 to 6.3:1, above the WCAG AA minimum of 4.5:1.
- **Reduce Motion:** when it is on in the phone's settings, the seed packet, the bouquet and the other animations skip to their last frame.
- **Touch targets:** small icon buttons, such as close and retake, have a larger tap area than they show.

**Limitations**

- The map is slow to use with a screen reader, because you move from pin to pin. The List view shows the same flowers in order, so use List with VoiceOver or TalkBack.
- A screen reader calls each photo "the artwork" or "the place" and reads the place name, but it cannot say what you drew or photographed.
- The bouquet GIF that your friend gets has no description in their chat app.
- Planting a sketch needs a drawing on paper and two photos, so it depends on your hands and the camera. There is no other way to add a flower yet.

## For the team

Supabase setup, migrations, the `place-name` function, the demo account reset and the two test flows: [docs/supabase.md](docs/supabase.md). Data model and code structure: [docs/data-model.md](docs/data-model.md).
