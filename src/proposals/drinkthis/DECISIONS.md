# DrinkThis redesign: problems and decisions

This is a working log for the Posipher / DrinkThis proposal at `/drinkthis`. It records what is wrong with the current app and why each redesign decision was made. Once the redesign is done, it becomes the "why" copy on the page. It is not shown in the UI.

The current app was reviewed from a screen recording made on 13 Dec 2026, covering Home, Calibration, Plan Your Drink and Scan QR / NFC.

---

## Core idea

The app collects how you feel, but never shows that it does anything with it. The redesign is built around one loop:

**Check in → get a drink tuned to you → dispense → see the effect → check in again tomorrow.**

That loop is the engagement and retention story the client asked for. Every screen should serve it.

---

## Morning check-in (calibration)

### Problems in the current app
- **Calibration can be done again and again.** It has its own tab in the tab bar, so you can repeat it any time. It should be a once-a-day ritual, not a form you can keep refilling.
- **The calibration doesn't drive a recommendation.** You rate sleep, calmness, energy and focus, then you land back on Home. Nothing tells you what your answers changed. The "Personalised" drink in ordering doesn't say how it was personalised.
- **It's four separate screens**, one question each, with a big empty card and Prev / Next buttons. That's too much effort for something we want people to do every day.
- **The colour meaning is reversed.** A 10/10 shows in red, so a great score looks like a warning.
- **There's no payoff.** After Submit, a spinner, then back to Home.

### Decisions
- **Once a day, and only once.** The check-in appears as a bottom sheet on the first open of the day. There is no Calibration tab and no other button that opens it. After you submit, it's done until tomorrow.
- **One sheet, four quick taps.** All four questions are on one sheet, each answered with a single tap on a 5-step bar. No separate pages and no Prev / Next. It takes about 10 seconds.
- **Words, not just numbers.** Each step has a label ("Poor", "Zen", "Locked in"), so the answer feels human and is quicker to choose than a 1–10 slider.
- **A 1–5 scale instead of 1–10.** It's faster to answer and easier to tell the steps apart. Nobody can really tell a 6 from a 7 about their calmness.
- **Each metric keeps its own colour** (sleep blue, calm amber, energy teal, focus pink), the same as in the current chart. The colour shows which metric it is, not whether the score is good or bad.
- **The answers re-tune today's drink immediately.** The lowest score decides what the drink leans into, and the drink card says so in plain words, for example "You rated your sleep 2/5, so we added magnesium and kept caffeine at zero." This is the recommendation the current app is missing.
- **Skipping is allowed.** If you skip, today's drink is based on yesterday's check-in and the card says so.
  - *Open question for discovery:* should someone who skips be able to check in later that day? Right now they can't, because there is deliberately no second entry point.

---

## Home → "Today"

### Problems in the current app
- **There's no clear next step.** Home is a dashboard (streak, chart, "No data") with nothing to do. The main action is an unlabelled "D" button.
- **The streak punishes.** Missed days are red crosses. "3 days streak" next to a "43%" bar is confusing.
- **The chart misleads.** Days without a check-in are plotted as 0, so the line looks like a crash. Four overlapping lines are hard to read.
- **Nothing connects your scores to your drink.**

### Decisions
- **One job per visit:** check in (via the morning sheet), then get today's drink. Everything else is secondary.
- **The "Today's drink" card is the hero.** It shows the name, base, ingredients and a one-line reason, with one big "Get my drink" button. The cup colour follows the drink.
- **Show the fruit, not just the glass.** The flavour base is the first thing people pick in the current app, so the card shows it: a small fruit illustration leaning against the glass, with the glass tinted to match. The fruits are drawn in code (SVG) to stay crisp and weightless, and they're drawn by us rather than reusing the current app's photo-style icons.
- **The suggested drink is clearly editable.** The current "Personalised" option gives you a drink you can't see or change. Here the card has two actions: **Edit**, a secondary button with a pencil, and **Get this drink**, the primary button. The suggestion is the one-tap default for busy mornings, and Edit opens the order flow to change the base or boosters. An earlier single "Get my drink" button didn't say the drink could be changed.
- **A machine status line** ("Machine on 3rd floor kitchen · Online") so you know before you walk over.
- **This week, as day pills that double as a history.** Each pill shows the day letter, the date and the fruit of the drink you had that day. Missed days are simply empty, with no red cross. Today is outlined in green, with a dashed ring holding a faded fruit of today's suggested drink. It's planned, not had yet. Future days are dimmed.
  - Fruit rather than a generic bottle icon: the fruit says which drink it was, so the week shows variety and becomes a small food diary for free.
  - The streak counts consecutive days ("4-day streak. Today's drink makes it 5."), and the best streak is shown for motivation.
- **One insight instead of four lines.** It's a sentence ("Focus went from 2 to 5 since you added Brain Power boosters") with a single sparkline. Missed days are drawn as dashed gaps, never as zero. Today's four scores sit below it as small tiles.
- **Segmented check-in rings in the Insight card.** These replace the four score tiles. Each ring has five segments, matching the 5-step bar in the check-in sheet, so it's clear they're the same answer.
  - It's not a smooth percentage ring: a self-rating out of 5 isn't a measurement, and a ring showing "60% calm" would claim a precision we don't have.
  - Each ring has a "↑ 1 vs week" line, so it tells a trend, not only today's number.
  - The segments fill one by one when the rings scroll into view, and again after a new check-in, so the answers visibly land somewhere.
  - They go in the Insight card, not at the top of Today, because the drink stays the hero.
  - The look is deliberately not the big glowing percentage rings of wearable apps (Whoop, Bevel), so it doesn't read as borrowed.
- **A floating, iOS-style dock instead of a classic tab bar.** A frosted-glass capsule holds the four places (Today, Insights, History, Me). **Order** is a separate green circle on the right, because ordering is an action, not a place. It keeps the familiar "D" and adds an "Order" label, fixing the current unlabelled "D". Calibration is no longer a tab.

---

## Atmosphere and colour

- **Today's drink sets the mood of the screen.** A soft glow at the top, two slow-drifting blurred "liquid" shapes and a light film grain, all tinted by the fruit base: amber for mango, pink for raspberry, fresh green for apple, gold for pineapple. When a check-in changes the drink, the colours blend over about a second. It's the most visible proof that your answers changed something. (Inspired by how wellness apps like Bevel let the background carry the mood, but tied to the product rather than the time of day.)
- **A colour rule.** Green was doing nine jobs, so it no longer meant anything.
  - **Fruit accent** = today's drink: the background, the eyebrow, the main button, today's pill in the week and the planned ring.
  - **Brand green** = the brand and good news: the "D", the streak, "Online" and the ↑ deltas.
  - All accent colours are light enough for dark text on the button.
- **Glass cards.** Secondary sections (This week, Insight) are translucent glass, so the atmosphere shows through. Before, they were opaque black boxes.
- **The hero is a tinted glass card.** I first tried the hero with no box, sitting straight on the atmosphere. It felt unanchored, so it went back into a card, but a special one: glass with a corner glow in the fruit accent and a stronger edge, so it ranks clearly above the other cards. The glass and fruit stay larger than before. The base chip is gone (the fruit already says it), and booster chips show only the booster name so they fit on one line. The key ingredient is in the reason line and will be in the Edit flow.
- **One solid button per screen.** On Today, the dock's Order button is glass with a green "D". "Get this drink" is then the only solid, coloured button, and nothing competes with it.

## Brand

- **Keep the identity** (black, neon green, the DRINK THIS wordmark, the "D") and raise the craft: type, spacing, depth and motion. The client should judge the thinking, not a brand swap.
- The type is Inter for the app UI. On the proposal page, Instrument Serif italic is used for accents.

---

## The proposal page itself

- **Hidden:** noindex meta tag, an `X-Robots-Tag` header in `vercel.json`, and no links from the rest of the site. A password gate gets added at the end (the Bips & Burps gate can be reused).
- **A phone built in code**, not images, so the screens are real and tappable. That quietly shows React skill, which supports Option B.
- **The phone sits beside the story.** It stays pinned while the "why" scrolls on the left, and the estimates are full width at the bottom.
- **A small replay button beside the phone** restarts the morning, so anyone at Posipher can see the check-in again.
- **Estimates are computed from line items** in `Proposal.tsx`, so the totals can't drift apart. The rate is one constant (`RATE`, currently $45/hr).

---

## Recommendation logic

- **The rule in the prototype is a placeholder.** The lowest of the four scores decides what the drink leans into. If every score is 4 or 5, you get a balanced drink. It shows the experience, not a nutrition model.
- **It only uses DrinkThis's real menu, from the recording:**
  - Flavours: Apple, Mango, Pineapple, Raspberry.
  - Boosters: Immunity (antioxidants), Electrolytes (magnesium, calcium, potassium), Stress & Energy (Extramel), Energy (ginseng), Mood + Focus (saffron), Brain Power (sage leaf).
  - The earlier invented ingredients (L-theanine, ashwagandha and so on) have been removed.

| Lowest score | Drink | Base | Boosters |
|---|---|---|---|
| Sleep | Rest & Reset | Raspberry | Electrolytes, Immunity (Energy booster left out) |
| Calm | Calm Focus | Mango | Stress & Energy, Mood + Focus |
| Energy | Clean Energy | Apple | Energy, Electrolytes |
| Focus | Sharp Mind | Pineapple | Brain Power, Mood + Focus |
| All 4+ | Steady State | Mango | Immunity, Electrolytes |

- **The reasons are factual.** They say what went into the drink ("we left out the Energy booster"), not what it does for your body. The EU strictly regulates health claims on food and drinks.
- **The drink card shows the base as an outlined chip and each booster as a coloured chip** with its key ingredient (saffron, sage leaf…). This is how the machine actually builds a drink: a base plus boosters.
- **Small catch:** the current app spells ginseng "Ginsing" on the Energy booster.
- **For discovery:** how the current "Personalised" drink is chosen, who owns the rules (a nutritionist?), and how many boosters one drink can take.

## Still to do

- [x] Decide the This week icon. The proposal is to replace the fruits with small glasses tinted with each day's drink (one repeated shape, colour shows the drink), with today as an empty dashed glass. Waiting on Salil.
- [ ] Polish items from the review: text contrast (12px minimum, brighter greys), missed vs future days in the week, start/end labels on the insight chart, a small DRINK THIS wordmark in the header.
- [ ] Order flow, starting from "Get my drink": show the recommendation first (with why), tweak the flavour or a booster, show a summary.
- [ ] Machine pairing: NFC tap as the main path, QR as the fallback, and a proper state for when camera access is off instead of the current dead end.
- [ ] Dispensing: a live progress screen, then a "how do you feel?" nudge a couple of hours later.
- [ ] Write the "why" copy for each section from this log.
- [ ] Check the page at mobile width.
- [ ] Password gate.

## Premium pass (14 Dec)

- **Quieter backdrop.** The drifting blobs are gone and the top glow is at ~22%. The accent tint lives in the hero card only, so the drink is the one thing that glows.
- **Shorter hero.** Name, "Mango · 330 ml", the art and one CTA. The reason and booster chips fold behind "Why this drink?", which opens on its own right after a check-in (when the reason is the point). Edit became a "Customise" text link. Machine status shows only when the machine is offline.
- **One accent.** Green is off the Today screen except the ↑ deltas. Streak, active tab and the dock "D" use the drink accent. The header streak pill is removed; the streak lives in This week.
- **This week uses bottles, not fruit.** One repeated bottle shape filled with that day's drink colour: it says "you drank" and "which drink" without two icons. Today is a dashed, empty bottle that breathes until it's poured. Fruit stays in the hero, where there's room for it.
- **Dock fade.** Content fades out under the floating dock instead of showing through it.
- Kept the dock's Order button: it's the labelled fix for the old unlabelled "D", and it's glass on Today so it doesn't compete with "Get this drink".

## Premium pass 2 (14 Dec)

- **One loud colour.** The drink colour is the only saturated colour on Today. Metric colours are muted (Calm moved from amber to sage so it can't be confused with the Mango accent). The check-in bars fill neutral grey up to your answer, and only the picked step takes the metric colour.
- **One vessel.** The hero now draws the same bottle silhouette as the week strip, with glass shading, a lit meniscus, condensation, rising bubbles and a contact shadow. The fruit still leans on it. The old CSS glass (`Cup`) is gone.
- **A serif voice.** The drink name, the Insight headline and the check-in title use Instrument Serif (already loaded for the proposal). Other weights came down to 500–600 so less of the screen shouts.
- **Fewer boxes.** This week sits on the page without a card. Day pills have no fill; only today is outlined, future days get a faint outline, missed days are empty.
- **Insight tells one story.** A monotone-smoothed area chart with only the first and last values labelled, plus "2 weeks ago / Today". The four check-in rings left Today; the scores now sit inside "Why this drink?", with the metric that drove the drink highlighted. `Rings.tsx` is kept for the Insights tab.
- The main button's glow is about half as strong.

## Pass 3: back on brand (14 Dec)

Salil's feedback on pass 2: no DrinkThis logo anywhere, the serif was the wrong font, the unboxed This week looked worse, the Insight felt off, the Order button wasn't good, and overall it looked less premium. So:

- **Pass 2 rolled back** except the hero bottle: no serif, This week is back in its card with day pills, metric colours are back to full strength.
- **The brand is back.** The "DRINK THIS…" wordmark (green D, ®) sits top-left like today's app, on pure black. Brand green is for the brand and good news (wordmark, Order, active tab, streak, ↑ deltas); the drink colour is for the drink (hero light, eyebrow, bottles, today's pill).
- **Type is SF Pro** (system font on Apple devices, Inter as the fallback), because it's what the shipped iOS app will use. One family, tuned weights.
- **The main button is white.** It reads as the action without competing with the drink colour or brand green.
- **Order is the green D in the middle of the dock,** raised out of a single five-slot capsule with a black ring, echoing the notch in today's app, and labelled "Order".
- **Insight is one metric, one number, one cause.** Focus 5/5 with ↑ 3, a line that's grey before Brain Power and pink after, with a marker on the day it was added.
- **Check-in rings are back** in their own card ("Yesterday's / Today's check-in"); the scores left the "Why this drink?" panel.

## Pass 4 (14 Dec)

Salil's feedback on pass 3, applied together:

- **No wordmark in the header.** Date and greeting on the left, avatar on the right.
- **The hero is a glass again,** now with detail: tapered walls, a thick base, a lit meniscus, condensation, slow bubbles, a contact shadow and the drink's colour reflected on the table. The fruit is tucked in front of the glass's base instead of floating beside it.
- **This week is smaller and reads like a checklist.** Each day has a 22px token: filled with that drink's colour and ticked = had it; dashed ring in today's colour = planned; faint ring = missed; future days dimmed. Like a workout planner's filled vs dashed icons, but colour stands in for the icon because our "activity" is always a drink. Hover/long-press shows the drink name.
- **The Focus insight card is off Today.**
- **Check-in bars fill like the original:** a lighter tint up to your answer, full colour on the pick.
- **The dock is back to four tabs plus a separate Order button,** made premium: a frosted capsule with a quiet active pill, and Order as a solid brand-green coin with the logo's D and a label, no neon glow.

## Pass 5: polish (14 Dec)

- **Order uses the logo's D:** stem with a rounded top-left corner and a square foot, tall narrow counter. The button is a solid brand-green coin with a soft top light and a dark rim, no neon glow.
- **Lit edges.** Cards and the hero get a 1px gradient border that's brightest at the top (the hero's fades into the drink colour at the bottom), plus a gentle top-to-bottom surface fall-off.
- **CTA:** soft white, centred label, arrow in a dark chip on the right.
- **Hero links** are split: "Why this drink?" left, "Customise" right.
- **This week:** the streak is a green "🔥 4 days" chip in the header; the footer says "Today's drink makes it 5. Your best is 9." under a hairline.
- Header avatar gets a thin ring; type sizes and greys tuned across cards.

## Pass 6 (14 Dec)

- **No ring pulse after the check-in.** Instead the eyebrow changes to "Tuned to this morning", the name fades in and the glass re-pours.
- **"Why this drink?" stays closed by default,** including after a check-in.
- **Week ticks are one colour, brand green,** matching the streak chip. Per-drink colours looked busy; which drink it was shows on hover/long-press. Today is a neutral white-outlined pill with a dashed green ring (the next tick), so amber lives only in the hero.

## Landing page: the opening scroll (14 Dec)

The page now opens with a pinned, scroll-driven story (`Story.tsx`), in the hand-drawn style of the Zantye page (Caveat notes, curved arrows and loose rings that draw in):

1. Today's home screen alone, under the headline.
2. Its five problems drawn on one at a time, in red.
3. Old screen slides left, the redesign arrives on the right, no markings, labelled "today" / "redesign".
4. The redesign moves to the centre.
5. Six decisions drawn on one at a time, in brand green. Their arrows are measured from the live phone, so they stay accurate.

Then the proposal follows. The phone stays interactive; the check-in sheet no longer pops up by itself in the story (the replay button beside the phone plays it). Under 900px wide it falls back to a stacked version with the notes as lists. The old two-column intro and bullet lists are gone; the story replaces them.

### Story, second pass (14 Dec)

- **The redesign opens on the check-in.** After the side by side, the phone centres and the check-in sheet rises and fills itself in (sleep 4, calm 2, energy 3, focus 4), with a note: it's once a day, so it greets you on the first open and has no page or tab of its own. Scrolling on closes it into the tuned drink ("Tuned to this morning"), and the six decisions follow.
- **Smoother:** phone movement now follows the scroll instead of jumping on a timer; captions crossfade; the side by side holds for two beats; the whole story is ~6.8 screens instead of ~8.7.
- **The phone no longer steals the wheel.** Its own scroll is locked during the story (before, scrolling over it scrolled the phone and the arrows drifted). The button beside it hands the phone to the visitor: an empty check-in to try, notes hidden.
- **"Try it yourself" toggle.** A labelled green pill under the phone, offered once the tuned drink is on screen. On: notes fade out, the phone scrolls and taps like the app, a green ring marks it as live, the caption becomes "Your turn · Tap around. It's the real screen.", and a replay button beside the phone opens an empty check-in. The pill becomes "Show notes" to go back. Scrolling back above the redesign switches it off so the earlier beats play as designed.

### Page colour, copy and a fruit picker (14 Dec)

- **The story moved to a warm paper page (#f1eee7).** The phones are black, so on a black page they disappeared into it; on paper they read like product shots, and the hand-drawn notes read like a design review marked up in pen (red ink for problems, deep green for decisions). Neon green is kept for brand moments: "Try it yourself" and the D. The proposal sits in a dark band the page scrolls into, so the switch from story to pitch is deliberate.
- **Fruit picker in "Try it yourself":** Mango, Apple, Pineapple and Raspberry beside the phone. It swaps the flavour base only; the drink name and boosters stay, and the glass re-pours in the new colour with the card light following.
- **Copy tightened** across captions and notes (e.g. "Plenty of numbers. No next step.", "Missed days get red crosses. It feels like a telling-off.", "Order, one tap away, and finally labelled.").

### Header, chapter rail and scroll settling (14 Dec)

- **Header:** avatar and name with "Product design proposal" on the left; "Prepared for [D] DrinkThis by Posipher · Dec 2026" in the middle; a dark "Skip to the proposal" button on the right for anyone who's seen the story before.
- **Chapter rail** on the left (desktop only): six stops (Intro, What's in the way, Before and after, The check-in, The redesign, The proposal), a line that fills as you go, the current chapter labelled, all labels on hover, click to jump. It flips to white over the dark proposal.
- **No hard scroll snapping.** It fights trackpads and the notes are meant to build gradually. Instead, if scrolling stops halfway through one of the two phone moves, it finishes the move in the direction you were going.
- **"Try it yourself" no longer draws a green ring**; the phone lifts slightly toward you with a deeper shadow. "Show notes" scrolls the phone back to the top.
- **Tall screens:** the phone now sits centred in the space under the caption (and can grow to 900px tall), instead of being pinned to the bottom with a gap above it.
- **Paper:** a dotted notebook page: flat cream with a barely-there grain, and a 26px dot grid on the pinned stage so it stays still while the story plays. (A fibre texture was tried first and read as plywood.)
- **Check-in gets room.** It was on screen for under a beat (~240px of scroll, ~50px after the move settled), so it could flash past. It now has three beats (~860px at 900px tall): the sheet rises, the four answers tap in one by one as you scroll (not on a timer), then it holds before closing into the tuned drink.
- **"Try it yourself"** is an ink-black pill with a small pulsing green dot, matching "Skip to the proposal", instead of a neon-green block on the cream page. "Show notes" stays white.

### 04 · And there's more (14 Dec)

- Removed "A paid discovery first" and "What I'd need from you" (with "How I work" and "Not included") from the proposal.
- New bridge between the story and the proposal: "That was one screen. Here's what I'd explore next." Six ideas as taped index cards on the notebook page, grouped Ordering / At the machine / After the drink: "Same as yesterday" reorder, order ahead and pick a machine, tap don't scan, ready on your lock screen, "How was it?", sleep from Health. Signs off in handwriting, "Let's figure out the rest together." with an arrow into the proposal. Added to the chapter rail as "More ideas".
- Thinking on the proposal: the story already answers "how would you approach strategy and design" by showing it, so that prose can shrink a lot. What the story can't answer is the numbers they asked for (discovery hours, hours per screen, React Native hours separately, Option A/B hours, cost, timeline), so those stay, made scannable.
- **Proposal trimmed to numbers.** "Your questions, answered" became "Two options, in numbers." The two option cards come first (cost, hours, weeks, split, timeline). Below, "Where the hours go" shows three compact columns (UX strategy, UI/UX design with "≈ 3–5 hrs per screen", React Native quoted separately) with line items only. Removed the three long "Area" write-ups, their "You get" lists and the old engagement-ideas grid; the story and the ideas section now carry the approach.
- **New ballpark numbers (14 Dec).** Pace: ~3 hrs each weekday + 8–10 hrs each weekend day ≈ 33 hrs/week. Option A: 133 hrs, ~$6,000 (~$45/hr), 4 weeks, Figma files + prototype + handoff. Option B: 200 hrs, ~$6,500 (list $9,000 at $45/hr, $2,500 off, ~$32.50/hr), 6 weeks, built in the app with no Figma files delivered (design system in code, key screens designed before building). The page says "Only $500 more than Option A, for a working app instead of a design file." Scope guard in the fine print: existing APIs, 2–3 new features, two revision rounds, extras at $45/hr.
- **Proposal, premium pass (14 Dec).** Headline "Two ways to work together." Two large option cards (price at display size, "~" for ballpark, Option B with a green glow, a "Save $2,500" badge and $9,000 struck through; Hours / Timeline / Rate facts). Then "What's included": a ✓ / ✕ comparison with Option B's column tinted (A has Figma files, prototype and handoff; B has the build, API and NFC integration, weekly test builds and release support). Then a week-by-week timeline for both options, then "Where the hours go" as three open columns. No wording about designing in code; B just doesn't list Figma files.
- **Proposal moved onto the paper (14 Dec).** The dark band read as a different, plainer site. Now "05 · The proposal" sits on the same dotted page: Option A is a white sheet, Option B a black card like the phones (green glow, "Save $2,500", $9,000 struck, the price circled in green by hand, and a handwritten "Only $500 more, and the app ships." pointing at it). Each card carries the same checklist in the same order with hand-drawn ticks and struck-through crosses, so the two read line by line. Timeline bars are marker strokes (grey for A, neon highlighter for B); hours sit on ruled lines. App Store and Play Store screenshots added to both options (5 hrs each, taken from high-fidelity / key screen design so totals stay 133 and 200).
- **Terms and tidy-up (14 Dec).** Added "Open to negotiation." as a handwritten aside under the option cards (ballpark, happy to talk scope and budget); a one-item "How I work" heading read oddly. "Ownership of the process" and "Your feedback, always" were tried and removed. Removed the timeline. Option B now shows $45/hr with "Effective $32.50/hr after the discount" under it. "Screenshots" renamed to "App Store and Play Store listing assets" (covers screenshots plus Play's feature graphic).
- **Option B extras (14 Dec).** Added two rows to Option B (crossed out on A): "30 days of bug fixes after launch" (free, no hours, scoped in the fine print to things that don't work as built) and "Recorded codebase walkthrough and handover docs" (5 hrs, under the build hours). B is now 205 hrs, list $9,225, price kept at $6,500, so the badge reads "Save $2,725" and the effective rate is $31.71/hr. Both answer "what happens after you leave?" for very little time.
- **Shorter checklists (14 Dec).** With 13 rows the cards felt long and A ended in five crosses. Merged related pairs: audit + journeys, Figma + prototype + handoff, React Native build + API/NFC, bug-fix window + recorded handover. Each card is now 9 rows (A: 6 ticks, 3 crosses). Detail still lives in "Where the hours go".
- **Mobile story: pinned phone, one note (14 Dec).** Below 900px the story used to be a phone followed by a plain list of notes, so nothing tied a note to its spot on the screen. Now the phone stays pinned (about 56% of the screen height) under a short caption, one handwritten note sits below it with a "What's in the way · 2 of 5" / "What changed · 1 of 7" counter, and the matching hand-drawn ring is drawn on the phone. 12 steps, ~60svh of scroll each: five on today's screen, then the check-in (the sheet rises and the answers tap in as you scroll), then six on the redesign. Old notes without a ring get a loose one around the text they point at. Skipped on mobile: the side-by-side and "Try it yourself" (an inner scroll inside a pinned phone fights the page scroll).
- **Kinder tone on today's app (14 Dec).** The notes on the current screen read as blame ("a telling-off", "looks like a crash", "a D with no label"), which can land badly with the team that built it. Each note now says what's there, then what could work better: e.g. "Missed days show as red crosses. A softer mark could keep people going." Caption is now "Great data. Room for a clearer next step."; the chapter label and mobile counter say "Opportunities" instead of "What's in the way". On the redesign, "finally labelled" became "clearly labelled" and "never red" became "simply stay blank". Notes are still drawn in red ink.
- **Fine print removed (14 Dec).** Dropped the paragraph under "Where the hours go" (33 hrs/week and two-day feedback assumption, Option B scope guard, the $45/hr for extras, the bug-fix window's limits). The "Open to negotiation" note already covers that the figures are a ballpark.
- **Mobile story: bigger phone and zoom (14 Dec).** On a real iPhone the pinned phone was about half the screen wide and the UI was unreadable, with empty space under the note. Now the phone takes all the height between the caption (94px) and the note (132px), measured from the 100svh stage so Safari's toolbar doesn't throw it off. On each note the phone zooms (1.2–1.55×, picked from the ring's size) and pans so the ringed spot sits in the middle, clamped so the phone's edge never comes inside the frame; the frame fades at top and bottom. It shows the whole screen for a moment before the first zoom, and stays zoomed out for the check-in so the sheet is seen arriving. Max zoom was 1.85 at first but that lost context on small targets like "Why this drink?". The "scroll" hint moved into the counter line ("Opportunities · 1 of 5 · scroll ↓") so it can't overlap the note.
- **Mobile review pass (14 Dec).** Walked the whole page at 393×660. Fixes: (1) the story now zooms back out over its last stretch, so the redesign leaves the screen whole rather than cropped on the Order button; (2) scroll snaps (proximity) to the middle of each step plus the story's end, so a quick flick can't skip a note, and a gentle scroll past the last note isn't pulled back; (3) the check-in shows all four answers by the middle of its step, where the snap rests (it rested on 3 of 4); (4) the handwritten "Only $500 more, and the app ships." was hidden below 900px; it now sits between the two option cards, pointing down at Option B. Left alone: the ideas cards stack long but read well; the hours list is fine as single columns.
- **Mobile story: Next / Previous instead of scroll (14 Dec).** Scroll-driven steps with snapping felt odd on a phone. The mobile story is now one ordinary screen-high section (no pinning, no scroll snap) stepped with a round Previous button, a green "Next" pill and progress dots (red for today's app, green for the redesign, with a gap between). Each press also scrolls the section flush to the top, so you always land exactly on it. Swiping left/right on the phone does the same. On the last note "Next" becomes "Continue ↓" and scrolls to the ideas. The check-in now plays on a timer when you arrive on its step (sheet rises, four answers tap in). The first zoom waits until the section is mostly in view. Desktop keeps the scroll story.
- **Stepper UX pass (14 Dec).** Walked it at 393×660 and at a small iPhone with toolbars (375×553). Fixes: (1) the first zoom fired on page load, before the story was on screen (IntersectionObserver reports isIntersecting below the threshold); it now waits for 60% in view. (2) On short screens the phone overlapped the "1 of 5" counter because the band had a 300px floor; the floor is now 220px, and below 600px tall the note drops to 22px and the buttons to 42px. (3) Taps on the phone could hit the live app's buttons ("Why this drink?" opens and moves the rings); the phone ignores taps now and they go to the swipe. (4) Next gives a small sideways nudge every few seconds until it's first used, so a reader scrolling by sees the story is steppable (off with reduced motion).
- **Mobile story: back to scroll, one note per swipe (14 Dec).** Buttons were reverted; scroll reads more naturally. The earlier scroll felt erratic because each note was ~400px of scroll and proximity snapping pulled small swipes back, so the first swipe or two did nothing and then a flick's momentum skipped two or three notes. Now, while the story is pinned, the page takes over the swipe: any swipe (over ~18px) moves exactly one note and glides there, so nothing is dead and nothing is skipped; quick repeat swipes queue up one note each. At the first note a downward swipe, and at the last an upward one, go back to normal page scrolling. Arriving with momentum from above stops on note 1; scrolling back up from below stops on the last note. Scroll snapping is gone; a scrollbar drag or wheel that stops between notes finishes the move. Per-note scroll is 45svh (only matters for wheel/scrollbar). The check-in plays on a timer when you land on it; zoom and pan are unchanged; the phone zooms out over the tail after the last note. Desktop is unchanged.
