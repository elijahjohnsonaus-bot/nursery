# Nursery screen and baby app

An always-on screen for the nursery, built for an Amazon Echo Show 8 running LineageOS and Fully Kiosk Browser, and the baby app on every phone. It is one web page (`index.html`), the words behind the baby guide (`guide.js`), and a small Cloudflare Worker (`server/`) that lets every screen and phone share the baby's entries, the settings, the family calendar, the photos and the reminders.

## What it shows

- **The baby app, built the way the Sprouty app works** (the Baby page, and `/#baby` on a phone): what is happening right now, one-tap logging, the leap calendar and a week by week guide, firsts with keepsake cards, play ideas for today, growth on the WHO charts, the vaccination schedule, temperatures and moods, a crying checklist, short reads, history and trends, and reminders sent straight to the phones. See The Baby page.
- The temperature and what the baby should wear: TOG bag and layers, from the room sensor pod when it is reporting, otherwise the live outside temperature (Open-Meteo).
- A **Check now** button under the temperature that asks the sensor pod for a reading straight away (see Sensor pod).
- **Camera**: its own page, the Owlet camera's picture on the Echo and on phones on the home Wi-Fi, through the video bridge running on the Echo (see Camera).
- Sun, rain, air quality and tonight's temperatures.
- A night look (dim amber) that switches on and off by itself. **Day look** or **Night look** in the menu changes it on that device until the next scheduled change (the morning or the evening), and it stays that way if the page reloads.
- Sounds (white, pink and brown noise, a recorded shushing loop (`shush.mp3`), waves, heartbeat) with timers, played on whichever screen you start them on.
- The last feed, the next feed and side, nappies, awake time and the next sleep on the Home and nursery screens, and the week and the leap under the clock on Home.
- Home: the family calendar, the photos, the weather and the baby at a glance, with the nursery screen one swipe away (see Pages).
- The same settings on the Echo, a laptop and a phone (see Shared settings).

## The Baby page

Swipe to it on the Echo, or open `/#baby` on a phone and add it to the home screen. On a phone the tabs sit along the bottom like an app; on the Echo they are in the bar along the top. The day look is a linen canvas with white cards and one colour for each kind of entry (honey for feeds, slate for sleep, sage for nappies, lavender for leaps); the night look is the same layout in dim amber on black. The phone's status bar takes the colour of the top of the page.

Pictures that say something (v59, day look only): the next feed sits on **her sky**, stars and a moon while she is asleep, dusk while she is settling, and the real time of day while she is awake, so the Echo can be read from the doorway. The clock on **Home** sits on the weather outside (sun, cloud, rain, sunrise, sunset, night). The skies are still pictures (`skyHtml`), so there is nothing for the Echo to redraw. Each sound is drawn as what it sounds like and slides while it plays.

### Today

Everything that matters right now, with the log buttons on the first screen without scrolling (one row of six on the Echo):

- **A dose that is due** (from half an hour before its time until it is logged) sits on one line at the very top with a Given button, then turns into the pre-feed countdown with **Feed started**. The rest of the omeprazole card (the other dose, probiotics, check-in, schedule and bottle) is under the log buttons.
- **Since the last feed** inside a ring that fills up toward the **next feed** (see Next feed) and turns rose once it's due, and which side to offer. While a feed is running the ring shows its timer.
- **Sleep**: how long the baby has been awake, when to start settling and the estimated wake window to be asleep in, how many naps are left and roughly when bedtime is, or how long the current sleep has been going. Tap **Sleep** to start one, or to **start settling** first and tap **Asleep** when the baby drops off (so the app learns how long settling takes). At night it just says to keep things dark and quiet. Awake times start from the usual range for the age and adjust to the sleeps you log over the last week. The bar fills with the awake time, and the outlined part of it is when to aim to have her asleep.
- **Sleep type**: each finished sleep shows an estimate of active and quiet sleep (40 minute cycles, active first, half each), up to 3 months from the due date. It is on the history rows and the spreadsheet, tapping a sleep lists its stages, and while she is asleep the sleep card says which one she is likely in. It is an estimate, not a measurement.
- **Quick log**: Breast, Bottle, Nappy, Sleep, Pump and More (mood, temperature, measurement, medicine, a first, a vaccination, a note). Breast and bottle run a timer; finishing a bottle asks how many mL.
- **How's she going?**: one tap logs a mood (happy, calm, fussy, crying).
- **Crying? See what to check**: the usual checks (hungry, tired, nappy, wind, too hot or cold, a leap, too much going on, unwell), ranked by what has been logged: the time since the feed against the next feed, the awake time against the usual awake time for the age, the last nappy, the room temperature from the pod, a leap, and any temperature logged. Then ways to soothe, and who to call.
- **The leap card**: the week, and whether a leap may be happening, about to start, or it is a calm week. Tap it for what you might notice, new skills and how to help. If the last 3 days of logs show more feeding, less or shorter sleep, or more fussy moods than the week before, it says so.
- **Vaccines** when some are due, with **Mark as given**.
- **Play today**: three ideas for the age, fresh each day, ticked off as you do them.
- **Freezer stash**: a card showing how much milk is in the freezer. Tap it to add bags and see what is there (see Freezer stash).
- The last 24 hours as a picture (sleeps along the top, feeds and nappies under them, ending now; tap it for History) with the counts and the nappy guide, today's list (the figure beside the name, the detail under it), then play and a line of encouragement. Tap any entry to change or delete it. **More**, **Something earlier today** adds one that has already happened.
- The first time, it asks who is logging on that phone, the birthday and due date (and girl or boy, for the growth charts), and whether to turn on reminders.

### Sleep

What the sleep side works out, in one place: the sleep strip (awake time against the usual, or how long the nap has run, with the Sleep button), how much sleep she has had, split into night (bedtime to 8 am) and day (8 am to bedtime). Bedtime is the one set in Settings, else the one learnt from the log, else 8 pm, and a sleep that starts within the hour before it and carries on counts as night. You get last night and its longest stretch, naps today, everything since bedtime, and the last 24 hours. Then the sleep plan: the awake time between sleeps (learnt from the last week of sleeps, or the usual for the age), when the next sleep is due, how long a nap usually lasts, bedtime, and how many naps and hours of sleep are usual at this age. Below that, hours asleep each day for the week with night and day in two colours, when the sleeps fell on each of the last 7 days (each line starts an hour before bedtime). Tap any bar or line to see what is behind it, as you can on the History charts, the growth chart dots and the leap timeline, today's sleeps (tap one to change it), a button to add a sleep that has already happened, and the sleep and safe sleep reads.

### Sleep plan (a view inside Sleep)

The Sleep tab has two views: **Sleep** (above) and **Sleep plan**, the 3-step plan from the sleep course in the Johnson's Hub app (Children, Resources, Sleep course), for 4 to 12 months. The tips are short notes in our own words; each section's **Read more** opens its lesson in the hub (which needs the hub's own sign-in). It is always open. Before 4 months (corrected age, or actual age if you pick that) a note at the top says the settling steps are for 4 months on, and gives the date. It works off the sleeps and feeds already logged.

- **1. Sleep need**: the average sleep in 24 hours over the last 7 days, plus a tap for mostly happy (that is the need) or cranky a lot (up to an hour more).
- **2. Daily rhythm**: wake time, bedtime, naps and nap length make a day plan, with the longest awake time before bed and time left for night feeds, set against the need. Saving also sets the bedtime the rest of the app uses. A week's trial is counted.
- **3. Settling**: pick Supported Accelerated, Quick Fade or Slow Fade, then a shared phrase, the waits and any tweaks. Start settling runs the timer: Supported Accelerated waits (30 s, 1, 2, 3, 4 min by default) with an optional 2 minute cuddle every 10 minutes, Quick Fade pat 10 minutes then cuddle 2, and Slow Fade's step by step stages. The timer lives on the running sleep entry, so every phone sees it, and /api/glance gives it to the widget as `settle`. An optional soft beep marks the end of a wait on that phone. A nap settle that ends with no sleep is kept as a Settling entry.
- **Night wakes**: a 2 to 5 minute wait timer, whether a feed is due within the hour (feed now, or the non-feeding parent resettles), and whose turn that is, from who logs breast feeds.
- **Naps**: the 30 minute settling limit, woke happy or grumpy after a nap (grumpy offers a 20 minute resettle), and the power nap tip while a nap is being dropped.
- **Progress**: bedtime settling minutes and night wakes for 14 nights, recent settles, day 1 to 5 reminders to stick with it, and a checklist when sleep has been worse for a week.
- **Changes**: signs a nap is ready to go (from the logs and a checklist), 5-day swaddle weaning, and from 6 months dropping night feeds, with a note to check with the nurse or GP first.
- **Routines**: bedtime (about 25 min) and nap (about 10 min) checklists to tick as you go, kept on that phone.

The plan's choices are one shared setting (`pip.zplan`). Sleep entries can carry `zm` (approach), `zt` (the timer) and `wk` (how she woke).

### Leaps

- **Counting from** the due date or the birthday: tap to switch, any time. The due date is how leaps are usually counted and suits a baby born early (corrected age). It also sets the week by week guide, the awake times and the growth charts. Vaccinations always go by the birthday.
- **The leap calendar**: a timeline and the 11 leaps with their dates (the ten leaps and the clingy phase around 6 to 8 months, as Sprouty counts them). Tap one for the details.
- **This week** and **coming up**: what is happening in the body and brain, moving, talking and people, and something to try. Week by week to a year, then month by month to three.
- **Firsts** are no longer a section on the Leaps tab (taken off in v41, since Milestones covers them). A first can still be saved from the Log (First) or from a milestone, and each one still makes a **keepsake card** (with the photo, the date and the age) to save or share from History. Photos for firsts are kept apart from the family slideshow.
- **Play today**, and more ideas for the age.

The dates are a rough guide: every baby is different, and the research on exactly when fussy phases happen is mixed. The **About leaps** read says so too.

### Health (a view inside Stats)

There is no separate Health tab: it is the **Health** view at the top of the Stats tab, so the Corrected age / Actual age tick above it drives the growth charts too.

- **Growth**: weight, length and head on the WHO growth standards (the same charts as the NSW Blue Book), with the 3rd to 97th percentile lines and the percentile for the latest measurement. **Corrected age** or **Actual age** buttons on the chart switch how it plots (and the percentile with it); it starts the same as the rest of the app, and each device remembers its choice.
- **Vaccinations**: the National Immunisation Program schedule (current from October 2026) by the birthday, each one due, overdue, given or coming up. Tap one to mark it as given.
- **Temperature**: log one and it says what it means, including that a baby under 3 months with 38°C or more needs a doctor straight away.
- **Medicine** (each daily reminder listed once a day with a Given button and today's tick; one marked With the omeprazole, such as Probiotics, sits in the omeprazole card on Today and Health instead, with its dose, set from Edit; the probiotics bottle tracking was taken out in v60), the **crying checklist**, **short reads** (leaps, sleep and awake times, safe sleep, is she getting enough, crying and settling, fever, tummy time, growth charts, vaccinations, starting solids, teething, looking after yourself) and **help** numbers to tap and call.

### Milestones (a view inside Stats)

Development tracking along the lines of the paid part of Kinedu, with our own list. **Milestones** is the third view in the Stats tab (after Overview and Trends), so the **Corrected age / Actual age** tick at the top of Stats switches every comparison on it.

- **Skills age**: at the top, beside her corrected and actual age. It is worked out from the answered milestones only (unanswered ones don't count either way). Each milestone has an S-shaped curve for how many babies do it at each age (1 in 10 at its start, half when it is often seen, 3 in 4 by when most do it), and skills age is the age that best fits all the answers together (Yes = 1, Starting = a half, Not yet = 0; maximum likelihood, `msSkillsFit`). It also shows the range the answers can't tell apart. With only Yes answers there is no ceiling, so it says "at least".
- **Check in**: asks about the milestones around her age one at a time: Yes (does it most of the time), Starting, Not yet or Skip, with Back to change the last one. It covers up to 4 weeks past the older of her two ages, and asks again about Starting and Not yet ones after 2 weeks. **Answer all ages** (and **Keep going with older ones** at the end of a check-in) goes on through every milestone not answered yet, up to 2 years.
- Every answer can be changed with one tap, in the checklist or the milestone's sheet. A saved first counts as Yes until an answer is picked.
- **Areas**: Moving and hands, Thinking and exploring, Talking and understanding, People and feelings. Each shows her count on a bar shaded from what most babies her age do to what the earliest starters do, with a line for what is often seen, a label (On track, Ahead for her age, Worth practising, Check in to see, Starts soon) and a skills age for that area. Tap an area to open its list and chart.
- **Coming up**: the next three milestones, with a way to help.
- **Over time**: milestones done by age, like a growth chart, against the usual range for each age.
- **Checklist**: by skill (17 of them), around now or birth to 2 years, with Yes, Starting and Not yet on each row. Tap a milestone for its window, the day it started (changeable), how to help, and **Save as a first too**. A first saved on the Leaps tab that matches a milestone (first smile, rolls, sits, first word and so on) counts as Yes from its day.
- A gentle note shows when milestones that most babies are doing by now (plus 4 weeks) are marked Not yet, suggesting a mention to the child and family health nurse or GP.

The 104 milestones are `MILESTONES` and `MS_AREAS` in `guide.js`, written for this app from the CDC's "Learn the Signs. Act Early." checklists, the Raising Children Network and the Sydney Children's Hospitals Network: each has the week some babies start, when it is often seen, and when most babies (about 3 in 4) are doing it. The answers are one shared setting (`pip.ms`, `{ id: 'y20261222' }`, y for Yes, s for Starting, n for Not yet, and the day), so every phone and the Echo see the same. The Milestones view and Ask both use them. The "How the milestones work" read explains it. It is a rough guide, not a test.

### Stats

Kept short on purpose (simplified in v41). A **Corrected age / Actual age** tick at the top (the same one as the growth charts in Health) decides which age the comparisons use, then four views: **Overview**, **Trends**, **Milestones** and **Health**. **Overview** shows daily averages over the last 7 or 30 days for the numbers that matter most: sleep a day, naps, longest sleep, awake time between sleeps, feeds a day, bottle mL a day and wet nappies, each with the usual range for that age and a marker for where she sits (a number with nothing logged is left out). **Trends** shows any one of those numbers as bars over the shaded usual range, for the last 14 days or the last 12 weeks; tap a bar to see it. Averages leave out today and days with nothing logged. The ranges are published guidance (`STATS` and `WAKE` in `guide.js`, sources in the "How the Stats comparisons work" read), not data from other babies, and being outside one is never called a problem.

### History

- **Day by day**: any day, with its totals, and **Add an entry for this day** (including a feed or sleep that has already finished).
- **The week**: a rhythm chart of the last 7 days (sleep, feeds and nappies on a 24 hour line), the usual time between feeds, the longest stretch, the longest sleep, averages, charts, and a summary to read out at appointments.

### Settings

Every setting is in this one tab, as a short list that shows how each one is set now. Tap a row and it opens in place, one at a time (`bSec` and `Baby.sec`): who's logging, reminders, daily reminders, the baby, next feed, bedtime, the nappy guide, screen, location and bags (shared settings and passcode, this screen's logging and main page, location, sleeping bags, night look), photos, and your data. The Menu's Settings button opens this tab, on the passcode if the site is locked.

Who is logging on this device, reminders on this device, the baby's name, birthday, due date, what leaps count from, girl or boy, a bedtime to aim for (or leave it to work out from the sleeps logged), next feed gaps, daily reminders, the nappy guide, and your data (sync now, download a backup, download a spreadsheet, restore from a backup, reload this device's copy).

### Ask

The sparkle button at the top of the Baby page opens **Ask**: type a question about the baby ("How did she sleep last night?", "How many wet nappies today?", "Is her weight on track?") and Gemini answers from her entries. The screen sends a plain-text snapshot with each question: her name and age, daily totals for 14 days, every entry from the last 7 days, all measurements (with the WHO percentile for the latest weight), vaccinations, firsts, recent medicines, temperatures and notes, the sleep plan and the room temperature. Every sleep is written out with its start, end and length, and the totals people ask about (right now, last night from bedtime to 8 am, naps from 8 am to bedtime, since bedtime, the last 24 hours, each sleep day) are worked out in the app rather than left for Gemini to add up. It follows on from the last few questions in the sheet. Her log is the source for anything about her; for general questions (is that enough sleep for her age, what is normal) Gemini also uses what it knows and Google Search, and says which part is from her log and which is a general guide. If the search is refused or out of quota, the same question is asked again without it. It is a general guide, not medical advice, and it points to a doctor or the child and family health nurse for anything worrying.

Setting it up: the Gemini key is never kept in this repo or in the page. Either add `GEMINI_API_KEY` as a secret on the Worker (Settings, Variables and secrets), or open Ask once and paste the key. A pasted key is kept in the Worker's private store, so every phone and the Echo can use it, and **Change key** in the sheet replaces it. A secret on the Worker wins over a pasted key. `GEMINI_MODEL` (optional) picks the model; the default is `gemini-flash-latest`, falling back to `gemini-2.5-flash`.

Limits: 60 questions a day (it starts again overnight), so a leaked address can't run up a bill. Entries are sent to Google when you ask, and on a free key Google may use them to improve its products. Keep the address to yourselves, or lock the site with a passcode (below).

### Chat

One shared family chat for every screen: phones, the Echo and a laptop. It's handy when someone's phone isn't working.

- Open it with the speech-bubble button at the top of the Baby, Home and Nursery pages, or Menu, Chat. It opens as a page of its own, laid out like a group chat: everyone's messages on the left with their name, yours on the right, a line for each day. The back arrow (top left) goes back to where you were. A red number on the chat button counts messages you haven't seen.
- Tap **Elijah**, **Molly** or **Echo** next to Sending as, above the message box. Each screen remembers its own choice, so on the Echo just tap the name of whoever's writing.
- Type and tap the send arrow (or Enter), or tap a quick message (Can you come here?, On my way, All good, Feed time, Thank you), which saves typing on the Echo.
- A screen with the app open shows a banner at the top when someone else writes. Tap it to open the chat.
- Phones with reminders on (Settings, Reminders) get a notification for each new message from someone else while the app isn't open, day or night. Untick **Chat messages** there to stop them.
- The site keeps the last 300 messages. Like the Echo remote, each screen keeps one connection open while the app is on screen (`/api/chat`, `server/chat.js`), so it counts one Worker request when a screen connects, not one per message.


### Asleep and woke up

When someone logs her falling asleep (or a settle turning into sleep) or waking up, every other phone with reminders on gets a notification, for example "Vienna is asleep. Logged by Molly at 7:42 pm." or "Vienna woke up. Slept 1h 05m. Logged by Elijah at 8:47 pm." The phone that logged it gets nothing. It works however it was logged (Sleep button, Today, the settling timer, the Echo), rides on the sync the phone makes anyway, and only goes out for something logged in the last 15 minutes. Between 10 pm and 6 am it only goes to phones with **Overnight too** ticked. Untick **Asleep and woke up** in Settings, Reminders to stop them on a phone.
### Sounds

Sounds is its own page, one swipe right from the Baby page (or Menu, Sounds on any screen). It starts and stops a sound, picks it, sets the volume and sets the timer (30 minutes, 1 or 2 hours, in the morning, or never). The Play and Stop button stays at the bottom of the screen. An iPhone may stop a sound when it locks.

**Plays on**, under the sounds, is set on each screen:

- **This screen** (the default): the sound plays here and nothing is sent anywhere.
- **The Echo**: this phone is a remote. Every tap goes to the Echo and the sound plays there, not on the phone. The note under the choice says when the Echo has it ("Playing on the Echo"), or that it hasn't answered.
- **This is the Echo**: set once on the Echo. It plays its own taps and anything sent from a phone set to The Echo. A screen that was already set up as the nursery screen starts on this by itself. If the Echo's browser won't make sound until it is touched (after a restart), the pill says "Tap here to start the sound" and the phone says so too.

How it works: each screen keeps one WebSocket open to this site (`/api/remote`), handled by a Durable Object (the `nursery-remote` store, in `server/store.js`) that passes each message to the other screens and keeps the latest "what should play" for a screen that connects later. Cloudflare counts a Worker request only when a screen connects, not per message, and the connection hibernates between messages, so a day is a few dozen requests (the Echo reconnecting now and then, and a phone each time its Sounds page opens). The screens send "ping" every 45 seconds, which is answered without waking the Durable Object. (The first remote, removed on 11 Dec, had the Echo ask `/api/sound` every 4 seconds, about 21,600 Worker calls a day for the Echo alone, which used up the free 100,000. A second try through ntfy.sh, a free message relay, was dropped because ntfy refused the phone's messages.) The Echo stays connected; a phone connects while its Sounds page is open. The Echo keeps what it is playing on itself, so a reload or a restart carries on; a start sent while the Echo was off is dropped if it is more than 10 minutes old. Under the choice, a small line shows whether that screen is connected and when it last sent and heard something, to see where it stops if it doesn't play. With a passcode set, the screens send it in the connection's address (`?pass=`), since a browser WebSocket can't carry a header.

### The medicine taper

On the Baby page (Today and Health): an omeprazole weaning plan with a dose card, a 15 to 30 minute pre-feed timer, the bottle and its use-by date, a calendar, phase extensions, a daily check-in with warnings, and a summary to copy for the paediatrician. Dose reminders come through the app's own reminders (Settings, Reminders, Medicine doses). A dose that isn't logged is reminded again after an hour and then every 2 hours until 10 pm; the server checks the log before each one. Check the plan with the prescriber before using it.

### The guide

The words for leaps, the week by week guide, firsts, play ideas, the short reads, the encouragement, the vaccination schedule, awake times and the WHO tables are in `guide.js`, written for this app from public guidance (Raising Children Network, healthdirect, Red Nose, NSW Health, the National Immunisation Program, ASCIA, WHO). It is general information, not medical advice. `{She}`, `{she}`, `{Her}`, `{her}` and `{him}` in the text become she or he (or the baby's name) to match the Girl or Boy setting.

## Reminders

Reminders come straight from the app, with nothing else to install. Each phone turns them on for itself:

1. On an iPhone, add the app to the Home Screen first (open `/#baby` in Safari, Share, Add to Home Screen) and open it from the icon. Android and a laptop work in the browser.
2. Baby, Settings, **Turn on reminders**, and allow notifications. A test arrives straight away.
3. Choose which kinds that phone gets: **Next feed** (at the time it is due), **Naps and bedtime** (a start-settling nudge 10 minutes before the next sleep, and 20 minutes before bedtime), **Weekly update and leaps** (9 am on the first day of each week, and when a leap may be starting), **Vaccines and daily reminders** (a week before and on the day vaccines are due, and the daily reminders in Settings, like vitamin D), and **Overnight too** (10 pm to 6 am, off unless ticked).

How it works: every screen works out the same plan from the shared entries and settings and posts it to `/api/push` whenever something changes (and every half hour, so the days ahead roll forward). The plan worked out from the newest change wins. The Worker's storage sets an alarm for the next reminder, sends it to each phone that wants it, then sets the alarm for the one after. The keys that sign the messages are made by the Worker the first time and kept in its private store, so there is nothing to set up in Cloudflare. A phone that removes the app or turns notifications off is dropped automatically. Tapping a reminder opens the Baby page.

## What to wear

The bag and layers follow the ergoPouch Room Thermometer and What To Wear Guide, one row per 2 degrees. A temperature uses the nearest row (25 and over is the 26 row, 23 to 25 is the 24 row, and so on down to 15 and under). The main line is the first option on the card's row (the lightest bag), and the "Or" lines are the other bag on the same row, then a blanket version.

| Row | Main | Or |
| --- | --- | --- |
| 26 and over | 0.2 bag, nappy | |
| 24 | 0.2 bag, short-sleeve bodysuit | 1.0 bag, nappy |
| 22 | 0.2 bag, 1.0 growsuit | 1.0 bag, 0.2 growsuit |
| 20 | 1.0 bag, 1.0 growsuit, singlet | 2.5 bag, 0.2 growsuit |
| 18 | 2.5 bag, 1.0 growsuit | 3.5 bag, 0.2 growsuit |
| 16 | 2.5 bag, 1.0 growsuit, singlet | 3.5 bag, 0.2 growsuit, singlet |
| 14 and under | 3.5 bag, 1.0 growsuit, singlet | |

Blankets are not on the card. The rule used is that one light cotton or muslin blanket stands in for a 0.2 TOG layer, so a 0.2 TOG growsuit (or a long-sleeve bodysuit) can be a short-sleeve bodysuit plus a light blanket, tucked in firmly. Red Nose says blankets over a sleeping bag are not generally needed and can add to overheating or cover the face, so the bag and layers are the first choice. Only the bags ticked in Settings are used, and the rows and rules are in `STATES` in `index.html`. The bar under the temperature (`bagScale`) shows those bags from cold to hot with a marker at the temperature now, so you can see how close the next change is.

## Camera

The **Camera** page (second page, or Camera in the menu) shows the Owlet camera's live picture, using a small video bridge that runs on the Echo itself (in Termux). The bridge talks to the camera and serves a page at `http://127.0.0.1:1984/stream.html?src=NAME` on the Echo, and at the Echo's address on port 1984 for phones on the home Wi-Fi. It asks for a login (user `viewer`) from anything that is not the Echo itself.

- **The address is typed on each screen** (Camera, Camera address) and kept only on that screen. It is never synced and never sits in this file or the repo. The Echo uses `127.0.0.1`; a phone uses the Echo's address.
- **It only runs when asked.** The camera takes one connection at a time, so the picture starts when you tap **Start camera** and stops on **Stop camera**, when you swipe to another page, after the time chosen under **Keep watching**, or when the app is left. The choice is per screen: 10 minutes (the default), 1 hour, or **Until I stop it**, which suits the Echo. While it runs the Owlet app can't use the camera, so stop here, wait about 10 seconds, then open the Owlet app. The page says this too. The screen doesn't wander back to the main page while the camera is on.
- **Home Wi-Fi only.** Nothing is exposed to the internet. Away from home the page just shows no picture.
- **If the picture is blank**, **Open camera page** opens the same page on its own. Do that once on a phone to log in, then come back. Chrome 142 and later may ask whether this site can reach devices on your network; allow it. The code for this is the `Camera` block in `index.html` (search for `camera`).

## iPhone widget

A website can't make a Home Screen widget by itself, so the widget is a small script for the free Scriptable app (`widget/nursery-widget.js`). It reads `/api/glance`, a read-only summary from the Worker, and shows:

- the last feed (or "feeding now"), and when the next one is due (red once it is overdue);
- sleep, said the way the app's sleep strip says it: asleep or settling and for how long, or awake for how long with the next sleep (red "Ready for sleep" once she is past her usual awake time), and at night the widget goes dark and amber like the app;
- the last nappy and today's wet and dirty count;
- the room temperature (only while the pod's reading is fresh).

The times are worked out each time the widget refreshes (they don't tick on their own). The script asks iOS for a refresh every minute (`REFRESH_MINUTES` at the top), but iOS decides how often it really happens, usually every few minutes.

Set it up once: install Scriptable, make a new script called Nursery, paste in `widget/nursery-widget.js` (open `/widget/nursery-widget.js` on the site to copy it), then add a Scriptable widget to the Home Screen, long-press it, Edit Widget and pick Nursery. Small and medium sizes both work. If the site is locked, put the passcode in the `PASSCODE` line at the top of the script. Tapping the widget opens the app in Safari, because iOS has no way to open a Home Screen web app from a widget (`webapp://` was tried and only opens Scriptable). The running times (since the last feed, sleep, the last nappy, overdue) tick on their own without a refresh. New feeds and nappies appear when iOS next refreshes the widget, which it decides itself (usually every 15 minutes or more). With no signal it shows the last reading it had, marked offline.

`last24` in `/api/glance` holds her sleeps, feeds, wet and dirty nappies of the last 24 hours as times, the same marks as the ribbon on Today. The Nursery Sleep widget (made in Claude, not kept in this repo) draws them on its bigger sizes.

`/api/glance` follows the app: the next feed is one gap (Settings) after the last feed started, and "since last feed" counts from when the last feed started (`feed.since`; `feed.endedAt` carries the same for widgets pasted earlier, and `feed.stoppedAt` is when the baby stopped). It is open unless the site is locked, like everything else here, so anyone with the site address can read it. The sleep plan (`plan`) is the same one the Today tab shows: awake times for her age (due date or birthday, as chosen in Settings), learned from the last week of sleeps, with the bedtime from Settings or worked out. The widget sends `?off=` (its minutes east of UTC) so day and night follow the phone's clock, and `WAKE` in `server/glance-data.js` must match `WAKE` in `guide.js`.

## Pages

The screen has five pages, in this order: **Sounds** (first, one swipe right from Baby), **Baby** (the main page, where you log), **Home** (the clock and date, the week and the leap, the weather, the family calendar, a slideshow of the family photos and the baby at a glance) and the **nursery screen** (the temperature, TOG bag and layers, the baby band and tonight's temperatures) and **Camera** (last). Swipe between them. The dots at the bottom show which page you are on and can be tapped, and on a laptop the arrow keys work too. **Menu** (top right on every page) goes straight to any page, Ask, Settings, or the night or day look.

- **The main page** is where the app opens in the day look and where a screen left alone goes back to. It's the Baby page unless that device is set to Home in Settings, This screen, Main page (each device chooses for itself, so the Echo can stay on Home if you'd like).
- The night look opens on the nursery screen, and the day look moves back to the main page when it starts. If someone is in the middle of using the screen when the look changes, the page is left where it is, and a phone never moves by itself.
- In the day look, the other pages go back to the main page after 2 minutes without a touch (not while a sheet is open or the camera is on, and not on a phone held upright).
- On the Echo the Baby and Camera pages show the time in the top bar.
- The photo slideshow runs in its corner of Home all day in the day look, and full screen only starts when you tap it.
- Tap the photo on Home to see it full screen, the baby band or the leap line to go to the Baby page, or anywhere else for the buttons.
- `/#baby`, `/#camera`, `/#home` and `/#nursery` open a particular page.
- Home only shows the calendar and photos when the site's sharing is working (see Shared settings), and says what is missing when it is not.

## Putting it online

The site runs as a Cloudflare Worker. `wrangler.jsonc` and the `server/` folder do it: `server/worker.js` answers `/api/`, the page and its files are served from the top folder, and `server/store.js` (a Durable Object with SQLite storage) keeps the baby's entries, the shared settings, the photos, the room reading and the reminders. The free plan has no monthly credits. It allows 100,000 requests a day, and if a daily limit is ever reached it clears the next day instead of taking the site offline.

Every push to `main` on GitHub redeploys it. Open screens pick up a new version by themselves, the same way the Telly app does: the page asks `/api/version` which version is live when it opens, each time it comes back to the front and every 5 minutes, then fetches the new page, keeps it as the copy the phone opens with, and reloads. The Echo only does this in the day look with nothing playing or open; a phone does it as it comes back to the front or once it has been left alone for 20 seconds. Nobody needs to refresh or add it to the home screen again. Bump `VERSION` in `index.html` with every push, since that is what `/api/version` reads. If the signal is slow, `sw.js` waits a second and a half, then opens the copy kept on the phone, and the page swaps itself to the newer version once that has arrived and nobody is using it.

To set it up from scratch:

1. Make a free account at dash.cloudflare.com.
2. Workers & Pages, Create application, Import a repository, and connect GitHub. Choose this repo and the `main` branch. Leave the build command empty and the deploy command as `npx wrangler deploy`. The Worker's name must stay `nursery` to match `wrangler.jsonc`.
3. When the first build finishes the site is live at `https://nursery.YOUR-SUBDOMAIN.workers.dev`.
4. Open the Worker, Settings, Variables and secrets, and add what the site needs (they are kept when the site redeploys):
   - `CALENDAR_FEEDS` (as a secret): the calendar links, as described under Calendar below.
   - `CALENDAR_TZ`: only if the time zone is not Australia/Sydney.
   - `NURSERY_PASSCODE` (as a secret): only to lock the site (see Locking it).
5. Point Fully Kiosk and any phone shortcuts at the address.

To run it on a laptop: `npm install`, then `npx wrangler dev`, and open `http://localhost:8787` (localhost, not 127.0.0.1, which the page takes to be the sensor pod).

## Shared settings

Every device that opens the address uses the same settings, so there is nothing to set up on each one. Type the due date on a phone and the Echo already has it.

What is shared: the baby's name, birthday and due date, what leaps count from, girl or boy, the bedtime to aim for, the daily reminders, the freezer stash, the time between feeds, the nappy targets and whether the 24 hour guide shows, the location, night start and end times, which TOG bags are listed and how often the slideshow changes photo. What stays on each device: "Logged as" (so each phone shows its own name), whether that screen can log, the main page, and which reminders that phone gets.

How it behaves:

- A device joins by itself the first time it opens the page. It takes on whatever is already shared, and anything only that device had is then added.
- A change on one device reaches the others within a minute, or straight away when a screen is opened.
- Each setting is saved on its own, so changing the night times on one device and the location on another keeps both. If two devices change the same setting, the later save wins.
- If the server is unreachable, each device keeps working with its own settings and catches up later.
- Settings are kept in the Worker's private store, never in this repo.

The site is open: anyone who has the address can use it, and that includes reading and adding the baby's entries. Keep the address to yourselves. That also applies to the family calendar and photos.

### Locking it (optional)

To require a passcode, add `NURSERY_PASSCODE` as a secret on the Worker (Settings, Variables and secrets). Every device then needs that passcode once. Either open this link once on each device (the part after `#` is never sent to a server, and is removed from the address once saved):

`https://YOUR-NURSERY-SITE/#key=YOUR-NURSERY-PASSCODE`

or type it into Settings, Shared settings, and tap Connect. Delete the secret to go back to open.

## Family calendar and photos

What's coming up on the family's calendars shows on Home, and the family photos run in its corner. They work on any device that has shared settings (above), which is every device that opens the site. If the site is locked, the screen needs the passcode first.

### Calendar

Each person shares their calendar as a link, and the links go into the Worker's settings in Cloudflare, not into this repo:

1. On an iPhone, open Calendar, tap Calendars, then the (i) next to the calendar, turn on Public Calendar and copy the link. (On a Mac, right click the calendar and choose Share Calendar, then Public Calendar.) Any calendar that gives an `.ics` or `webcal://` link works too. For Google Calendar, open Settings on a laptop, click the calendar under Settings for my calendars, then Integrate calendar, and copy the **Secret address in iCal format** (it ends in `basic.ics`). The other Google links, such as the shareable link with `?cid=` in it, open a web page and the screen will say so. A calendar's link shows every event in that calendar, so make a separate Family calendar rather than sharing your main one.
2. In Cloudflare (the Worker, Settings, Variables and secrets), add `CALENDAR_FEEDS` as a secret with one person per line (or separated by `;`), as `Name|#colour|link`. The colour is optional, and can also be the word `rainbow`.

   ```
   Elijah|#2E72B2|webcal://p12-caldav.icloud.com/published/2/AAAA
   Molly|#C2548A|webcal://p12-caldav.icloud.com/published/2/BBBB
   ```

3. Optional: `CALENDAR_TZ` sets the time zone (default `Australia/Sydney`).

The screen lists the next 14 days under Today, Tomorrow and then dates. Each entry has its person's colour, the time (or All day), where it is and who it is for. Events that have finished today are dimmed. Repeating events, all-day and multi-day events and cancelled events are handled. If one calendar cannot be read, the others still show and the screen says which one failed. The last calendar is kept on the device, so it still shows if the Wi-Fi drops.

Anyone with that link can read that calendar, so share only calendars you are happy to have public, and keep the links private. They are only ever kept in that secret. While the site is open, anyone who has the nursery site's address can see the family calendar, so lock it (above) if you want it private.

### Photos

Add and remove photos in the app itself: Settings, then **Photos** (on the Echo tap the screen, then Settings; on a phone use Menu on the Baby page, then Settings). Tap **Add photos**, choose as many as you like, and each is shrunk, saved as a plain JPEG without the camera and location details, and added. Tap the little x on a photo twice to delete it. Up to 300 photos are kept.

The photos show as a shuffled slideshow in the corner of the Home page, all day in the day look, so the time, weather and calendar stay on screen. Under Photos, **Changes every** sets how long each photo stays up: 5, 10, 20 or 30 seconds, or 1 minute. It applies to the Home slideshow and to full screen, and every screen shares it. Each lap through the photos is shuffled again, and a lap never starts with the photo that has just been shown. With no photos, Home says so and points here.

Full screen is only ever started by you: tap the photo on Home (a blurred backdrop so nothing is cropped). Tap anywhere to close it. It also closes by itself when the night look starts. Nothing starts it automatically.

Photos are kept in the Worker's private store, never in this repo. While the site is open, anyone who has the site's address can see, add and delete photos, so lock it if you want them private.

## Logging

Everything is logged on the Baby page (tap the baby band on Home or the nursery screen to get there):

- Breast feeds run a timer for each side and switching banks the time. Only one feed runs at a time. Starting a feed picks the side to offer next.
- **Pause** stops the timers while the baby comes off (a burp, a nappy change) and **Resume** carries on. Tapping a side while paused resumes on that side. Stopping a paused feed ends it at the moment you paused, so the feed's finish time is right even if Stop is tapped later.
- **Bottle** starts a timer just like a breast feed. Finishing it asks how many mL, expressed or formula.
- A time field left alone means "now" at the moment you save. Change it to log something that has already happened.
- Every log shows a message with **Undo** for 8 seconds, and every entry shows who logged it. Each phone sets its own name once (a banner asks the first time). The Echo logs under the name set in Settings, This screen (default "Nursery screen"), and logging can be switched off there.
- Entries are saved on the device first and sent to the server straight away. With no signal they wait on the device and are sent, once each, when it is back, so a flat spot in the Wi-Fi or a lift loses nothing. Before changing a feed that is already running, the screen checks the server first, so a change made on a phone a moment ago is not overwritten.
- Everything shown on the Echo and on every phone is the same list, and a change on one appears on the others within about 15 seconds (straight away when a screen is opened). A tab nobody is looking at asks every 5 minutes instead.
- The list lives in one Durable Object (`syncEntries` in `server/store.js`), which keeps it in memory while awake and merges each save in one step. "Anything new?" costs next to nothing however long the history gets, and two phones saving at the same moment can't lose each other's entry.

**How the numbers count** (v67, the same on every screen, in Ask and in `/api/glance`). A feed is one sitting: any feed, breast or bottle of any size, that starts within an hour of the start of the feed before it is part of that feed (v68, his pick), so 70 mL then 50 mL half an hour later is 1 feed of 120 mL, and the top-ups are listed under the totals. A nap is one go at sleeping in the day: day sleeps with 20 minutes or less awake between them are one nap (`NAP_JOIN`), the sleep adds up, and the stir is neither sleep nor an awake time. Awake between sleeps only counts gaps over 20 minutes. At night a wake is 5 minutes or more up between two sleeps (`WAKE_MIN`). Longest sleep is the longest single stretch. Entries are never changed by any of this.

**Since last feed** counts from when the last feed started, from the same feed the next feed is timed from (so with a top-up within the hour, both count from the first feed and add up to the gap), on Today, the nursery and Home screens, the crying checklist and the widget. While a feed is running the ring shows its timer instead. The finish time (when the baby stopped, not when Stop was tapped) is still kept for the last 24 hours and the wind check. A feed saved before Pause existed whose side timers add up to far less than its start to finish (for example 16 minutes on the breast but closed an hour later) finishes at the end of the timers. Open the feed on the Baby page and save it to set the finish time yourself.

**Next feed** is timed from when a feed *starts*, not when it ends: a feed that starts at 3:00 pm and runs until 3:30 pm still means the next one at 6:00 pm with the default 3 hour gap. It's one gap, day and night. It counts from any feed, breast or bottle, and a top-up that starts within an hour of the one before it is treated as part of it, so the schedule stays with the first (a feed at 4:41 pm and another at 5:20 pm still means 7:41 pm). Since v68 any feed, breast or bottle of any size, within the hour of the start of the first one is a top-up. It shows on the nursery and Home bands and the Baby page, turning red when it is due. The gap is in Settings (Next feed) and on the Baby page under Settings, and is shared with every screen like the other settings.

**Freezer stash** is a simple store for frozen expressed milk. Tap the card on Today, then add bags (the size of each bag, how many, and the day they went in the freezer). It shows the total mL and bags, and lists each batch oldest first with a use by date, flagged when it is past its date or due soon. **Used one** takes a bag off a batch when you thaw it, and **Remove** (tap twice) deletes a batch. Use by dates follow the Australian Breastfeeding Association and NHMRC storage times: 6 months in a deep freezer (they allow 6 to 12), 3 months in a fridge freezer with its own door, 2 weeks in a freezer box inside the fridge, picked in the sheet. The bags and where they are kept are shared with every screen like the other settings (`pip.stash` and `pip.stashStore`, up to 60 batches).

The nappy guide is general (about one wet nappy per day of age for the first six days, then six wet and two dirty a day). It is a guide, not advice about your baby: check it with your midwife or child and family health nurse.

## Sensor pod

A small ESP32 with a temperature and humidity sensor posts the real room temperature to `/api/room`, and the screen uses it in place of the outside figure (the page can also read `data.json` straight from a pod at an IP address).

**On and off.** The sensor is off until you tap **Turn room sensor on**, and the switch is shared by every screen. Off, the screen uses the outside temperature and the pod only asks every 30 seconds whether it has been switched on. On, it works as below.

**Check now.** The button under the temperature asks for a reading straight away instead of waiting for the pod's next regular one:

1. The page sends `POST /api/room` with `{ "request": true }`. The site keeps a request note for a minute, or until the pod posts its next reading.
2. The pod asks `GET /api/room?want=1` every few seconds. The reply is `{ "want": true }` while a request is waiting.
3. When it sees `want: true`, the pod reads its sensor and posts a reading as normal (`POST /api/room` with `{ "temp": 21.5, "hum": 55 }`).
4. The page asks for the latest reading every 1.5 seconds until one newer than the tap arrives (it says "Updated just now"), and gives up after 20 seconds with "No answer yet" and how old the last reading is.

A pod that does not ask for requests still works. Check now then shows its next regular reading if that arrives within the 20 seconds. The pod's asking is a tiny request, so every 30 seconds while off is roughly 2,900 a day, and every 5 seconds while on is roughly 17,000, inside the free plan's 100,000.

## Files

- `index.html`: the whole app.
- `guide.js`: the words behind the Baby page (leaps, the week by week guide, firsts, play ideas, short reads, the vaccination schedule, awake times and the WHO growth tables).
- `sw.js`: lets a phone open the app with no signal, and shows the reminders.
- `manifest.json`, `icon-*.png`: let a phone add the app to its home screen.
- `server/worker.js`: the Worker. It answers `/api/` and serves the page.
- `server/sync.js`: the baby's entries, shared between devices (`/api/sync`).
- `server/settings.js`: the shared settings (`/api/settings`).
- `server/calendar.js` and `server/ical.js`: the family calendar (`/api/calendar`).
- `server/photos.js`: the family photos and the photos on firsts (`/api/photos`).
- `server/room.js`: the sensor pod's reading (`/api/room`).
- `server/glance.js` and `server/glance-data.js`: the read-only summary the iPhone widget shows (`/api/glance`).
- `widget/nursery-widget.js`: the Scriptable widget script for the iPhone Home Screen.
- `server/chat.js`: the family chat (`/api/chat`).
- `server/ask.js`: Ask, which sends a question and the entries snapshot to Gemini (`/api/ask`).
- `server/push.js` and `server/webpush.js`: the reminders (`/api/push`), and sending them with Web Push.
- `server/store.js` and `server/blobs.js`: the Durable Object storage everything above uses, and its alarm for reminders.
- `server/auth.js`: the passcode check.
- `wrangler.jsonc`, `.assetsignore`: the Worker's settings, and the files that stay private (everything that isn't the website).
- `package.json`: Wrangler, for running the Worker on a laptop.
