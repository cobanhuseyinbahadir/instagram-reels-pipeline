<div align="center">

# instagram-reels-pipeline

🇬🇧 English · 🇹🇷 [Türkçe](README.tr.md)

**A production system, run by a team of AI agents, that turns psychology and philosophy into short, warm, Turkish-language Instagram reels, end to end, in code**

The first (and example) brand built on it is **Hemdem**. *Hemdem* (Ottoman Turkish): a confidant, a soul companion; literally "one who shares the same breath".

> *"You are not the only one living this."*

<img src="docs/ornek-V15/kapak.jpg" width="220" alt="Hemdem v2 cover example: a teenager in a grey hoodie, with the hook question on top"> &nbsp; <img src="docs/ornek-V15/kavram-ani.jpg" width="220" alt="Counselor and guest in the therapy room, with the concept name on screen"> &nbsp; <img src="docs/ornek-V15/acilis.jpg" width="220" alt="Close-up of the counselor">

</div>

---

> **A note on language.** The content the system produces (scripts, voice-over, captions) is Turkish, and so are the agent instructions, file names and many identifiers (`senarist`, `gorsel-yonetmen`, `film.js` keys such as `kadraj`). This README explains the system in English; Turkish terms are kept where they are real file or code names, with a translation beside them. A Turkish version is in [`README.tr.md`](README.tr.md).

## What is this?

**instagram-reels-pipeline** produces Turkish Instagram reels **from start to finish**: it finds the topic, writes the script, fact-checks it, voices it with one or two voices, picks or composes the music, plans the shots and **draws the video in code**. No step happens in a video editor.

The system is made of **one conductor and seven specialist agents** running on [Claude Code](https://claude.com/claude-code). Each agent does one job, and the next step starts only after the content owner approves. The content owner talks only to the conductor.

There are two production lines:

| | **v1** (original) | **v2** (Counselor + Guest) |
|---|---|---|
| Code | `Z` quote, `K` word, `Ö` special day | `V` |
| Idea | A **Sav** (a proverb, a line of verse, a forgotten word) meets a familiar moment from today's life | A fixed **therapy room**, a fixed **female counselor**, a new **guest** in every video; the guest tells their trouble, the counselor reflects it back and names a psychological concept |
| Length | 40–45 s (50 s max) | 50–60 s (flexible) |
| Voice | One voice (narrator) | Two voices (counselor and guest) |
| Style | Hemdem Miniature or Hemdem Crayon | **Cut Paper** (*Kesik Kâğıt*) |
| Ending | A question or line that doesn't answer, it lets you think | Same; the counterpart of the hook question that closes the loop |

Three things never change: **a familiar pain**, **a familiar language**, **comfort**. Hemdem asks, it doesn't tell; it gives no advice, verdicts or diagnoses.

---

## Every output of one video

Below are excerpts from the real outputs of one v2 video (**V15 · "I laughed too"**, on emotional dissonance). Each heading is a pipeline step, its agent, and the file it produces. The full files live under `gunluk/<date>/` ("gunluk" = daily; not committed to the repo, see [What is not in the repo](#what-is-not-in-the-repo)). The dialogue is Turkish in the original; translations are given here.

### 2 · Screenwriter (`senarist`) → guest card and script &nbsp; `02-metin-V15.md`

Along with the script, the screenwriter writes a **card for the guest character**: who they are, what troubles them, which concept, how they look, how they speak.

| Field | |
|---|---|
| **Who** | Arda, 17, an 11th-grade student. In his friend group he is "the one who gets the joke". |
| **Trouble** | His friends say "it's so easy to joke with you, you never take offense"; he is hurt, yet he says "Yeah." |
| **Concept** | **Emotional dissonance:** what you feel inside and the feeling you show outside don't match. |
| **Look** | Short, dark, slightly curly hair; a baggy light-grey hoodie; a charcoal-black school bag at his feet, white wireless earbuds. |
| **Voice** | Young male, slightly husky, self-mocking, unjudging. Counselor: Mia. |

The first line is the counselor's **hook question** (also the cover text); the second is the guest's striking confession. The concept's name and definition arrive in the last third.

> **Counselor:** Do you laugh at the joke even when it hurts you?
> **Guest:** Everyone laughed, so did I. What bothered me most was that.
> **Counselor:** What bothered you?
> **Guest:** It hurt. But so it wouldn't show, I made fun of myself too. […] I said "Yeah."
> **Counselor:** While inside you were saying "Stop", outside it looked like "Go on." […] This is called emotional dissonance. […]
> **Counselor:** So, which of your laughs is saying "I wish you'd stop here"?

The ending doesn't repeat the hook word for word, it closes the loop ("do you laugh" → "which of your laughs"; "Stop" → "I wish you'd stop here").

### 2b · Verifier (`dogrulayici`, as editor) → editor's note &nbsp; `02b-dogrulama-V15.md`

In v2 the verifier acts as the screenwriter's senior mentor: it checks the hook, sentence patterns, feel, and any harsh or easily misread lines, and gives a clear verdict.

> **Verdict:** ⚠️ Correction needed (small, optional). No red line.
> **Term:** Source concept is *emotional dissonance* (Hochschild, *The Managed Heart*, 1983). The everyday definition is right; the clinical "inappropriate affect" is a separate concept, with a small risk of confusion.
> **Counselor's language:** Sentence 12 uses "we call it", a corporate plural → **"it is called"** suggested.
> **Teen / bullying:** The joke's content is not given, no attack on body or identity ✅

The conductor summarizes this note for the content owner; the owner says "only 'it is called'", and the fix is applied.

### 3 · Voice Director (`ses-yonetmeni`) → voice-over brief &nbsp; `02c-seslendirme-V15.md`

Every sentence gets a **tone tag** and a **pause**. The voice is generated by ElevenLabs.

| # | Who | Sentence | Tone | Pause |
|---|---|---|---|---|
| 1 | Counselor | Do you laugh at the joke even when it hurts you? | `[warm, curious]` | 0.6 s |
| 2 | Guest | Everyone laughed, so did I; what bothered me most was that. | `[sheepish, self-mocking]` | 0.6 s |
| 7 | Guest | I said "Yeah." | `[deflated, self-mocking]` | 0.6 s |
| 12 | Counselor | This is called emotional dissonance. | `[warm, with weight]` | 0.35 s |
| 15 | Guest | It felt like, since I laughed, I had no right to be sad. | `[quietly, vulnerable]` | **1.5 s** (before the ending) |

The content owner listens, and corrections come **by sentence number** ("5 more tired", "try 12 again"); only those sentences are regenerated. In V15 sentences 2, 4, 5, 6 and 12 changed in the third version, and the other eleven stayed as first generated.

Generation writes **the exact second each word is spoken** to `hizalama.json` (alignment); the video takes all of its timing from it.

### 3c · Visual Director (`gorsel-yonetmen`) → visual plan &nbsp; `03-gorsel-plan-V15.md`

Turns the script into camera setups: who speaks, what the framing is, what the transition is, **what the silent character does** (reaction), and when the concept name appears on screen. The guest's look is translated from the card straight into engine parameters.

| Card line | Engine parameter |
|---|---|
| hair | `sac: { stil: 'kisa-kivircik', renk: 'siyah' }` |
| top | `ust: { tur: 'kapusonlu', renk: '#B4B6BA', kol: 'uzun' }` |
| accessories and pose | `aksesuar: ['kulaklik-kulak','okul-cantasi-yer']`, `poz: 'cokuk'` |

| # | Time | Speaker | Framing | Why |
|---|---|---|---|---|
| 1 | 0–3.6 s | counselor | `danisman-genis` (counselor, wide) | The hook question lands in the first second, in the counselor's voice |
| 2 | 3.6–6.9 | guest | `konuk` (guest) | The confession cuts to the guest's face |
| 8 | 20.1–22.9 | guest | `konuk` | At "Yeah." a ready-made smile appears (reaction: `gulumse`) |
| 14 | 43.3–46.6 | counselor | `genis` (wide, zoom-out) | **The concept turning point:** the room opens up, the counselor makes one hand gesture as she names it |
| 18 | 63.0–68.5 | counselor | `genis` (slow zoom-out) | The closing question with both people, 2.5 s of calm at the end |

The plan is written in `film.js` like this:

```js
plan: [
  { t0: 0,     kadraj: 'danisman-genis', giris: [0.3, 1.2] },                       // c1 hook (counselor)
  { t0: 3.62,  kadraj: 'konuk', gecis: 'kesme' },                                   // c2 confession
  { t0: 43.32, kadraj: 'genis', gecis: 'zoom-out', gecisSure: 1.2, yaklas: .03 },   // c12 concept moment
],
el:     [ { kim: 'danisman', t0: 44.0, t1: 45.9 } ],                                // concept name, one gesture
tepki:  [ { kim: 'konuk', t0: 21.0, t1: 22.8, agiz: 'gulumse' } ],                  // "Yeah."
```

### 4 · Video Producer (`video-uretici`) → storyboard and preview

The video producer draws the plan with the engine. First, one frame from every shot is shown to the content owner as a **storyboard**; once the voiced preview is approved, the final is rendered. Below is V15's 18-shot storyboard, with each frame on top and the current part of the speech under it:

<div align="center">
<img src="docs/ornek-V15/kare-dizisi.jpg" width="760" alt="V15 storyboard: 18 shots">
</div>

Every shot is checked with the question "what would a stranger see looking at this frame?": are the face and mouth in the safe area, does anything spill into the subtitle band, are the hands drawn correctly.

### 5 · Publisher (`yayinci`) → publishing package &nbsp; `05-yayin-V15.md`

> Do you laugh at the joke even when it hurts you?
>
> Getting hurt and laughing anyway: saying "yeah" while inside you say "stop". […]
>
> What was the last joke you laughed off but couldn't forget? Feel free to write it in the comments.
> Send this to the friend who is thought to be unbreakable because they turn everything into a joke.
>
> `#hemdem #duygusaluyumsuzluk #arkadaşlık #kırılmak #psikoloji`

The first line carries the keyword and the hook, within the first ~125 characters (the part visible before "more"). The caption has no links, and its invitation isn't a generic call to action but a nudge that touches the concrete relationship the video describes. The package also includes alt text, cover text, a posting time and a reminder of the AI label. The publisher doesn't post; the conductor does, with the content owner's explicit approval.

### A new guest in every video

The counselor and the room are fixed; the guest differs from the previous ones in **look, job, age and voice**. The guest's image is shown together with the voice approval, before anyone is cut into the edit:

<div align="center">
<img src="docs/ornek-V15/konuk-gorseli.jpg" width="760" alt="Three different guests: a high-schooler in a grey hoodie, a young man in a burgundy bomber jacket, an elderly woman in a purple blouse; all in the same therapy room, with the same counselor">
</div>

---

## The team

```mermaid
flowchart LR
    S(["👤 Content owner"]) <--> SEF["🍵 Şef (Conductor)"]
    SEF --> KA["🔭 Konu Avcısı (Topic Hunter)"]
    SEF --> SE["✒️ Senarist (Screenwriter)"]
    SEF --> DO["🔍 Doğrulayıcı (Verifier)"]
    SEF --> SY["🎙️ Ses Yönetmeni (Voice Director)"]
    SEF --> GY["🎨 Görsel Yönetmen (Visual Director)"]
    SEF --> VU["🎬 Video Üretici (Video Producer)"]
    SEF --> YA["📣 Yayıncı (Publisher)"]
```

In Claude Code terms, **Şef is a skill** (it runs in the main session and manages the line); the other seven are **subagents** (each runs in its own context and hands its result back).

| Agent | What it does | Produces |
|---|---|---|
| **Şef** (Conductor) | Runs the line. Produces no content; judges every output against [`sef-kriterleri.md`](sef-kriterleri.md), makes a recommendation, gets approval from the content owner, and records the day. Reads the lessons log every day. Posts the approved package through Claude in Chrome (shows the screen and asks for explicit approval before "Share"). | `gunluk/<date>/durum.md` |
| **Konu Avcısı** (Topic Hunter) | Brings **once a week** 10–14 timeless suggestions (social pressure, a thinker's quote, an inner feeling, a forgotten Turkish word, a world word with no Turkish equivalent). One or two days before a special day it adds a short extra run for a special-day idea. Doesn't follow news or trends. v2 topics have their own pool. | `01-konular-hafta.md` |
| **Senarist** (Screenwriter) | v1: a 40–45 s voice-over script with a Sav. v2: the guest card and a two-voice 50–60 s script, in a single run. Doesn't judge, makes you think. | `02-metin-<code>.md` |
| **Doğrulayıcı** (Verifier) | **v1:** the source and owner of a quote, copyright, dates and factual claims, red lines, a dictionary check. **v2:** editor; hook strength, language and feel, warnings for harsh or misreadable lines, AI-sounding patterns. Gives a clear verdict: ready / correction needed / don't use. | `02b-dogrulama-<code>.md` |
| **Ses Yönetmeni** (Voice Director) | Voices the script sentence by sentence with tone through ElevenLabs and extracts every word's timing. Regenerates only the sentences that got a note. Picks music for each video (from the library) or composes it. Two voices in v2. | `ses.wav`, `hizalama.json`, `muzik.mp3` |
| **Görsel Yönetmen** (Visual Director) | v1: a 5–9 shot flowing edit. v2: cut and zoom plan for whoever speaks, reactions, hand gestures, the guest's look as engine parameters. | `03-gorsel-plan-<code>.md` |
| **Video Üretici** (Video Producer) | **Draws the plan in code** with the engine: storyboard, voiced preview, then the final and an Instagram version under 10 MB after approval. | `film.js`, `onizleme.mp4`, `final.mp4` |
| **Yayıncı** (Publisher) | A keyword-rich caption, 3–5 hashtags, alt text, cover text, a posting time; plus a phone package (video, cover and caption in one folder). Doesn't post. | `05-yayin-<code>.md` |

The topic hunter, verifier, publisher and voice director run on a lighter model (`sonnet`); the screenwriter, visual director and video producer run on the stronger model. In v2, topic and script generation can come from outside (ChatGPT); the editor (Verifier) is always on Claude.

---

## The production line

```mermaid
flowchart TD
    A["1 · Topic<br/><i>Topic Hunter</i>"] -->|topic chosen| B["2 · Script<br/><i>Screenwriter</i>"]
    B --> C["2b · Verification / editor<br/><i>Verifier</i>"]
    C -->|script approved| D["3 · Voice-over brief<br/><i>Voice Director</i>"]
    C -->|script approved| F["3c · Visual plan<br/><i>Visual Director</i>"]
    D -->|brief approved| E["3b · Voice + music<br/><i>ElevenLabs</i>"]
    E -->|voice approved| G
    F -->|plan approved| G["4 · Preview + storyboard<br/><i>Video Producer</i>"]
    G -->|preview approved| I["4c · Final video"]
    I -->|final approved| Y["5 · Publishing package<br/><i>Publisher</i>"]
    Y --> J(["Conductor posts<br/><i>with the content owner's explicit approval</i>"])
```

- **There is a gate above every arrow:** the next step doesn't start until the content owner approves.
- **The voice comes before the video.** The video takes all its timing from the real voice; subtitles, camera and movements fit the speech word for word.
- **Only the problem part is redone in a revision:** if one sentence's tone isn't liked, only that sentence is regenerated; if one shot isn't liked, only that shot.
- **The storyboard isn't a separate gate;** it is presented together with the preview.
- **In v2 the script and the guest card are a single gate;** the guest's image is seen together with the voice approval.

### Daily rhythm

- Current rhythm: **1 video a day, posted in the evening** (21:00–22:00). The goal is 2 a day: a light one at noon, a deep one in the evening.
- **Each video runs in a new session;** the conductor resumes from `durum.md` at the start of the day.
- Topics arrive weekly in one batch; the daily work picks from that list and from `arsiv/saklanan-oneriler.md` (saved suggestions).
- For music, the library comes first ([`motor/muzik/KATALOG.md`](motor/muzik/KATALOG.md)); new music only if the mood is clearly different or no fitting track exists, with at most 2 attempts.

---

## Visual styles

Each video is made in one style; the content owner names it and the conductor writes it to `durum.md`.

| Style | Code | For | Look |
|---|---|---|---|
| **Hemdem Miniature** (*Minyatür*) | `style: 'minyatur'` | v1 | The Ottoman miniature and illumination tradition: flat pigment, thick outlines, gold leaf waking in lamplight, flowing shot-by-shot scenes, memories in a golden sky |
| **Hemdem Crayon** | `style: 'crayon'` | v1 | A wax-crayon texture on top of the miniature engine; shot, transition and subtitle code are shared |
| **Cut Paper** (*Kesik Kâğıt*) | `Stil: Kesik Kâğıt` | v2 | Layers of cut paper: a fixed therapy room, frontal composition, a single-character face zoom on whoever speaks, a separate mouth piece, daydream clouds |

The older **Hemdem Sketch** (*Eskiz*) engine remains only for the first videos. Style references and licence notes: [`tasarim/REFERANSLAR.md`](tasarim/REFERANSLAR.md).

---

## The engine

Videos aren't made with a video editor, they're made **in code**: each film is a JavaScript file, and the engine draws it frame by frame in Chrome and turns it into an MP4 (Node, Chrome, ffmpeg).

| File | What it does |
|---|---|
| [`motor/minyatur.js`](motor/minyatur.js) | The miniature drawing library: pigment, gold leaf, figures, set pieces, camera, shots and transitions, cartouche, subtitles |
| [`motor/crayon.js`](motor/crayon.js) | The wax-crayon layer |
| [`motor/kesik-kagit.js`](motor/kesik-kagit.js) | Cut Paper: the therapy room, counselor and guest, framings, reactions and hand gestures, the mouth piece |
| [`motor/kesik-kagit-hayal.js`](motor/kesik-kagit-hayal.js) | Daydream clouds and zoom-out transitions |
| [`motor/render.js`](motor/render.js) | Draws the film file in Chrome; a single frame (PNG) or a video (MP4) |
| [`motor/ses-uret.js`](motor/ses-uret.js) | Sentence-by-sentence voice-over with tone through ElevenLabs; word timings (`hizalama.json`) |
| [`motor/muzik-uret.js`](motor/muzik-uret.js) | Wordless solo oud and piano through ElevenLabs Music |
| [`motor/birlestir.js`](motor/birlestir.js) | Merges picture, voice and music; measures the music and sits it under the voice, final mix at −14 LUFS |

The skeleton of a film:

```js
window.FILM = {
  style: 'minyatur',
  subs: 'ses',            // subtitles come automatically from the voice's word timings
  render(g, t, M) {
    M.cekimler(g, t, [
      { a: 0,          b: M.c(5).bas, ciz: oda, gecis: { tur: 'esles' } },
      { a: M.c(5).bas, b: M.c(6).bas, ciz: ani, gecis: { tur: 'silme', on: 'servi' } },
      { a: M.c(6).bas, b: 99,         ciz: kahvehane },
    ]);
  },
};
```

`M.c(5).bas` = the second at which the 5th sentence is spoken (`bas` = start). No timing is ever written by hand. Detailed guide: [`motor/README.md`](motor/README.md) (Turkish).

The local page in `atolye/` (workshop) shows the agents while they work; `youtube-intro/` is the source of the channel's intro video.

---

## Memory and learning

| File | Contents |
|---|---|
| [`MARKA.md`](MARKA.md) | Brand guide: identity, tone, the reel skeleton, red lines, visual identity, Hemdem v2. The shared compass of all agents |
| [`sef-kriterleri.md`](sef-kriterleri.md) | The criteria the conductor judges each step by (🔴 red lines) |
| [`arsiv/dersler.md`](arsiv/dersler.md) | **Lessons log:** lasting decisions and lessons from mistakes. A lesson counts as "done" only once it has been written into the relevant instruction file |
| [`arsiv/islenen-konular.md`](arsiv/islenen-konular.md) | Topics already used; prevents repeats |
| [`arsiv/savlar.md`](arsiv/savlar.md) | The Sav and closing of every published video; for a future book and product |
| [`arsiv/olcumler.md`](arsiv/olcumler.md) | Each video's Instagram numbers at ~48 hours (skip rate, watch time, shares, saves); summarized every 5 videos |
| [`arsiv/saklanan-oneriler.md`](arsiv/saklanan-oneriler.md) | Topics the content owner set aside for the next day |
| [`arsiv/hafta-plani.md`](arsiv/hafta-plani.md) | The week's topics and hooks |
| [`arsiv/hemdem-v2-konular.md`](arsiv/hemdem-v2-konular.md) | The v2 topic pool |

---

## Folder structure

```
instagram-reels-pipeline/
├── CLAUDE.md               project instructions (the main session is always the conductor)
├── MARKA.md                brand guide
├── sef-kriterleri.md       evaluation criteria
├── .claude/
│   ├── agents/             seven specialist agents
│   └── skills/sef/         the conductor (Şef)
├── motor/                  video, voice and music generation in code; music catalogue
├── arsiv/                  lessons log, topics, savs, measurements
├── atolye/                 local page that shows the agents at work
├── tasarim/                style experiments and references
├── youtube-intro/          channel intro
├── docs/ornek-V15/         the example images in this README
└── gunluk/<date>/          each day's production (not in the repo)
```

---

## Setup

You need: [Claude Code](https://claude.com/claude-code), Node.js 20+, Google Chrome (or Edge), ffmpeg, and an ElevenLabs account (for voice-over and music).

```bash
git clone https://github.com/cobanhuseyinbahadir/instagram-reels-pipeline.git
cd instagram-reels-pipeline/motor
npm install
```

The ElevenLabs key is never written into code or files; on Windows it is kept as a user environment variable:

```powershell
[Environment]::SetEnvironmentVariable('ELEVENLABS_API_KEY', 'sk_...', 'User')
```

Then open Claude Code in the project folder and just call the conductor:

```
/sef günü başlat
```

(`günü başlat` = "start the day".)

---

## What is not in the repo

The daily production folder (`gunluk/`), audio, video and image files, and the API key are deliberately kept out of the repo (see [`.gitignore`](.gitignore)). The one exception is the `docs/` folder: the example images in this README live there. Media files stay on the computer and can be regenerated from the film files.

<div align="center">

*Hemdem asks, it doesn't tell.*

</div>
