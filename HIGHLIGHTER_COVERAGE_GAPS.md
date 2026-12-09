# Grammar highlighter: coverage gaps (N5–N1)

Audit of `japanese-grammar-highlighter` v1.5.0 (412 points: N5 72 · N4 75 · N3 67 · N2 98 · N1 100, plus the
compound-particle patterns in `particle-patterns.json`).

How it was checked: the list was compared against the JLPT Sensei all-levels list (848 items), the gyanmirai N1
list (358) and the usual textbook sets. Then every candidate gap was run through the real engine
(`describePatterns` with kuromoji) on a probe sentence, so a point only counts as covered if the highlighter
actually marks it with the right meaning. "Misfire" means a shorter rule grabs part of the pattern and shows the
wrong meaning in the popup. Adding the longer point fixes this, because the longest match wins.

**Totals:** 131 points worth adding (N5 3 · N4 7 · N3 22 · N2 38 · N1 61), 5 low-priority N2 points,
47 fringe N1 points, and 5 existing points that are listed but can't highlight yet.

---

## N5 — 3

- 〜ので — because (softer, objective). **Not matched at all**, even in 雨が降っているので
- あまり〜ない / 全然〜ない — not very / not at all (adverb + negative)
- 一度も / 一つも / 誰一人〜ない — not even once / one (only the bare も shows)

## N4 — 7

- 〜てやる — do for someone lower / defiant "I'll show you"
- 〜てさしあげる — humble てあげる
- 〜気がする / 〜音・におい・味がする — have a feeling / there's a sound, smell, taste
- ございます / でございます — very polite ある / です
- 〜ということ — the fact that (nominaliser)
- 〜に見える / 〜ように見える — looks (like). *Misfire:* ように見える shows as #99 "so that"
- Sentence-final particles: なあ, かい / だい, ぞ / ぜ, さ, わ (only ね / よ / の / か exist)

## N3 — 22

- 〜ずに済む / 〜で済む / 〜なくて済む — get away with (not) doing (only ずに shows)
- 〜というより — rather than. *Misfire:* shows as #118 "say that"
- 〜際(に) — on the occasion of (formal)
- 〜かわりに — instead of / in exchange
- 〜に代わって / 〜に代わり — on behalf of
- 〜を除いて / 〜を除き — except
- 〜たて — freshly done (焼きたて)
- 〜おきに / 〜ごとに — every other / every
- 〜ぶり — first time in (三年ぶり) / manner (話しぶり)
- どんなに / いくら〜ても — no matter how much
- たとえ〜ても — even if (hypothetical)
- Compound verbs: 〜合う, 〜込む, 〜直す, 〜通す, 〜上げる
- できるだけ — as much as possible
- 〜んだって — I hear that (casual)
- 〜てごらん — try doing (to a junior)
- 〜的 — -ic / -al (経済的)
- 〜ても始まらない / 〜てもしょうがない — no use doing
- 〜と言えば / 〜というと — speaking of. *Misfire:* #118 "say that"
- 〜といっても — even though I say. *Misfire:* #118 + #124
- 〜とみえる — it appears that
- とても〜ない — can't possibly
- 〜ている場合じゃない — this is no time to. *Misfire:* #145 "in the case of"

## N2 — 38 (+5 low priority)

- 〜ねばならない — must (literary). *Misfire:* #93 "if"
- 〜てはいられない / 〜てばかりはいられない — can't afford to keep. *Misfire:* いられ shows as #132 passive
- 〜よりほかない / 〜より仕方がない — no choice but
- 〜抜く — do to the end
- 〜あまり(に) — so much that
- 〜ものだから / 〜もので — because (excuse). *Misfire:* もので shows as #58 "and"
- 〜ことだから — knowing (person), …
- 〜だけあって / 〜だけに / 〜だけのことはある — as you'd expect from. *Misfire:* #67 "only"
- 〜に限る — nothing beats (only に限って / に限らず exist)
- 〜とのことだ — I heard that (formal)
- 〜ということだ — it means / I heard
- 〜か〜ないかのうちに — almost before
- 〜かと思うと / 〜かと思ったら — no sooner had. *Misfire:* #94 conditional と
- 〜やら〜やら — and…and (chaotic list)
- 〜も〜ば〜も / 〜もあれば〜もある — both… and. *Misfire:* #53 "there is"
- 〜かいがある / 〜かいもなく — worth the effort / in vain. *Misfire:* #53 "there is"
- 〜ばかりだ — keeps getting (worse). *Misfire:* #129 "nothing but"
- 〜だけましだ — at least it's not worse
- 〜だって — even (子供だって) / because (casual)
- 〜ふうに — in such a way
- 〜上（じょう） — from the standpoint of (教育上)
- 〜て当然だ / 〜のも当然だ — no wonder / naturally
- 〜なくもない / 〜ないでもない — not entirely un-
- 〜にて — at / by (formal で)
- 〜のもとで / 〜のもとに — under
- 〜のみ / 〜のみならず / ひとり〜のみならず / ただ〜のみ — only / not only (formal)
- 〜ぬ (classical negative) — 知らぬ間に, 思わぬ
- 〜てでも — even if I have to
- 〜ていては / 〜ては〜ては — if you keep doing / repeatedly
- 〜と同時に — at the same time as. *Misfire:* #94 conditional と
- 〜というものだ / 〜というものではない — that's what X is / it doesn't follow. *Misfire:* #116 "called"
- 〜ところを見ると — judging from. *Misfire:* #94 conditional と
- 〜ようではないか — let's (call to action)
- 〜ことだし — since (and other reasons). *Misfire:* #143 + #111
- お / ご〜いただく — humble "receive the favour of" (ご利用いただけます)
- 〜にしたら / 〜にすれば — from X's point of view. *Misfire:* #92 "if / when"
- 〜あげく — in the end, after all that
- 〜末(に) — after a long process

Low priority: 〜ということは (which means), 〜とか(で) (I heard), 遅くとも / 少なくとも (とも = at the latest / least),
〜として〜ない (一人として), 〜ことにはならない.

## N1 — 61 core (+47 fringe)

### Core

- 〜だの〜だの — and… and (complaining)
- 〜たが最後 / 〜たら最後 — once X, it's all over
- 〜を前提として / 〜を前提に — on the assumption of
- 〜ならまだしも — X would be one thing, but. (only なら shows)
- 〜ゆえ(に) / 〜ゆえの — because (formal)
- 〜始末だ — and it ended up like this
- 〜ずとも — even without
- 〜つ〜つ — by turns (持ちつ持たれつ)
- 〜を境に — with X as the turning point
- 〜を経て — via, after going through
- 〜を機に — taking the occasion of
- 〜あっての — X is what makes Y possible
- 〜ばこそ / 〜なればこそ — precisely because
- 〜だろうに — it would have / surely
- 〜でなくてなんだろう — if this isn't X, what is
- 〜がましい — smacking of (押し付けがましい)
- 〜ぐるみ — the whole … together
- 〜羽目になる — end up in a bad spot
- 〜ほうがましだ — would rather (lesser evil)
- 〜か否か — whether or not
- 〜かと思いきや — I thought…, but no
- 〜限りだ — extremely (嬉しい限りだ). *Misfire:* #235 "as long as"
- 〜きっての — the most … in all of
- 〜こそあれ / 〜こそすれ — maybe X, but never Y
- 〜ことこの上ない — nothing could be more
- 〜こととて — since (apologetic)
- 〜も同然 — as good as
- 〜ないものでもない — not entirely out of the question
- 〜ないものか / 〜ないものだろうか — isn't there some way to. *Misfire:* #216 "no way!" (the opposite meaning)
- 〜なりとも — even a little
- 〜なり〜なり — X or Y or something. *Misfire:* #314 "as soon as"
- 〜に値する — worthy of
- 〜に言わせれば — if you ask X. *Misfire:* #131 causative
- 〜にかまけて — so caught up in X that
- 〜にまつわる — connected with
- 〜に則って — in accordance with
- 〜に先駆けて — ahead of
- 〜に忍びない — can't bear to
- 〜に照らして — in light of
- 〜には当たらない — no call to
- 〜には及ばない — no need to / no match for
- 〜を控えて — with X just ahead
- 〜を顧みず — without regard for
- 〜を兼ねて — also serving as
- 〜を押して / 〜を押し切って — in spite of
- 〜そびれる — miss the chance to
- 〜ためしがない — has never once. *Misfire:* #98 "in order to"
- 〜たら〜たで / 〜ば〜で — if X, that brings its own problem
- 〜て(は)かなわない — can't stand
- 〜てみせる — I'll show you / I'll do it
- 〜といい〜といい — both X and Y. *Misfire:* #116 / #118
- 〜という〜 — every single (窓という窓)
- 〜といわず〜といわず — X and Y alike. *Misfire:* #118
- 〜ときている — and on top of that it's X. *Misfire:* #42 "when"
- 〜と見るや — the moment (they) saw
- 〜となると / 〜となれば — when it comes to / in that case. *Misfire:* #94 / #93
- 〜とされる — is held to be (news)
- 〜ともあろうものが — someone of X's standing
- 〜としたことが — of all people, I…
- 〜とて — even (literary)
- 〜ようによっては — depending on how you look at it

### Fringe (recognise when seen; low exam value)

〜べくして, 〜びる, 〜ぶる, 〜だにしない, 〜でも何でもない, 〜でもあり〜でもある, 〜も〜なら〜も〜だ,
〜ほどのことではない, いかに〜ても, いかなる, 〜かれ〜かれ, 〜きりがない, 〜こともあって, 〜くらいのものだ,
〜まくる, 〜並み, なんという / なんと, 〜に (listing), 〜に限ったことではない, 〜にかかっては, 〜にかかっている,
〜に〜を重ねて, 〜のなんのって, 〜のやら / ものやら, 〜思いをする, 〜折に, 〜損なう / 損ねる, 〜た弾みに / た拍子に,
〜たことにする (*misfire:* #76 "decide to"), 〜たつもりはない, 〜たら〜ところだ, 〜たるや, 〜てもどうにもならない,
〜ても知らない, 〜て済むことではない, 〜と言えなくもない, 〜というか〜というか, 〜とも〜とも,
〜とは比べものにならない, 〜とは打って変わって, 〜尽くす, 〜うちに入らない (*misfire:* #164 "while"),
〜はどうであれ, 〜をそっちのけで, 〜わ〜わで, 〜やれ〜やれ, 〜やしない

Several fringe points (まくる, やしない, 尽くす, 損なう) are rare on the test but common in novels and anime.

---

## Listed but not detectable (supported: false)

| # | Pattern | What happens now |
|---|---|---|
| 305 | 〜ものがある | shows as #53 "there is" |
| 335 | 〜にあって | nothing (only に / て) |
| 353 | 〜とは (surprise) | only the generic とは particle pattern |
| 355 | 〜ところを (お忙しいところを) | nothing (only を) |
| 404 | 〜にして (一瞬にして) | nothing (only に / て) |

## Already covered well (no action)

Checked and working: なくてはいけない / ならない (#71), づらい (#113), がり (#130), から言うと (#309),
とすると (#278), としたって (#277), ないわけにはいかない (#151), ことなしに (#371), ないとも限らない (#238),
をもってしても (#318), とはいうものの (#214), ようか〜まいか (#303), and the compound particles moved to
`particle-patterns.json` (において, について, に対して, に向けて, …).
