# Hop

Open **Hop.html** in a browser to play offline. For a shared daily game, serve the static site from one stable web origin. Local file storage varies across browsers.

## Production pilot

[Open the public game](https://hop-daily-connections.syrupymalt512.chatgpt.site). The installed copy, the hosted Site and localhost each have independent browser storage. Shared statistics count voluntary results on that specific service.

The shared daily runs on a 60-day cycle. Players can also choose from 126 themed and crossover puzzles, 20 curated Free Play routes, unlimited shuffle and a Films & Places bonus. The game includes 314 local portraits.

## Daily Crossover

Every daily pairs two different fields. Tap either end to choose where to start. Each move adds one station at that end and the two chains meet when you reach the opposite tip. Switching ends is free. The Next icons show the fields available from each candidate. Use Look ahead to compare specific credits. The result highlights a change of field with two source links.

The 25 December launch puzzle retains its original closed station for ongoing saves and already submitted scores. From 26 December 2026 IST, all daily routes allow every documented connection type. A relationship is never required by the rules. The six themed lines and 18 additional crossovers remain separate.

## Layout experiment

The public URL serves [A · Classic](https://hop-daily-connections.syrupymalt512.chatgpt.site/), the original game. Two more skins are previews: [?ui=b](https://hop-daily-connections.syrupymalt512.chatgpt.site/?ui=b&home) and [?ui=c](https://hop-daily-connections.syrupymalt512.chatgpt.site/?ui=c&home), alongside [?ui=a](https://hop-daily-connections.syrupymalt512.chatgpt.site/?ui=a&home). Daily previews save in separate tab sessions with a reset button. They leave the live streak alone and never submit results.

- **A · Classic** is the original game: a menu of up to eight connection cards per station, the daily restriction rule and a par of three to six.
- **B · Trail** and **C · Quest** are the same article game. Each station is a page of adapted Wikipedia prose and every link printed in that text is a legal hop, so players read instead of picking from cards. Both drop the daily restriction, cap a run at eight hops and keep their own practice save, so their pars differ from A's and each score total is reported separately.
- The two differ only in their design kit. B uses Hop's own typefaces with an electric accent, soft cards and a HUD. C is an 8-bit board: a navy grid, [Press Start 2P](https://fonts.google.com/specimen/Press+Start+2P) for anything short, a monospace for the prose and hard offset shadows.

In both article skins the link colour says what it leads to — blue for a person, green for a place, purple or yellow for a work or topic — and each type keeps its own underline, so the meaning survives without colour vision. A key sits above every page.

The randomized assignment is **off**: `abSplit` in app.js is `false`, so every visitor gets A and any assignment a browser was given earlier is ignored. Set it to `true` to start the three-way test once a challenger is ready to be measured.

A keeps the original game: a menu of up to eight connection cards per station, the daily restriction rule and a par of three to six. B replaces the menu with the article itself. Each station is a page of adapted Wikipedia prose, and every link printed in that text is a legal hop, so players scour the writing instead of picking from cards. Links are coloured and underlined by what they lead to — blue solid for people, green dotted for places, purple dashed for topics and works — and a key sits above every page. B drops the daily restriction, caps a run at eight hops and keeps its own practice save, so its pars differ from A's and the two score totals are reported separately.

[Compare the layouts](https://hop-daily-connections.syrupymalt512.chatgpt.site/?compare=1) over the last 28 IST dates once the split is on. Shared results show win rate, use of hints and whether a player moved from the target. Only voluntary results from assigned layouts count. See [the test plan](docs/NEXT-STEPS.md) for limitations.

## Explore lines

Open [the line map](https://hop-daily-connections.syrupymalt512.chatgpt.site/?line=all) to pick Cricket, Football, Bollywood, Hollywood, Music or Marvel. Each line has six easy, six medium and six hard routes. Easy routes have par 3, medium routes have par 4 and hard routes use Express rules at par 4 or 5. All are available immediately. Try [Marvel route 1](https://hop-daily-connections.syrupymalt512.chatgpt.site/?line=marvel&route=1) or [Crossovers](https://hop-daily-connections.syrupymalt512.chatgpt.site/?line=cross). A crossover labels the two fields and allows the whole network.

Par and hints use the eligible connections for that line. Only the documented credit stored for a pair counts. Marvel uses credits from a selection of films and can overlap Hollywood. Look ahead gives a free clue about a connection one step further on. The route menu tracks your best medal per puzzle, progress, wins per finished attempt and discoveries. Win 1, 6, 12 and 18 distinct routes to advance your badge. Gold on all 18 earns All gold. Your browser stores each line independently. Only the daily is eligible for shared results.

Free Play keeps its existing routes, including `?play=3` for Rohit Sharma to Tom Cruise. Unlimited shuffle generates a route for the selected difficulty. A seed in the URL fixes the endpoints and menus for this data release. Combinations can recur. The 20 most recently started shuffle saves are kept separately. Use Hop.html for all modes offline.

When a detour is recoverable, the board suggests how many times to undo. If every available undo would still leave too few hops, players can choose to end the round early as a loss. Results include a spoiler-free PNG ticket and text sharing. Tap the route tabs to compare your path with par.

## Local preview

[Open the homepage locally](http://127.0.0.1:4173/?home) or tap the Hop logo to resume an existing game. **Look ahead** previews onward links for free. **Films & places** on the homepage is a separate learning round. Photo credits and licenses are linked in the game. See the [product roadmap and research](docs/NEXT-STEPS.md) and [operations guide](docs/OPERATIONS.md).

For shared results, use `npm run start:community` in place of `npm start`. Players opt in using **Add my result** after finishing. Personal play, offline builds and test rounds remain independent. The service counts contributions made to that server for the current IST day.

## Test more puzzles

Open **Hop-Tester.html** directly, or use http://127.0.0.1:4173/?test=1 while the local server is running. Replace 1 with any number from 1 to 20. The Puzzles button opens a list with rule and par for each route. Surprise me picks an untried route when possible. Retry clears the current attempt and restores its hint. Next advances through the set.

Each test puzzle uses the same engine as the daily game. Progress and discoveries stay in the tab's session storage. Test mode does not use the daily game's local storage, stats or sharing. The 20 extra pairs live in data/playtest.json. Run `npm run playtest` to build both versions and check the tester. Keep data/playtest.json for the public Free Play mode. Hop-Tester.html remains a separate local testing build.

## Play

Follow real connections from Start to Target. Tap a card to hop or ⓘ to open its sourced profile for free. The globe opens your searchable collection. Visited stations and opened profiles are saved on this browser. Places reflect teams and film industries, without inferring personal nationality. Tap the map to see sources for the route and available connections.

After each game, browse connections from any profile without affecting the result. The collection counts people only once. Today’s discoveries shows the five most recent new profiles with access to the full collection.

## Challenge and scoring

Par is the shortest path in the game data under the current rule. Daily routes have par 3 to 6. The curated Free Play and tester routes still use these challenge rules.

| Rule | Effect |
| --- | --- |
| Station closed | One named person is unavailable. |
| Mandatory stop | Visit the named person before reaching the target. Undoing the stop removes it from your route. |
| No family ties | Marriage and other family links are unavailable. |
| Change lines | Consecutive links must use different types. |
| Express route | Reach the target in exactly par hops. |

Non-express rounds allow two hops beyond par. Undo removes a station and keeps the spent hop. One hint highlights a shortest step and adds a score point without consuming a hop. Gold requires par without a hint. Silver is one point over par. All other wins get bronze, including a win at the hop limit with a hint. The share grid counts every spent hop, including undone ones, and leaves out all names.

Puzzle 1 starts on 25 December 2026 in India. The browser clock selects the day at UTC+05:30. After 60 days the pairs repeat with increasing daily numbers. The launch pair uses the open version on repeat. Everyone has the same choices given the same day, station, and rule state. The game favours a mix of connection types and plausible detours while retaining a shortest step. The reverse search tracks the previous line and whether a mandatory stop has been visited when needed.

Progress, discoveries, settings, and stats use local storage. If storage fails the game remains playable in memory until reload. This update preserves version 2 progress and preferences. The schedule keeps its menu seeds on repeat so that opening clues stay applicable.

## Data and sources

The game ships with 3,000 profiles, 12,577 undirected connections and 60 daily challenges in data/people.json, data/links.json and data/puzzles.json. A single displayed reason is stored per pair. The sources on the connections cover 130 distinct Wikipedia pages, with links to specific sections and titles where available. Profile facts include their own source URLs.

The new data was derived by opening and parsing published cast and director credits, international squad and club rosters, chart collaborations, and television episode records. Film links mean shared credits including voice roles, directors and cameos. Team links use shared squad membership or matching club listings in a tournament roster. Music links refer to credits on the same recording. TV links use shared episode credits or documented work with a host. Membership does not imply two people played in the same match or appeared in the same scene. Names were checked programmatically with manual review of ambiguous matches. The data is a selection of documented connections and can change as published sources are updated.

## Development

The container runs Node.js 24. Development was also tested on Node 23.10. The browser version has no runtime dependencies.

- `npm start` serves the static source version at http://127.0.0.1:4173.
- `npm test` validates graph connectivity, profile and source structure, and independently recomputes rule-specific daily distances by forward relaxation. It verifies the menus, hints, undo, medals, share grid, streaks and IST rollover. The script does not fetch sources.
- `npm ci` installs the development tools. Use `npx playwright install chromium` if no compatible browser is installed.
- `npm run e2e` plays Chrome or Playwright Chromium at 360 px and desktop widths, writes screenshots to screenshots/ and completes every round on par at 360 px. The suite checks clipboard text and uses a stub for native sharing. No message is sent.
- `npm run build` regenerates Hop.html with embedded assets and data.

- `npm run curate` checks reviewed paths, clues, repetition and portrait records, then simulates additional station types.
- `npm run test:community` checks the shared API, voluntary submission in independent sessions and database persistence with isolated test data.
- `npm run test:release` checks the Worker against SQLite, free play, corrupt saves, score images, early finishes and four viewport sizes. Build the offline file first.
- `npm run test:lines` checks the 126 routes and a seeded sample of shuffles, with independent distance checks, browser play and offline navigation. Build Hop.html first.
- `npm run test:crossover` exercises two-way play, layout previews, voluntary result comparison and score validation.
- `npm run test:reader` builds the article index, renders every page to check escaping and that each printed link is a legal hop, confirms all 60 days are solvable by reading, and plays both article skins at 360 px and desktop widths.
- `npm run verify` runs the graph, curation, tester, offline, browser, shared statistics, Worker and line suites.

For static hosting, publish index.html, app.js, book.js, reader.js, lines.js, bonus.js, game.js, icons.js, postcard.js, style.css, assets/ and data/{people,links,puzzles,photos,playtest,lines,articles}.json together. Version B needs book.js, reader.js and data/articles.json; without them the article trail cannot load. Use HTTPS for native sharing and clipboard support. Manual copy is available when those features are unavailable. Enable HTTP compression for the JSON files. Fonts include SIL Open Font Licenses; Press Start 2P ships only with the article skins.
