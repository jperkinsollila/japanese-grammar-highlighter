# Japanese Grammar Highlighter

A userscript that highlights the Japanese grammar points you are actively studying while you
read, so you learn to spot them in real text. It works in [ttsu reader](https://reader.ttsu.app)
(EPUBs, vertical 縦書き and paginated mode) and on ordinary Japanese web pages.

- **Reading only.** There's no audio and no LLM. The only network use is a one-time dictionary download.
- **Morphological matching.** Rules match [kuromoji.js](https://github.com/takuyaa/kuromoji.js) tokens (surface, base form, part of speech, conjugation), not raw text. That means 〜ている also catches 食べてる / 待っていた / 読んでいます, and 〜てしまう catches 〜ちゃう / 〜じまった.
- **Progress saved in the script.** Pick what you're studying from the built-in list of 554
  grammar points (507 numbered points plus 47 particle patterns). While reading, tap a highlight and mark it **Learn**, **Faint** or **Known ✓**.
  Known points stop highlighting. Everything is saved automatically in Violentmonkey; there's
  nothing to import.

| Tap a highlight | Dark theme | Grammar list |
|---|---|---|
| ![](docs/popup-light.png) | ![](docs/popup-dark.png) | ![](docs/panel.png) |

---

## Install (Firefox for Android + Violentmonkey)

1. Install **Firefox for Android** (version 140 or newer, for the CSS Custom Highlight API).
2. In Firefox, open *Menu → Add-ons → Find more add-ons* and install **Violentmonkey**.
3. In Firefox on the tablet, open
   **https://raw.githubusercontent.com/jperkinsollila/japanese-grammar-highlighter/main/dist/grammar-highlighter.user.js**.
   Violentmonkey shows its install page. Tap **Install**. Violentmonkey also uses this link to
   check for updates.
   - Alternative without hosting: open *Violentmonkey → Dashboard → + → New*, paste the whole
     file, and save.
4. Open a book in ttsu. On the first page with Japanese text you'll see
   *"Downloading Japanese dictionary (one time, ~18 MB)… 42%"*. After that the script works offline.
   - The dictionary is cached in IndexedDB **per site**, so reader.ttsu.app, Syosetu and news
     sites each download it once.

### Which sites it runs on

`@match` covers `https://reader.ttsu.app/*` plus a starter list in [`src/config.json`](src/config.json)
(Syosetu, Kakuyomu, Aozora Bunko, NHK, Yahoo News, Asahi, Mainichi). To add sites, use either:

- **Without rebuilding:** Violentmonkey → the script → *Settings* tab → *@match rules* → add e.g.
  `https://example.jp/*`.
- **In the build:** add the pattern to `matches` in `src/config.json` and run `npm run build`.

---

## Using it

- **Settings:** tap the small **文** button (bottom-left), or use *Violentmonkey menu → Grammar
  highlighter settings*. The button can be hidden in settings; the menu entry always stays.
- **Progress by level:** the top of the settings panel has a small table with one row per
  level (N5–N1), particle patterns and a Total: Known / total (%), Faint, Learn and Not set
  (untouched points, which follow the default). Known counts as done. It's worked out from the
  rule list, so new points are counted as they're added; points that can't be detected yet are
  left out of the totals and shown as "Not detectable: n".
- **Tap a highlight** to open a popup with the `#`, Pattern, Meaning, the matched span and Learn / Faint / Known ✓ buttons.
  Tap anywhere else to close it. That closing tap is swallowed, so it never turns a page by accident.
- **Taps on anything else go straight to the page.** That includes ttsu's tap-to-turn edge zones,
  swipes, keyboard, and tap-to-reveal furigana. Only taps that land on a highlighted span are
  captured.
- Each active point gets its own calm colour: a translucent background plus a matching underline.
  Two points in one sentence stay distinguishable, and text stays readable on ttsu's light,
  sepia and dark themes. The settings panel shows the colour legend. Colours repeat after 12
  active points.
- If two points overlap, the longer one wins (〜てもいい hides 〜ても inside it). Genuinely
  different points can nest, e.g. 食べてしまっていた shows both 〜てしまう and 〜ている. Generic
  points such as particles, the て-form and ます only show where no longer active point covers them.

### Getting started

Every grammar point starts on **Learn**, so at first a lot of text is coloured. Strip it down as you go:

1. **Clear what you already know in bulk.** Tap **文**, tap a level chip (e.g. N5) above the grammar
   list, and press **Set all shown: Known ✓**. Or search for single points (`〜は`, `57`, `even if`).
2. **While reading,** tap any highlight and press **Known ✓** once you have it.
3. Each point keeps the same colour (colours repeat every 12 numbers), so marking one never
   recolours the others.

If you'd rather start from nothing, turn off **Highlight points you haven't marked** in the
settings. Then only points you set to Learn or Faint show.

| Button | Highlight |
|---|---|
| **Learn** | colour background + underline (each point has its own colour) |
| **Faint** | light dotted underline: you mostly have it, but want to keep noticing it |
| **Known ✓** | none: you know it, so it stops showing |

Your marks are stored by Violentmonkey (`GM_setValue`). They survive reloads and browser
restarts and apply on every site the script runs on. They're lost only if you uninstall the
script or Violentmonkey.

### Exposure stats: what you actually read

The highlighter counts how often each grammar point turns up in what you read, for **every**
point, whatever its status (Known, Faint, Learn or not set). It also counts when highlighting
is off.

- **One encounter** = one match in a sentence the highlighter analysed: text on or near the
  screen, plus a short look-ahead. Where points overlap, only the one the highlighter would
  show counts (〜てもいい, not also 〜ても inside it), as if every point were on Learn.
- **No double counting.** Each match counts once per day for each page, sentence and point.
  Re-renders, scrolling back or reloading the same page that day add nothing. Reading the same
  text on a later day counts again. Counting starts when you install v1.7.0.
- **Where you see it:**
  - Tap a highlight: the popup shows *Seen N× in total · M in the last 30 days*.
  - **文 → Exposure stats**, or *Violentmonkey menu → Grammar exposure stats*: a table of all
    points, zero-count ones included. It shows level, `#`, pattern, status, total, last 30
    days, first and last seen, and distinct pages. Tap a column header to sort; filter by
    status and level.
  - **CSV** and **JSON** export in the same view. The exports include up to 3 recent example
    sentences per point.
- **Storage:** in Violentmonkey, under `exposure` (this device), `exposureSeen` (today's
  dedupe keys), `exposureRemote` (other devices, from sync) and `deviceId`. Each point keeps its
  total, daily counts for the last 90 days (older days are folded into the total), first and
  last seen, distinct pages (hashed) and 3 example sentences of up to 80 characters. Writes are
  batched (a few seconds after reading, and when the tab is hidden).
- **Several devices:** each device keeps its own counts. **Sync now** uploads this device's log
  and downloads the others, and the stats show the sum. Syncing twice or from both devices
  never double counts. A Worker set up before v1.7.0 needs one update for this; see
  [`sync-worker/README.md`](sync-worker/README.md#exposure-counts-v170).

### Optional: cloud sync between devices

Marks are stored on each device. To share them between devices (tablet, phone, desktop),
deploy the small Cloudflare Worker in [`sync-worker/`](sync-worker/README.md). It runs on the
free plan and setup takes about five commands. Then open **文 → Sync & backup**, enter the
Worker URL and token, and tap **Sync now** on each device. The Violentmonkey menu also has
*Sync progress now*.

- **Only your own changes carry a time.** A mark gets a timestamp only when you set it (Learn,
  Faint or Known; un-marking too). Installs, defaults and updates never create timestamps. A
  fresh install with nothing marked therefore can't overwrite anything; it only receives.
- **Merge rule:** for each point the newest change wins. A point with no timestamp loses to any
  real one. On an exact tie Known wins.
- **Marks from before sync** (v1.4 and earlier) have no timestamp, so they are not uploaded.
  The Sync section shows a one-time **Claim existing selections** button that stamps them.
  Press it only on the device whose marks you want to keep.
- **Backup:** *Export JSON* downloads your marks with their timestamps. *Import JSON…* merges a
  backup with the same rule. It keeps the file's timestamps and never overrides a newer change
  on this device.
- **Status:** the section shows the last sync time or the last error, e.g. a wrong token.
- **Off by default.** Without a URL and token, the Sync button is hidden and nothing is sent.

### Optional: bulk-set stages from a CSV

If you keep a study tracker, the settings panel has a collapsed **Optional: import stages
from a tracker CSV** section. It needs a header row with **`#`** and **`Stage`**:
Confirmed/Heard → Learn, Caught → Faint, Automatic → Known, anything else → not set.
Importing counts as your own change: every row in the file is set (and timestamped, so it
syncs). Points not in the file keep their marks. You never need this for normal use.

The built-in list uses its own `#` numbers (#1–70 N5, #71–145 N4, #146–212 N3, #213–310 N2,
#311–410 N1), and points added later take the next free number whatever their level: #411–412,
then #413–530 (v1.6.0: N5 #413–415, N4 #416–422, N3 #423–442, N2 #443–479, N1 #480–530).
A `#` is never renumbered or reused. If your tracker numbers things differently and you want to use the CSV import,
re-key the rules to your numbering first (next section).

---

## Using your own numbering (only for CSV import)

Run this once with your tracker's CSV (on a computer with Node 18+):

```bash
npm install
```

```bash
npm run remap -- path/to/grammar.csv
```

The dry run prints every CSV row and the rule it was matched to. Matching uses the Pattern
cell (variants split on ` / `), with Level and Meaning as tie-breakers, so the two 〜が rows
(subject vs "but") land on the right rules. Check the lines marked with a score (≈ fuzzy
match), then apply:

```bash
npm run remap -- path/to/grammar.csv --write
```

```bash
npm test
```

```bash
npm run build
```

With `--write`:

- Every CSV row gets an entry.
- Rows with no matching rule become `"supported": false` stubs.
- Rules that matched no row are kept under `"unassigned"` in the JSON so no work is lost; move them by hand if needed.
- `subsumes` cross-references are renumbered.
- A backup is written next to the file.

---

## Adding a new grammar point later (e.g. #531)

1. Add the row to your tracker as usual (new `#`, never renumber).
2. Add an entry to `src/grammar-rules.json` under `"rules"`:

   ```json
   "531": {
     "level": "N1", "pattern": "〜ずにはおれない", "meaning": "cannot help doing",
     "supported": true, "subsumes": ["125"],
     "seq": ["T:ずにはおれない|ずにはおれなかった|ずにはおれません"],
     "tests": {
       "match": ["笑わ【ずにはおれない】。", "泣か【ずにはおれなかった】。", "言わ【ずにはおれません】。"],
       "miss": ["笑わずにはいられない。"]
     }
   }
   ```

3. Run `npm test` until #531 passes, then `npm run build`, and update the script in Violentmonkey
   (re-open the hosted URL, or paste the new file).

If you can't (or don't want to) write a matcher yet, add `"supported": false` and the ID still
exists. It shows up as "not detectable yet" in the grammar list.

Helpers while writing rules:

- `node tools/why.mjs "文"` prints kuromoji's tokens and every rule that matched, including
  which match was hidden by an overlap.
- `node tools/tok.cjs "文"` prints the tokens only.
- `npm run format-rules` re-formats the JSON after hand edits.

### Rule format

A rule has a `seq` (a list of token matchers) or `alts` (several alternative lists). Each
element is a string in a small DSL:

| Syntax | Meaning |
|---|---|
| `て\|で` | surface is て or で (bare values = surface form) |
| `b:いる\|てる` | basic (dictionary) form |
| `p:助詞,接続助詞` | part-of-speech prefix (`pos,detail1,detail2,detail3`) |
| `f:連用` / `t:五段` | conjugated form / conjugation type prefix |
| `r:タビ` | reading (katakana) |
| `x:方$` / `X:出す$` | regular expression on surface / basic form |
| `T:にもかかわらず` | literal text spanning one or more **whole** tokens (handles によって being one token or three) |
| `a&b` / `!p:名詞` | AND of conditions / negated condition |
| `A \|\| B` | one token matching spec A **or** spec B |
| `~spec` | context token: must match but is **not highlighted** (the "attached word" 〜) |
| `spec?` `spec*` `spec+` `spec{1,3}` | quantifiers |
| `gap:6` | skip up to 6 tokens (never across 。！？), for split patterns like まだ〜ていない |
| `?=spec` `?!spec` `?<=spec` `?<!spec` | lookahead / negative lookahead / lookbehind |
| `$NAME` / `$NAME&cond` | macro from `"macros"` (`$TE`, `$PRED`, `$NEG`, `$IIYOI`, …) |
| `{"alt": [[…], […]], "q": "?"}` | alternation group |
| `{"look": "!", "seq": ["gap:4", "b:かかる"]}` | lookahead over a whole sequence |

Rule-level fields:

- `subsumes: ["124"]`: this point hides the listed shorter points it covers.
- `weak: true`: a very common point (particles, て-form…) that steps aside for any longer active point.
- `unlessSentence` / `ifSentence`: regular-expression guards on the whole sentence.
- `tests.match`: ≥ 3 sentences, `【…】` marks the expected highlight.
- `tests.miss`: ≥ 1 near-miss that must not match.

---

## Particle patterns

Compound particles (について, によると, に対して…) and stacked particles (には, では, でも, とは…)
live in [`src/particle-patterns.json`](src/particle-patterns.json). They're separate from the
numbered rules because one pattern can have several meanings depending on context.

- **Matched first.** Patterns run before everything else, longest first, and never overlap.
  Matching is on surface text across token boundaries, so it works whether kuromoji returns
  について as one token or as に + つい + て.
- **They consume their parts.** Any numbered point lying inside a pattern (に and は inside
  には, と inside によると) is not shown separately. This holds whether the pattern is on
  Learn or Known.
- **Independent toggles.** Learn / Faint / Known is keyed by the pattern's `id`, so marking
  には Known doesn't touch に, and the other way round. The grammar list shows patterns as
  "particle".
- **Popup.** It shows the meaning(s) chosen for that sentence, the pattern's other uses
  underneath, and the component particles (e.g. "Parts: に (#4 …) + は (#1 …)").
- **Nesting.** A longer numbered point can contain a pattern, e.g. #61 〜ではない around
  では. Both show, and the popup lists both.
- If no pattern matches, the single particles behave exactly as before.

A pattern entry:

```json
{
  "id": "ni-wa", "kind": "stacked", "level": "N5",
  "surfaces": ["には"], "components": ["に", "は"],
  "tokenPos": ["助詞,格助詞", "助詞,係助詞", "助詞,副助詞"],
  "unless": {"nextText": ["いかない"]},
  "meanings": [
    {"text": "to / at / in X (as topic or contrast)"},
    {"text": "in order to (dictionary-form verb + には)", "when": {"prevPos": ["動詞"], "prevForm": ["基本形"]}, "mode": "override"}
  ],
  "tests": {"match": ["駅に行く【には】、バスが便利です。", "…"], "miss": ["日本に行く。"],
            "meanings": [["駅に行く【には】、バスが便利です。", "in order to"], ["日本【には】四季がある。", "!in order to"]]}
}
```

- `surfaces`: every written form, including conjugated variants (によって / による / により). The longest one that fits wins.
- `if` / `unless`: conditions for the pattern to match at all. `tokenPos`: allowed POS for every token in the match (keeps 読んでも, which is 〜ても, from counting as でも).
- Conditions:
  - `prevPos`, `prevForm`, `prevSurface`, `prevBase`: the previous token's POS, conjugation form, surface or base form.
  - `prevQuestionWord`: the previous token is in the top-level `questionWords` list.
  - `prevNumber`: the previous token is a number or counter.
  - `sentenceStart`: the pattern opens the sentence.
  - `nextText`: what immediately follows starts with one of the given strings.
  - `nextBase` + `nextWindow`: a token with one of these base forms appears within the next few tokens.
  - `not`, `any`: negation and OR.
- `meanings`:
  - An entry without `when` is a default.
  - `mode: "override"`: replaces the defaults when its condition holds.
  - `mode: "also"`: is shown alongside them.
  - When nothing decides the case (e.g. 愛とは何か: contrast or definition?), all plausible meanings are shown rather than a guess.
- `replacesRules`: numbered points this pattern took over. Those rules are kept as `"supported": false, "movedTo": "<id>"` stubs, and existing marks on them are carried over to the pattern.
- `npm run demo:patterns` prints any sentence's detected patterns and chosen meanings:

```bash
npm run demo:patterns -- "私には分からない。"
```

Seed patterns:

- **Compound:** について, に対して, によって, によると, として, にとって, に関して, において, にしては, をめぐって, に基づいて, にわたって, に沿って, を通じて, に応じて, に従って, にかけて, とともに, に加えて, に反して, をもとに, に向けて.
- **Stacked:** には, にも, では, でも, とは, とも, からは, からも, までは, までも, へは, へも.
- **Added in v1.6.0 (noun + particle + verb):** に代わって, を除いて (N3); のもとで (N2); を前提として, を境に, を経て, を機に, にまつわる, に則って, に先駆けて, に照らして, を顧みず, を兼ねて (N1).
  Close relatives that need more than the particle string stay numbered rules: にて #466 (one token), を押して #513 (only after 病気 / 反対 / 熱…, so ボタンを押して isn't caught), を控えて #530 (a time phrase sits inside it).

Single particles keep separate entries by subtype: から #11 from / #35 because, が #2 subject / #36 but, の #9 possessive / #142 nominalizer / #411 sentence-final, と #7 with / #94 conditional / #412 quotation.

---

## Unsupported stub IDs

Rows with no rule are kept as `"supported": false` stubs and listed in the settings panel as
"not detectable". There are none right now: the five that used to be stubs work through narrow
heuristics, so they only fire in their typical contexts and can miss unusual ones:

| # | Pattern | Detected when |
|---|---|---|
| 305 | 〜ものがある | after an emotive phrase: 心を打つ / 胸に迫る / 目を見張る / 考えさせる / 感慨深い… (食べるものがある stays #53) |
| 335 | 〜にあって | after a situation or time noun: 状況 / 立場 / 非常時 / 社会 / 逆境… (机の上にあって is not caught) |
| 353 | 〜とは (surprise) | predicate + とは(ね) at the end of a sentence, before 。！… (とは思わなかった / 愛とは stay the と+は pattern) |
| 355 | 〜ところを | お忙しい / お休みの / お疲れの / お急ぎの + ところ(を) (見たところを話す is not caught) |
| 404 | 〜にして | after 一瞬 / 一夜 / 一日 / an age (二十歳) / 初めて, not にしては (休みにして is not caught) |

23 more IDs are `"supported": false` with `"movedTo"`: their grammar point is now a particle
pattern (e.g. #156 → `ni-tsuite`), see above. All other rows have rules, each with ≥ 3
matching examples (including a conjugated or casual form) and ≥ 1 near-miss.

---

## How it works

- **Finding text.**
  - A `MutationObserver` finds Japanese text blocks (`<p>`, `<div>`, …) as they appear. This covers ttsu loading or swapping chapters, and infinite-scroll pages.
  - An `IntersectionObserver` tracks which blocks are on or near the screen, plus the next sibling blocks, so the next page in paginated mode is ready before you turn to it.
- **Never blocking page turns.**
  - Analysis runs in `requestIdleCallback`, one sentence per slice.
  - Tokens are cached per sentence and matches per sentence, so re-rendered chapters are instant.
  - Every rule is matched (about 0.3 ms per sentence) so exposure can be counted for all points; only your Learn / Faint points are painted. Sentence matches are cached, so changing a stage only re-resolves.
- **Ruby / furigana.**
  - `<rt>` and `<rp>` are skipped when text is collected.
  - Every analysed character keeps a pointer back to its text node and offset. A highlight is painted as one range per text node, so furigana is never painted and ruby layout is untouched.
- **No DOM changes.**
  - Highlights are painted with the CSS Custom Highlight API (`::highlight()`).
  - ttsu caches text-node references for its progress counter and bookmarks, so wrapping text in `<span>`s would break them.
  - Browsers without the API (Firefox < 140) fall back to `<span>` wrapping. That fallback works but may confuse ttsu's progress tracking.
- **ttsu's DOM** was inspected from its source:
  - Book HTML is injected with `{@html}` into `.book-content` / `.book-content-container` in the main document. There is no shadow DOM and no iframe.
  - Paginated mode renders only the current section and replaces it on chapter change. Continuous mode renders the whole book at once.

## Known limitations

- **kuromoji (IPADIC) misparses** a few things. Examples: 来させる is read as 来す, and 誰でもいい's いい as 言う. A grammar point inside a misparse can be missed or, rarely, mis-tagged.
- **Some distinctions are heuristic:**
  - らしい: hearsay after verbs/adjectives, "typical" after nouns.
  - られる: 五段 + れる is treated as passive; potential verbs come from a list.
  - のに: "purpose" is chosen when a verb like かかる/便利/使う follows.
  - 〜ことだ: advice, unless a は-topic in the same clause makes it a definition.
- **Firefox and `::highlight`:** in browsers that don't paint `text-decoration` on `::highlight`, the coloured background still shows but the underline may not. Caught points carry a very light tint for the same reason.
- **Tested in Chromium only.** The whole pipeline (ruby mapping, vertical text, taps, chapter swap, all rule tests) was run in headless Chromium against a ttsu-structured sample page. It hasn't been run on Firefox for Android or on the live reader.ttsu.app, which wasn't reachable from the build environment. Please report anything odd.

---

## Development

```bash
npm install
```

```bash
npm test
```

```bash
npm run build
```

```bash
npm run test:browser
```

- `npm test` runs every rule's examples plus the CSV-import tests in Node.
- `npm run build` writes `dist/grammar-highlighter.user.js`.
- `npm run test:browser` needs Playwright + Chromium and runs the end-to-end check on `tests/sample.html`.

To try things in a desktop browser, serve the project:

```bash
npm run serve
```

Then open:

- `http://localhost:8080/tests/test-page.html`: runs every rule test in the browser, with a PASS/FAIL row per `#`.
- `http://localhost:8080/tests/sample.html`: a ttsu-like page with ruby, vertical/horizontal toggle, themes, simulated edge tap zones and a chapter swap. It runs the built userscript through a small `GM_*` shim (`tests/harness.js`), so Violentmonkey isn't needed.

Layout:

```
dist/grammar-highlighter.user.js   the installable script (rules + kuromoji code bundled; dictionary fetched at runtime)
src/grammar-rules.json             the rules, keyed by #
src/core/engine.js                 token-pattern matcher + overlap resolution (shared by script and tests)
src/runtime/                       userscript: dictionary/IndexedDB, text mapping, renderers, UI, CSV import
src/build.js, src/config.json      build + @match list
src/remap-ids.js, src/rules-io.js  re-key rules to your CSV numbering / format the JSON
tests/                             Node runner, browser test page, sample page, Playwright check, CSV fixture
tools/                             why.mjs / tok.cjs debugging helpers
```

kuromoji.js is © Takuya Asano, Apache-2.0. Its code is bundled into the userscript and its
dictionary is downloaded from jsDelivr (`kuromoji@0.1.2`).
