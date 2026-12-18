# D0 resource matrix

Research snapshot, 17 December 2026. Recommendations are for the architect's later authorized work. **Install now** means the next authorized implementation or verification task should add the tool if needed. **Defer** includes useful references and conditional pilots. **No** means exclude from the current toolchain. Free means the named use requires no payment, converting trial, or card. Agent skills assume the owner's existing agent access. Windows compatibility describes upstream support or a plausible host path. All candidate installations, runtime checks, and sample renders are **Unverified**.

[ADR-0015](../../decisions/0015-strata-studio.md) governs public pages. They render complete server HTML, work without JavaScript, and may load one same-origin external enhancement module of at most 25 KB compressed in total. No hydration, no inline script, and no animation library without a new ADR. [DESIGN.md](../DESIGN.md) also excludes WebGL, canvas loops and video backgrounds without an ADR. Local development tools, server-rendered assets and authored media have different delivery paths. “Current” below means the rule applies as written, even if a bundle could technically run under `script-src 'self'`.

## Decision table

| Resource | What it does (1) | Really free? (6) | Licence or terms (7) | Recommendation (10) |
| --- | --- | --- | --- | --- |
| Impeccable | Design guidance, critique, audits and optional live edits | Yes for the local skill, detector, and localhost Live Mode. Pro and its card-required trial are excluded | Apache-2.0 for open source. Pro terms separate | Defer any install. Use the existing skill for a bounded critique |
| Taste Skill | Art direction, reference-led composition and browser checks | Yes for skill and local checks. External media terms vary | MIT for repo | Defer. Existing Claude cache is enough for selective use |
| Hallmark | Themes, design floor, restyle audit and lint | Yes for skill and local lint | MIT. Photo licences separate | No |
| Awwwards skill | Concept, art direction and production workflow | Yes for skill and local tooling. Optional assets vary | MIT | No |
| Jury skill | Browser evidence and weighted critique | Yes for local skill and optional browser helpers | MIT | Defer until the in-house loop has a documented coverage gap |
| Site Clone | Reference teardown and pixel-diff reconstruction | Yes for tooling. Target assets have their own rights | MIT | No |
| Animate | Generates deterministic procedural video from a storyboard | Yes for local render and own audio. External voice service optional | MIT | Defer to an approved explainer |
| Blender to Web | Models from a parts file, exports and verifies a web scene | Yes for small local render and export. Rented GPU path costs money | MIT | Defer to an approved offline asset pilot |
| React Bits | Source-distributed animated UI components | Yes for components within the applicable terms. Separate Pro offering out of scope | MIT with Commons Clause | No |
| Awesome DESIGN.md | Unofficial brand design-system readings | Yes for public repository | MIT for repository text. Underlying brands and assets remain separate | Defer installation. Read selectively |
| Oil Motion | Prepares frame sequences and interaction-driven playback | Local processing only. Default model generations billed | MIT | No for site workflow |
| AnyMachine | Rigs and validates mechanical models | Yes for local supplied workflows. Model generation may be billed | MIT | Defer to a mechanical exhibit with a concrete need |
| Blueprint | Spatial build-up films from sketches or plans | Yes for documented local code and cited CC0 assets | MIT code, cited CC0 assets | No |
| Lemo Opuscar | Code-driven film recipes and demo films | Public browsing and MIT code. Commercial reuse of recipe docs requires separate terms | MIT code, CC BY-NC 4.0 docs and prompts, CC BY 4.0 licensable demo contributions, exclusions | Defer. Use as viewing reference |
| Manim | Programmatic mathematical animation | Yes for local Community Edition | MIT | Defer to a specific research explainer |
| PixelFX | Pixel-art effects and sprite exports | Yes for local library and skill | MIT | No for Studio |
| Librosa | Offline music and audio analysis | Yes for local library | ISC | Defer to an approved sound-led film |
| Video ShotCraft | Shot recipes, beat sync and editable Remotion promos | Yes for public recipes and eligible local rendering. Check audio and renderer terms | Apache-2.0 code/docs. Audio and Remotion licensed separately | Defer to a commissioned clip |
| Blender MCP | Lets agents drive Blender over MCP | Yes for local connector and Blender. Optional asset/image services have separate terms | GPL-3.0 upstream licence | Defer unless offline Blender alone cannot meet a task |
| React Three Rapier | WebAssembly-backed rigid body physics for R3F | Yes for local packages | MIT wrapper. Rapier engine under Apache-2.0 | Defer to a justified Lab simulation and ADR |
| Anthropic frontend-design skill | Design guidance for Claude, usable as skill text | Yes for the public skill with existing agent access | Apache-2.0, individual skill licence | Defer any install. Existing Claude cache suffices |
| Anthropic frontend-design article | Explains targeted design context and skill packaging | Yes, public reading | Published article. No reuse licence identified | Defer installation. Link for method |
| Emil Kowalski skills | Interaction, motion, polish and review guidance | Yes, public skills | MIT | Defer any install. Use existing named skill where present |
| Emil Kowalski site | Public motion examples and authored guidance | Yes for public essays and demos. Courses separate | Published site. No blanket reuse licence identified | Defer installation. Link for motion review |
| Design Loop (Devon Weaver) | Frozen criteria, deterministic gates and fresh-context critique | Yes for skill and local checks | MIT | No, adopt the frozen-criteria technique |
| Design Loop (Victor Benazzi) | Reference-driven builder and specialised isolated critics | Yes for skill. Media, renderer and agents depend on the chosen host | MIT | No, overlaps the project loop |
| UI/UX Pro Max | Searchable design heuristics and generated systems | Yes for public skill and local search. Hosted offerings separate | MIT | Defer. Existing Claude cache is enough |
| GSAP | Timelines, scroll, text, SVG and path animation | Yes under Standard License, including formerly paid plugins and ordinary commercial website use | GSAP Standard License with a competing visual animation builder restriction | No for public runtime |
| Motion | JS and React animation, gestures, springs and layout movement | Yes for core. Motion+ is paid | MIT core. Motion+ separate | No for public runtime |
| Lenis | JS-controlled smooth scroll | Yes for core | MIT | No |
| Playwright | Repeatable browser actions, screenshots and assertions | Yes for local tooling and browsers. Cloud services separate | Apache-2.0 | Install now for reproducible checks if existing tooling lacks them |
| Chrome DevTools MCP | Agent access to network, console, DOM and traces | Yes for local Chrome and connector | BSD-3-Clause | Defer. Use existing browser tools and DevTools first |
| Lighthouse | Local lab performance and quality audits | Yes in DevTools or CLI. Hosted alternatives separate | Apache-2.0 | Install now category, via bundled DevTools, with no new package |
| axe-core | Automated accessibility rules against rendered HTML | Yes for local core. Deque commercial products separate | MPL-2.0 upstream | Install now as S1 dev tooling, subject to checking the selected release and correcting the licence record |
| Three.js | Browser 3D and glTF rendering | Yes for engine. Model and texture rights separate | MIT | Defer to a justified offline or Lab task |
| React Three Fiber | Declarative React renderer for Three.js | Yes for packages | MIT | Defer to a justified Lab task and ADR |
| Lucide | Consistent SVG icons | Yes | ISC with MIT notices for inherited Feather icons | Defer until there is a concrete icon gap |
| Radix | Unstyled interactive primitives | Yes for core primitives | MIT | No on public pages. Defer admin adoption |
| Storybook | Component workshop with isolated states | Yes locally. Hosted visual testing separate | MIT | Defer |
| NAumQObJEwM | Case for professional references, critique and an asset library | Public viewing. External workflow services excluded | Creator/YouTube terms. No reuse licence verified | Defer installation. Reference |
| N-vO8lhdxS4 | Comparison of web design, motion and 3D repos | Public viewing. Sponsors and tools have separate terms | Creator/YouTube terms. No reuse licence verified | Defer installation. Reference |
| 7Y656bMpANs | Seven motion, audio, rendering and physics repos | Public viewing. Repository and media terms separate | Creator/YouTube terms. No reuse licence verified | Defer installation. Reference |
| aTEvOXfXFZQ | References, tool selection and iteration | Public viewing. Image generation separate | Creator/YouTube terms. No reuse licence verified | Defer installation. Reference |
| -FWcve-uzJI | Inspiration, skills and an iteration brief | Public viewing. Tools and screenshot rights separate | Creator/YouTube terms. No reuse licence verified | Defer installation. Reference |
| VwGrXe2ricE | Design references, generated assets, independent critique and copy editing | Public viewing. Sponsored generation workflow excluded | Creator/YouTube terms. No reuse licence verified | Defer installation. Reference |

## Skills and creative repositories

### Impeccable

- **Relevance, equivalent and fit** — Primary optional design critique aid for existing Studio pages. Use its typography, hierarchy, consistency and anti-pattern vocabulary to annotate one screenshot set against the local design standard. The repo's [independent rubric](../design-loop.md) owns acceptance. Skip its design-system init and live-edit workflow on PrinceHQ.
- **Claude Code, Codex and Windows 11** — Upstream supports both agents. Inventory shows a Claude skill directory and a Codex plugin. The Markdown review path is portable. Native Windows live tooling and the installed version's behaviour are Unverified.
- **Dependencies and security** — Review guidance uses the existing agent. The fuller workflow can run an installer, detector/binary, hooks and local live services. The catalog, update checks and telemetry are different network paths. Upstream documents `IMPECCABLE_OFFLINE=1` for network fetches. Avoid hooks, live edit, and new catalog/provider contacts for the first trial. Pro journeys, additional checks and artifacts are separate paid features. [Upstream and its runtime notes](https://github.com/pbakaus/impeccable), [Privacy](https://impeccable.style/privacy), [Free and paid features](https://impeccable.style/pricing/).
- **Verification** — In a later authorized review, invoke Claude `/impeccable` or Codex `$impeccable` in critique mode on one synthetic 390/1440 screenshot pair. Record two concrete, evidence-backed findings with token or component references. Check the working tree diff before and after.

### Taste Skill

- **Relevance, equivalent and fit** — Useful for comparisons of composition, image direction and responsive hierarchy. Existing `DESIGN.md` already specifies the layout language and art direction. Select one idea for a paper or screenshot pass. Its starter HTML and photo choices would duplicate or override Studio decisions.
- **Claude Code, Codex and Windows 11** — Both agents have upstream plugin paths. The upstream linked installer describes a Git Bash junction fallback on Windows. Claude cache shows 2.1.5. Codex's `gpt-taste` directory by itself establishes no equivalence to Leonxlnx's upstream skill.
- **Dependencies and security** — Node 22+ and installed Chrome, Edge or Chromium for documented checks. FFmpeg optional for image work. Browser and photo scripts run locally, with optional fetches for more photos/icons. Asset terms and any generation calls require separate review. [Upstream](https://github.com/Leonxlnx/taste-skill).
- **Verification** — On a synthetic screenshot, ask for one composition revision and one narrow-screen crop revision. Compare against the local layout rules and confirm no templates or photos were added.

### Hallmark

- **Relevance, equivalent and fit** — Its existing-page audit and content-preservation diff can help identify a restyle regression. Impeccable and the local motion, typography and originality critics cover the current need. Its themes would add a competing visual direction.
- **Claude Code, Codex and Windows 11** — Upstream supports both. Node and Chrome provide a native Windows path. End-to-end render checks are Unverified.
- **Dependencies and security** — Node 18+ for the tooling, Chrome and Puppeteer Core for rendered audits. The optional Claude edit hook modifies the agent's workflow. The photo list can fetch Wikimedia assets under individual licences. Read the audit and installer before permitting execution. [Upstream](https://github.com/Nutlope/hallmark).
- **Verification** — If reconsidered, audit a synthetic fixture containing a deliberately repetitive layout, then compare before and after headings, destinations and inputs. Confirm static mode functions without the edit hook.

### Awwwards skill

- **Relevance, equivalent and fit** — A strong method for exploring genuinely different concepts and choosing one memorable interaction. Studio already freezes its design direction and has a review rubric. Upstream's GSAP, Lenis and OGL defaults conflict with the public architecture.
- **Claude Code, Codex and Windows 11** — Upstream documents both hosts. Brief/concept work is portable. Build and browser helpers need compatible Node, npm and Chromium. Full Windows workflow Unverified.
- **Dependencies and security** — Local build and crawl/screenshot scripts can launch a server and browser, read pages and produce artifacts. The generated app may add runtime libraries or fetch fonts and media. Asset and package use is scoped separately. [Upstream](https://github.com/juliobsz/skills#awwwards), [Licence](https://github.com/juliobsz/skills/blob/main/LICENSE).
- **Verification** — Use a paper-only concept exercise on one synthetic flagship and compare its chosen signature interaction with the approved page brief. Any later implementation must still pass the PrinceHQ rubric.

### Jury skill

- **Relevance, equivalent and fit** — Useful example of evidence capture across viewports, focus, hover and throttling. The existing separate S1-V session and ten-critic rubric remain the review authority. Upstream describes judging stills and measurements, with motion feel and sound outside its score. Its published calibration uses two award winners.
- **Claude Code, Codex and Windows 11** — Upstream offers both hosts. The Node/browser helpers appear portable to Windows. No local probe was executed.
- **Dependencies and security** — Node, Playwright/browser and optionally axe-core for screenshot audit. Helpers can crawl URLs and save page images and results. Limit a future pilot to an allowlisted synthetic route in an isolated profile. No evidence of a telemetry requirement in the upstream workflow. [Upstream](https://github.com/juliobsz/skills#jury).
- **Verification** — Seed one overflow and one intentionally unnamed control in a local fixture. Confirm the evidence points to both. Independently review the keyboard and reduced-motion experience and compare the resulting findings with the PrinceHQ scorecard.

### Site Clone

- **Relevance, equivalent and fit** — Its useful idea is an evidence-tagged teardown of computed style, responsive changes and observed motion. Existing public browsing and DevTools can answer those questions. Use the site's own URL as a reference and write an original pattern description.
- **Claude Code, Codex and Windows 11** — Claude-oriented upstream skill and scripts. Codex can use the reading method. Packaged Codex support and the full Windows pipeline are Unverified.
- **Dependencies and security** — Node, Playwright/browser and scenario-dependent reconstruction tooling. Its analysis-only mode still injects runtime probes into the target page. The rebuild path can capture imagery, style and identity, and is unnecessary for PrinceHQ. [Upstream](https://github.com/cth9191/site-clone).
- **Verification** — Demonstrate the underlying technique with DevTools on three viewports of a public reference. Link the original and record one observable geometry or motion principle at each width.

### Animate

- **Relevance, equivalent and fit** — A deterministic story, style-frame, storyboard and export workflow for an AXIIS or FXIL explainer. Use the approved storyboard method immediately when a creative brief exists. Any produced MP4 would be user-initiated media with a poster and a text account.
- **Claude Code, Codex and Windows 11** — Claude plugin upstream. Codex can read the workflow and review the Node tools separately. Upstream lists Windows font fallbacks. Full rendering on this laptop Unverified.
- **Dependencies and security** — Node 18+, Playwright Chromium and FFmpeg. Optional voice timing uses faster-whisper, and optional ElevenLabs voice can require a connector and external data transfer. Capture can visit URLs. Use original, cleared local assets and avoid external voice services for a zero-cost pilot. [Upstream](https://github.com/cth9191/animate#install).
- **Verification** — Render a five-second silent synthetic process animation twice and compare corresponding frames and timing. Review stills and export dimensions before increasing resolution or concurrency.

### Blender to Web

- **Relevance, equivalent and fit** — The useful portions are measurable part manifests, overlap checks and low-resolution style reviews for original technical illustration. Existing AXIIS and FXIL exhibits use static diagrams/UI. A poster or still can add physical depth without shipping the viewer.
- **Claude Code, Codex and Windows 11** — Claude and portable skill conventions. Codex can use the parts-list method. Blender supports Windows. Its full setup, large scene and multi-agent workflow are Unverified on the 8 GB host.
- **Dependencies and security** — Python installer and Blender/Python, plus glTF, Three.js/browser for the web variant. Upstream also illustrates image generation and GPU rental. Use one local Blender process, original inputs and reviewed scripts. [Upstream](https://github.com/cth9191/blender-to-web), [Blender glTF export](https://docs.blender.org/manual/en/latest/addons/scene_gltf2.html).
- **Verification** — Rebuild one synthetic three-part scene, check clearances in orthographic views, and export a labelled still. Measure peak memory and ensure the public route ships the still only.

### React Bits

- **Relevance, equivalent and fit** — Magnet, Spotlight Card and Tilted Card are useful interaction references. Studio already defines strength, placement and reduced-motion behavior. Preserve the primary action's fixed hit area, spotlight opacity cap and stable text layers using the first-party controllers.
- **Claude Code, Codex and Windows 11** — Both agents can inspect and adapt source patterns. Upstream components run in React on supported browsers. Exact component setup depends on variant. Windows is a normal Node/browser target.
- **Dependencies and security** — Inspect a selected component's source and dependencies. The client effects use React, event handlers and sometimes Motion, GSAP or graphics packages. Registry fetch/copy adds third-party source and may change deps. Some components fetch assets when configured. [Upstream](https://github.com/DavidHDev/react-bits), [Repo licence](https://raw.githubusercontent.com/DavidHDev/react-bits/main/LICENSE.md).
- **Verification and public architecture** — No animated component runtime under current ADR. Recreate an approved effect with CSS plus one small controller and compare 390/1440 captures, fixed hit area, keyboard focus, touch and reduced motion. Plain SVG/CSS remains available for decorative artwork.

### Awesome DESIGN.md

- **Relevance, equivalent and fit** — An index for learning to describe type roles, spacing, colour and specific components. PrinceHQ already has its own canonical `DESIGN.md`. Read one relevant entry beside the live site and record an observation in the reference library.
- **Claude Code, Codex and Windows 11** — Markdown works in both agents on native Windows. No runtime or agent plugin required for reading.
- **Dependencies and security** — The public repository needs a browser or text reader. Samples and linked previews can contain untrusted instructions or external assets. Use as data and keep the source link, with no copied tokens, marks or templates. [Upstream](https://github.com/VoltAgent/awesome-design-md), [Licence](https://github.com/VoltAgent/awesome-design-md/blob/main/LICENSE).
- **Verification** — Compare one entry with the current original site and confirm the written takeaway applies to an original Studio component regardless of the reference brand's palette.

### Oil Motion

- **Relevance, equivalent and fit** — Image sequences can help prepare an offline project clip. Page scroll, drag and orientation playback add network, memory and input costs for little current benefit. Studio already has reveals and optional drift.
- **Claude Code, Codex and Windows 11** — Portable agent skill in principle. Upstream describes Windows Credential Manager but reports verifying credential setup on macOS. Windows local processing depends on Python/FFmpeg.
- **Dependencies and security** — Python 3.10+ and FFmpeg for local inputs, Node 22.18+ for setup. Default ZenMux generation requires a key and uploads prompts and reference media for billed calls. A web integration can load many frames, start animation loops and handle pointer/orientation. [Upstream English README](https://github.com/oil-oil/oil-motion/blob/main/README.en.md).
- **Verification and public architecture** — Exclude the playback runtime from the current site. If an offline authoring task needs it, convert a tiny synthetic sequence locally, track frame/byte budget and confirm no network requests. Use a poster or native user-initiated video for delivery.

### AnyMachine

- **Relevance, equivalent and fit** — The rig's normalized controls and mechanical clearance checks are relevant only to a genuine mechanism demonstration. No current public exhibit requires a physical rig. Use existing annotated diagrams until a Lab brief warrants one.
- **Claude Code, Codex and Windows 11** — Both can inspect or run an authorized local repo workflow. Blender and the documented optional PowerShell paths are usable on Windows in principle. Exact example Blender version and RAM use must be checked.
- **Dependencies and security** — Blender Python for local build and glTF checks. Optional FAL-key scripts regenerate references through a network service. Keep them out of a zero-cost local pilot. Review `.blend` auto-execution and Python scripts before running. [Upstream](https://github.com/apekshik/anymachine).
- **Verification** — Build a minimal reviewed hinge example without texture baking or remote generation, check end stops and overlaps, and render a static fallback. Run a GLB verifier only if GLB is an authorized deliverable.

### Blueprint

- **Relevance, equivalent and fit** — The reference-to-parts workflow illustrates staging and scene decomposition. A house build-up has no S1 or flagship requirement. PrinceHQ's original diagrams already show layers of a system.
- **Claude Code, Codex and Windows 11** — Claude-targeted skill. Codex can study its procedural method. Blender is Windows-capable. Shell paths and the full render workflow are Unverified.
- **Dependencies and security** — Blender/Python for generated scenes, optional sound/film tools and separately sourced CC0 materials. Scene scripts can execute local code and need input/output scoping. Fetch only approved public assets in any later trial. [Upstream](https://github.com/Nyxera0x/blueprint).
- **Verification** — If ever needed for spatial content, render one room with synthetic dimensions in low resolution and show that the framing teaches the construction order independently of narration.

### Lemo Opuscar

- **Relevance, equivalent and fit** — Shot vocabulary and code-as-source are useful for a future research film. Start with original storyboard panels, motion rationale and edition notes. There is no film-style dependency in Studio.
- **Claude Code, Codex and Windows 11** — Claude-focused skill. Codex can read public previews and review code within its licence. Per-style local performance and scripts on Windows vary and are Unverified.
- **Dependencies and security** — Code-driven demo tooling varies by style. Review render tools, fonts, model downloads, online TTS, bundled third-party inputs and attribution. Docs and prompts carry noncommercial terms even though first-party code is MIT. Several narration tracks and third-party appearances are excluded. [Repo](https://github.com/lemomo-ai/lemo-opuscar), [Licence and exceptions](https://raw.githubusercontent.com/lemomo-ai/lemo-opuscar/main/LICENSE).
- **Verification** — Inspect one public preview as a reference, then storyboard a distinct synthetic shot. Before adopting any source, verify the exact file and all asset credits against the intended use and test a short offline render.

### Manim

- **Relevance, equivalent and fit** — Strong candidate for an offline mathematical explanation of a resampling step or a simple model. Existing FXIL diagrams and text serve the live page. Deliver one accessible poster, a caption or transcript, and labelled synthetic inputs where needed.
- **Claude Code, Codex and Windows 11** — Both can author local Python in a later task. Community Edition documents Windows installation. Pin the Python environment and optional typesetting tools for the chosen scene.
- **Dependencies and security** — Python and native render/text dependencies such as Cairo and Pango. LaTeX applies to `Tex` and `MathTex`. Review Python scenes and any TeX inputs, assets, shelling out and installation options. A local scene with local assets needs no consumer service. [Upstream](https://github.com/ManimCommunity/manim), [Installation](https://docs.manim.community/en/stable/installation.html).
- **Verification and public architecture** — Offline authoring fits. Render a three-step synthetic resampling explanation at low quality, compare frames to the written algorithm, and confirm the web page needs only the exported media plus HTML. Native SVG and HTML figures can explain simpler cases with zero script.

### PixelFX

- **Relevance, equivalent and fit** — Contact sheets and deterministic sprite timing are useful for a Lab-style experimental asset. Studio's visual language and existing CSS effects cover the public pages. Use a static figure or short video if an original sprite is ever commissioned.
- **Claude Code, Codex and Windows 11** — Claude plugin and portable readable source. Codex can inspect the recipes. The Node tooling and browser are plausible on Windows. The full animation export is Unverified.
- **Dependencies and security** — JS drawing/runtime and Node render, gallery, verification and sprite tools. Export prerequisites vary by format. The installer adds a plugin and helpers can start local servers and render code. Runtime canvas loops are outside the current public standard. [Upstream](https://github.com/patch-gg/pixelfx).
- **Verification and public architecture** — For an offline pilot, inspect a synthetic contact sheet for seams and cropped pixels and open the finite exported asset independently. CSS sprites or static SVG are simpler for a single decorative state.

### Librosa

- **Relevance, equivalent and fit** — Offline onset and beat markers can guide an edited clip. PrinceHQ currently has no sound-led web interaction. Use only when a storyboard requires synchronization and rights-cleared audio exists.
- **Claude Code, Codex and Windows 11** — Both can work with local Python. Wheels and audio decoding support vary by package and format. Verify with the intended Windows Python version and a WAV before adding codec dependencies.
- **Dependencies and security** — Python, NumPy/SciPy and audio libraries. Use local WAV and avoid example-data downloads. A generated beat grid contains only derived timings. No cloud service needed for core analysis. [Upstream](https://github.com/librosa/librosa), [Beat tracking docs](https://librosa.org/doc/latest/generated/librosa.beat.beat_track.html).
- **Verification and public architecture** — Run offline against a synthetic click track at known tempo and measure timestamp error. Native HTML audio with controls covers playback, and Web Audio can inspect an opt-in local browser signal. Comparably accurate beat analysis is unnecessary in the public experience.

### Video ShotCraft

- **Relevance, equivalent and fit** — The shot-card structure and editable storyboard suit future release or technical demo clips. There is no current Studio film or publishing requirement.
- **Claude Code, Codex and Windows 11** — Both supported in upstream. Author documents macOS and Linux rendering experience. Windows rendering of the whole stack is Unverified.
- **Dependencies and security** — Node/npm and Remotion, FFmpeg/ffprobe, optional uv beat tooling and Puppeteer capture. Remotion can download headless Chrome. Optional capture and bundled audio have separate boundaries. Remotion's free licence covers individuals and qualifying small teams, among other categories. Verify the creator/team eligibility and each clip's audio terms before use. [Upstream](https://github.com/Vincentwei1021/video-shotcraft#requirements), [Remotion licence](https://www.remotion.dev/docs/license).
- **Verification and public architecture** — Do a five-second local pilot with a cleared asset at one render worker. Verify its frame size, captions and clip credits. Public delivery can use native video, a poster and a transcript. Remotion rendering belongs outside the public runtime.

### Blender MCP

- **Relevance, equivalent and fit** — Could automate authoring an original still. Manual Blender or a small reviewed Blender Python scene can produce the same initial evidence with fewer permissions. No public dependency.
- **Claude Code, Codex and Windows 11** — Upstream documents both, including Codex plugin or stdio, and Windows uv setup. The Blender addon and MCP process both have to be running. The setup and resource use on this host are Unverified.
- **Dependencies and security** — Blender 3+, Python 3.10+, uv/uvx and an addon socket. The addon accepts commands and exposes scene data, including Python execution capability. Upstream describes anonymous default events and opt-in content telemetry, with `DISABLE_TELEMETRY=true` documented for full disablement. Optional asset or model services have separate network and credential requirements. Use a synthetic scene if ever authorized. [Upstream and telemetry](https://github.com/ahujasid/mcp-for-blender#telemetry-control), [Licence](https://raw.githubusercontent.com/ahujasid/mcp-for-blender/main/LICENSE).
- **Verification** — In an isolated Blender project, connect to loopback, create one synthetic geometric object, save it and render a still. Inspect process memory, tool I/O and outbound connections before attempting a real asset.

### React Three Rapier

- **Relevance, equivalent and fit** — Only justified when a Lab visitor needs to alter a physical variable and observe its effect. Current AXIIS, FXIL and build ledger have no such need. A labelled diagram or finite pre-rendered sequence explains simpler relationships.
- **Claude Code, Codex and Windows 11** — Both can work with the JS packages. Native Windows/browser support follows the GPU/browser and WASM stack. Upstream pairs Rapier 2 with R3F 9 and React 19.
- **Dependencies and security** — React, R3F, Three.js and Rapier/WASM. Review decoder and asset requests, memory and WASM CSP requirements for the exact toolchain. A same-origin URL alone does not prove the current CSP allows WASM compilation. [Wrapper](https://github.com/pmndrs/react-three-rapier), [Engine licence](https://github.com/dimforge/rapier/blob/master/LICENSE).
- **Verification and public architecture** — No under current rules due to client React/3D/physics requirements. If an ADR authorizes a demonstration, verify a known boundary condition while keeping a text and diagram fallback and record CSP, byte weight, frame stability and accessible controls. There is no general browser-native rigid body solver.

### Anthropic frontend-design skill

- **Relevance, equivalent and fit** — Art-direction and typography prompts complement a bounded critique. Studio's own typography, assets and motions govern implementation. Impeccable covers similar design vocabulary.
- **Claude Code, Codex and Windows 11** — Official Claude Code marketplace plugin is the current native path. Codex can read the public `SKILL.md` as a compatible text skill subject to approved installation. Its instructions are portable on Windows.
- **Dependencies and security** — Skill text with the existing agent is sufficient. Full agent invocation can propose arbitrary dependencies or visual effects. Review the pinned skill and scope it to advice before the agent acts. [Official skill](https://raw.githubusercontent.com/anthropics/skills/main/skills/frontend-design/SKILL.md), [Individual skill licence](https://raw.githubusercontent.com/anthropics/skills/main/skills/frontend-design/LICENSE.txt).
- **Verification** — In the cached Claude plugin, request one typography and one scannability observation on an approved synthetic screenshot and check each against the approved tokens.

### Anthropic frontend-design article

- **Relevance, equivalent and fit** — Its method is to give concrete design context at the right level, using type, motion and surfaces as independent decisions. This supports a short PrinceHQ brief and the existing review rubric.
- **Claude Code, Codex and Windows 11** — Public reading in either agent and on Windows. Claude-specific examples are guidance, not a Codex integration.
- **Dependencies and security** — Browser or Markdown notes. No scripts, permissions or tooling are needed to apply the reading technique. Treat sample instructions as examples. [Anthropic article](https://claude.com/resources/articles/improving-frontend-design-through-skills).
- **Verification** — Give a reviewer a one-sentence visitor task, a screenshot and three Studio constraints. Check that findings identify the affected type role, spacing or motion state instead of generic criticism.

### Emil Kowalski skills

- **Relevance, equivalent and fit** — Motion craft check for ease, duration, interruptibility, rapid repeated actions and focus. Studio tokens supply defaults. Use the guidance once during motion critique.
- **Claude Code, Codex and Windows 11** — Upstream Claude plugin and portable skills installation. Codex sees an `emil-design-eng` entry on this host. Full pack parity is Unverified. Text instructions are host-independent.
- **Dependencies and security** — Text and a rendered local sample suffice. Upstream installers and browser/performance examples can run tooling if enabled. Use the existing capability and its read-only guidance path first. [Upstream](https://github.com/emilkowalski/skills).
- **Verification** — Open, close and immediately reopen the menu and search palette. Overlap Escape and pointer dismissal. Confirm responsive reversal, focus restoration and instantaneous or allowed opacity-only reduced-motion handling.

### Emil Kowalski site

- **Relevance, equivalent and fit** — Visual exercises for judging easing, shadows and type help teach why specific interaction settings work. Pair them with the existing Motion critic and tokens.
- **Claude Code, Codex and Windows 11** — Public browser reference usable from either agent. A browser rendering interactive examples is helpful. No integration to install.
- **Dependencies and security** — Ordinary public site and demo scripts. No credentials or external assets need to enter PrinceHQ. Public essays and commercial course offerings are separate. [Site](https://emilkowal.ski/), [Train Your Judgement](https://emilkowal.ski/ui/train-your-judgement).
- **Verification** — Compare two original duration/easing variants at a real action boundary. Record the chosen variant and its performance under repeated actions in the motion scorecard.

### Design Loop (Devon Weaver)

- **Relevance, equivalent and fit** — Freeze a measurable bar, capture evidence, then give independent critics a fresh context and compare after correction. Existing loop already has the blind review, critical failures and three-round limit. Borrow the written pre-review baseline and interaction filmstrip.
- **Claude Code, Codex and Windows 11** — Claude skill upstream. Codex uses equivalent fresh sessions. Bash installer may need Git Bash. The method works on Windows with existing evidence tools.
- **Dependencies and security** — Reviewer contexts, a renderer/screenshots, optional Playwright and lint. Installer writes skills. External critic or API fan-out is unnecessary and has additional disclosure implications. [Upstream](https://github.com/devonbweaver/design-loop).
- **Verification** — Run the existing S1-V review with a brief and evidence baseline fixed before scoring. Confirm the independent score appears before reconciliation, and check that corrections use the same fixture and rubric.

### Design Loop (Victor Benazzi)

- **Relevance, equivalent and fit** — Strong reminder to tie a reference to a visitor task and score the real rendered output. Overlaps PrinceHQ's separate reviewer. Use one referenced region and a clear task per screenshot rather than replacing the rubric.
- **Claude Code, Codex and Windows 11** — Both have documented install targets. Git Bash may be needed for the installer. Isolated contexts and render support determine actual execution.
- **Dependencies and security** — Bash installer copies skills to user or project paths. Its media and critic requirements can invoke multiple agents, render tools and external services. Keep PrinceHQ review local to its authorized sessions. [Upstream](https://github.com/victorbenazzi/design-loop).
- **Verification** — Use a concrete mobile comparison and have the existing fresh-context reviewer identify one geometry or navigation issue with evidence. Record that issue in the project scorecard.

### UI/UX Pro Max

- **Relevance, equivalent and fit** — Its searchable design catalogue can provide an accessibility or empty-state prompt. Its generated palette and design system would conflict with Studio. The local design and rubric cover recurring decisions.
- **Claude Code, Codex and Windows 11** — Upstream supports both and allows standard skill folders. Windows can run local Python 3. Claude has a cached plugin and the equivalent Codex installation is Unverified.
- **Dependencies and security** — Local database/search uses Python 3 standard library per upstream. Optional CLI installation uses npm and changes skill files. Use the cached skill only if its source and scope are appropriate for the task. [Upstream](https://github.com/nextlevelbuilder/ui-ux-pro-max-skill#prerequisites).
- **Verification** — Query one synthetic accessibility topic offline, then validate the finding in a browser and map it to the existing design requirement. Avoid design-system generation in this repo.

## Libraries and tools

### GSAP

- **Relevance, equivalent and fit** — Timelines, ScrollTrigger, SplitText, MotionPath and SVG animations are capable but the current needs are hover, reveal, anchors and navigation. The specified CSS and controllers already cover these. Installed GSAP skill folders are guidance.
- **Claude Code, Codex and Windows 11** — Both can work with Node and browser builds. The installed Claude guidance and public GSAP docs are available to the relevant agents. A same-origin Windows browser trial is feasible.
- **Dependencies and security** — Core plus selected plugins. Core and plugins are available publicly under the Standard License. The core can run without a third-party asset host or service, but a CDN integration would violate the current script policy. Review any plugins, font-dependent SplitText behavior, DOM changes and generated style effects. [Official release](https://gsap.com/blog/3-13/), [Standard License](https://gsap.com/community/standard-license/), [GSAP documentation](https://gsap.com/docs/v3/).
- **Verification and public architecture** — No current public runtime. CSS transitions, WAAPI, IntersectionObserver and CSS motion paths cover current effects. Cross-document View Transitions preserve normal navigation. If an ADR ever identifies a gap, test the exact self-hosted plugin subset with combined compressed bytes, no-JS fallback, mobile scrolling and screen-reader text. [Native transitions](https://developer.mozilla.org/en-US/docs/Web/API/View_Transition_API/Using).

### Motion

- **Relevance, equivalent and fit** — React gestures, springs and layout changes can help a future interactive admin feature. Studio needs basic interruptible transitions and already has shared CSS motion tokens and a first-party enhancement layer.
- **Claude Code, Codex and Windows 11** — Both can work with the core JS or React packages on Windows. React integrations execute in the browser for input, gesture and layout behavior.
- **Dependencies and security** — Open core has vanilla JS and React entry points. React integration needs its peer runtime. Optional Motion+ content and private package access have separate terms. No remote service needed for self-hosted open core. [Core](https://github.com/motiondivision/motion), [React reduced motion](https://motion.dev/docs/react-use-reduced-motion), [Motion+](https://motion.dev/plus).
- **Verification and public architecture** — Both variants require a new ADR for public animation use. The React variant also conflicts with no hydration. CSS transitions and WAAPI handle current reversal and transform needs. Verify a fast open/close sequence, pointer and focus state and reduced motion in the first-party implementation.

### Lenis

- **Relevance, equivalent and fit** — Synchronizes custom scroll smoothing with animations. Studio uses native scrolling, anchors and a restrained CSS effect set. Scroll smoothing brings little extra value for reading and keyboard use.
- **Claude Code, Codex and Windows 11** — Cross-platform JS tool available to both. Device input and browser behavior vary even on Windows. The repo documents dedicated handling for anchors and reduced motion.
- **Dependencies and security** — Core JS plus CSS and an animation-frame loop. React wrappers are optional. Self-hosting needs no network service. The main risk is interception of wheel and touch behavior and regressions with nested scroll, focus and history. [Upstream](https://github.com/darkroomengineering/lenis#considerations).
- **Verification and public architecture** — No under ADR-0015. Use native scroll, anchor links, `scroll-margin` and optional reduced-motion-aware CSS smooth scrolling. Verify Home/End, Tab, menu focus, hash navigation, history and touch with and without JavaScript.

### Playwright

- **Relevance, equivalent and fit** — Test actual Studio routes deterministically at the five prescribed widths. Current repo has Vitest and lint, and S1 specifies smoke/evidence. The session exposes Playwright MCP and local GStack has browser skills. A checked-in test runner would add repeatable evidence tied to the branch.
- **Claude Code, Codex and Windows 11** — Both can drive a pinned CLI/test runner. There is also an optional upstream MCP. Playwright documents native Windows 11 support. The current session's browser tool was used to read public references, independent of the npm runner.
- **Dependencies and security** — Node, test package, matching browser binaries or an explicitly supported local Chrome channel. Initial package/browser downloads need repository access. Browsers can read any session content and screenshots/traces can capture inputs. Use a fresh profile, local synthetic fixtures and scoped evidence paths. Cloud accounts are optional. [Official prerequisites](https://playwright.dev/docs/intro), [Emulation](https://playwright.dev/docs/emulation), [Licence and source](https://github.com/microsoft/playwright).
- **Verification and public architecture** — Yes as dev tooling only. In a later task, run Chromium on the synthetic homepage, capture 390 and 1440 top and menu-open states twice, and check no horizontal overflow, keyboard focus, JS-off fallbacks and reduced motion. Record runner/browser versions and failures. Native DevTools can reproduce the manual steps. Script-free browser tooling provides no equivalent automated regression assertions.

### Chrome DevTools MCP

- **Relevance, equivalent and fit** — Deeper Chrome traces and console/network inspection from an agent. Existing browser access, GStack and manual DevTools cover S1 evidence. Add the connector only when a repeatable measurement requires it.
- **Claude Code, Codex and Windows 11** — Upstream integrations support both. Node LTS, npm and Chrome or Chrome for Testing provide a native Windows path. Avoid attaching to an everyday profile.
- **Dependencies and security** — The server can inspect and mutate browser state and expose network and console details. Usage statistics, CrUX URL lookup and update checks are distinct. Turn them off in any local synthetic pilot using `--no-usage-statistics`, `--no-performance-crux`, and `CHROME_DEVTOOLS_MCP_NO_UPDATE_CHECKS`. Use a new profile and version-pinned package. [Upstream](https://github.com/ChromeDevTools/chrome-devtools-mcp), [Licence](https://raw.githubusercontent.com/ChromeDevTools/chrome-devtools-mcp/main/LICENSE).
- **Verification and public architecture** — Yes as local evidence tooling. Established alternative is the native Network and Performance panels. If needed, capture a local navigation trace in an isolated profile and check its route and timing against the corresponding DevTools trace and the known asset transfers.

### Lighthouse

- **Relevance, equivalent and fit** — A quick lab navigation audit for LCP, CLS, blocking time and basic accessibility/performance signals. Studio already sets performance thresholds and resource budgets. Keep field data and actual interaction traces separate from lab results.
- **Claude Code, Codex and Windows 11** — Both can consume local reports from the Chrome DevTools panel or a CLI. Chrome runs on Windows. CLI also needs a compatible Node release.
- **Dependencies and security** — Use Lighthouse bundled with Chrome DevTools for the first report. Run on a clean profile and local synthetic data. The report and trace may contain URLs, images or requests. CLI or hosted reports add optional downloads or external disclosure. [Lighthouse upstream](https://github.com/GoogleChrome/lighthouse), [DevTools Lighthouse](https://developer.chrome.com/docs/devtools/lighthouse).
- **Verification and public architecture** — Yes as local QA. Run three mobile navigation audits on the same synthetic page and report median LCP, CLS and TBT with Chrome version and throttling. Use Performance DevTools and manual interaction traces to inspect responsiveness. Lighthouse navigation doesn't measure field INP. No package is needed.

### axe-core

- **Relevance, equivalent and fit** — S1's runtime a11y audit complements existing JSX lint. Use on rendered menus, search and other required states alongside keyboard, contrast and zoom checks. S1's MIT label differs from Deque's MPL-2.0 upstream repository and package metadata. Check licence metadata for the exact pin and flag the discrepancy to the architect.
- **Claude Code, Codex and Windows 11** — Either agent can run a local browser harness. The library runs in the page under test on supported browsers. Node is useful for the runner and package resolution.
- **Dependencies and security** — Dev dependency and local browser test harness only. Inject the pinned local copy into a test session and keep production CSP and delivered assets out of that setup. Capture violations and incomplete results. No auth or hosted service needed for core. [Upstream](https://github.com/dequelabs/axe-core), [Package manifest](https://raw.githubusercontent.com/dequelabs/axe-core/develop/package.json), [API](https://github.com/dequelabs/axe-core/blob/develop/doc/API.md).
- **Verification and public architecture** — Yes as dev QA. Confirm it detects a deliberately unnamed button fixture. On `/` at 390 and 1440 px, record every violation and assess every incomplete item, with manual focus and keyboard results. Native accessibility tree, keyboard checks and contrast tools supplement the engine.

### Three.js

- **Relevance, equivalent and fit** — Could present an original manipulable technical model. Existing 2D diagrams and server-rendered exhibits already explain the current projects. A still or discrete annotated views can meet the first presentation need.
- **Claude Code, Codex and Windows 11** — Both can author standalone modules. A compatible browser/GPU and modern WebGL2 or WebGPU support are needed for the respective renderer. Reconfirm on the actual Windows hardware.
- **Dependencies and security** — Main engine, optional glTF loader, graphics assets and optional decoders. Self-host assets and decoder files for local use. CDN options, streaming textures, unknown models and GPU work add network or resource risks. Review exact worker/WASM needs. [Source and licence](https://github.com/mrdoob/three.js), [Installation](https://threejs.org/manual/en/installation.html).
- **Verification and public architecture** — No current public 3D runtime. A future ADR would need one model pilot with total compressed JS, texture bytes, memory, low-power frame behavior, CSP and a static fallback. Native SVG/CSS suffice for layered 2D. Native WebGL/WebGPU provide low-level 3D drawing and still require an explicit architecture decision.

### React Three Fiber

- **Relevance, equivalent and fit** — A useful authoring model for a substantial interactive Lab scene. The server-rendered exhibits have no client React canvas. Prefer a pre-rendered original figure or discrete viewpoints today.
- **Claude Code, Codex and Windows 11** — Both can work with the packages. R3F 9 pairs with React 19 per upstream. A current browser, working graphics stack and package integration are needed on Windows.
- **Dependencies and security** — React, React DOM, Three.js, a browser canvas and optional asset helpers. Asset URLs can trigger remote requests. Demand rendering can reduce GPU work in idle states. [Upstream](https://github.com/pmndrs/react-three-fiber), [Scaling performance](https://github.com/pmndrs/react-three-fiber/blob/master/docs/advanced/scaling-performance.mdx).
- **Verification and public architecture** — No because the interactive scene needs client React and 3D. If authorized later, verify demand rendering, keyboard controls, a device-failure fallback and lifecycle cleanup. No native browser equivalent for React scene reconciliation. SVG/CSS can represent a simpler diagram.

### Lucide

- **Relevance, equivalent and fit** — Consistent stroke icons may fill a genuine Studio gap. Reuse the project's control and navigation icons first and choose only the needed glyphs.
- **Claude Code, Codex and Windows 11** — Both can read SVG files and generate server markup. SVG rendering is available on Windows browsers. Package use is optional.
- **Dependencies and security** — Individual SVGs need no runtime. Server-only imports are possible if the selected package and bundling preserve static output. Avoid dynamic icon loaders, CDN assets and unmanaged SVG markup. Retain applicable Lucide and Feather notices. [Official licences](https://lucide.dev/license), [Upstream](https://github.com/lucide-icons/lucide).
- **Verification and public architecture** — Yes for static or server-rendered SVG that ships zero enhancement JS, with dependency policy applied to any new package. Inspect the server HTML and Network panel, verify accessible names on icon-only actions, and check line weight at 16/24 px. Native SVG is the direct equivalent.

### Radix

- **Relevance, equivalent and fit** — Useful primitives for a future control-room interaction with a complex focus model. Studio already specifies native disclosure, dialog and search fallback patterns. Payload owns the existing admin UI foundation.
- **Claude Code, Codex and Windows 11** — Both can use the React packages on Windows. Upstream supports server rendering. Focus management, portals and keyboard interactions still require browser-side code.
- **Dependencies and security** — React/React DOM peers and per-primitive dependencies. Self-hosting carries no required service. Adding UI packages and event/focus code expands the surface and needs explicit project scope. [Upstream](https://github.com/radix-ui/primitives), [SSR guide](https://www.radix-ui.com/primitives/docs/guides/server-side-rendering).
- **Verification and public architecture** — No for the interactive public primitives under no hydration. Use `<details>`, `<dialog>`, supported popover behavior, real links and approved enhancement. Validate Escape, focus return, JS-off entry points and keyboard ordering. Any later admin trial should run those checks in the realistic workflow.

### Storybook

- **Relevance, equivalent and fit** — Useful when Studio has enough states to justify a separate component workshop. Existing browser evidence and route-backed fixtures exercise actual server HTML and CSP. Start there while S1 supplies the first slice.
- **Claude Code, Codex and Windows 11** — Both can use a pinned local integration. Node and the app's chosen framework adapter and builder must be compatible on Windows. Review story support for any server-component pattern used.
- **Dependencies and security** — Dev packages, server/build tooling and optional add-ons or cloud services. Upstream has a telemetry mechanism. Disable it for a later local pilot per docs. Keep fixtures synthetic and local, with no Chromatic upload. [Upstream](https://github.com/storybookjs/storybook), [Telemetry](https://storybook.js.org/docs/configure/telemetry).
- **Verification and public architecture** — Yes as isolated dev tooling. Do not ship the workshop or its runtime on PrinceHQ public pages. If needed later, show one component in long-label, keyboard-focus and empty states, and verify the real route separately. Static local fixture HTML and DevTools cover the basic need.

## Videos

All six public YouTube watch pages yielded the title, expanded description and transcript panel. The review used selected transcript sections, chapter markers where provided, and sampled playback frames. Spoken-word transcription can contain recognition errors. The checks below link to representative excerpts. Windows 11 and both agent workflows can use the public notes and ordinary browser playback, with availability of auto-captions or programmatic browser access depending on the session. Viewing requires internet and sends ordinary YouTube browser requests. None of the videos requires scripts, account signup or agent permissions for the reviewed material. Dependency and licence claims made in a video are checked against the corresponding upstream sources in this matrix.

### NAumQObJEwM — Turn Claude into a Design Genius... Just Watch

- **Observed** — Jack Roberts's description and transcript cover an Apple-inspired mockup, a comparison of Glaido with Linear, separate critic roles applied to an HTML email, and a local asset index and reusable style recipes. The comparison prompt visible around 6:00 shows the Refero Styles Linear URL. The transcript at about 6:30–7:40 calls out tracking, line height, spacing, hierarchy, borders and elevation. [Comparison frame](https://www.youtube.com/watch?v=NAumQObJEwM&t=359s), [Critics](https://www.youtube.com/watch?v=NAumQObJEwM&t=601s), [Style recipes](https://www.youtube.com/watch?v=NAumQObJEwM&t=970s), [Exact Refero page](https://styles.refero.design/style/90ce5883-bb24-4466-93f7-801cd617b0d1).
- **Relevance, equivalent and fit** — Compare a Strata feature region to one reference at a matched width, record two visible differences, and choose original tokens already in `DESIGN.md`. Separate the implementer and reviewer scorecards. The local reference library and approved media records cover the searchable catalogue need without indexing the owner's laptop or connecting a mail service.
- **Compatibility, dependencies and security** — Both agents can use the notes and screenshots on Windows. The actual demo's gallery, mail automation, filesystem indexing, API router and image models would introduce separate vendor, credential and media scopes. No workflow from the video was installed or run.
- **Verification** — Reopen the comparison at 5:59 and use its narrow test on a synthetic Studio section. Record the same three properties before and after one original change and attach the two viewport captures to the task's review packet.

### N-vO8lhdxS4 — Seriously, Watch This Before You Design Anything With Claude Again

- **Observed** — Chase AI describes ten repository groups, combining the first three skills and showing the Jury, teardown, components, brand references, code-rendered animation and Blender. At around 1:48 the same-brief Taste Skill comparison shows the hero switch from a left-aligned orange-accented layout to a centered blue-accented layout with an embedded product screen. This is an illustrative comparison. The creator identifies three of his own projects. [Skill comparison](https://www.youtube.com/watch?v=N-vO8lhdxS4&t=107s), [Jury](https://www.youtube.com/watch?v=N-vO8lhdxS4&t=215s), [3D section](https://www.youtube.com/watch?v=N-vO8lhdxS4&t=496s).
- **Relevance, equivalent and fit** — Choose one skill for a particular critique need, keep browser evidence under the existing loop, and separate offline media authoring from public delivery. The repo-specific findings above supersede tool recommendations based on the creator's demonstrations.
- **Compatibility, dependencies and security** — Notes are usable in Claude Code and Codex on Windows. The repo implementations have different Node, browser, Blender and provider dependencies. Sponsorship and templates convey no additional permissions or reproducible proof.
- **Verification** — Compare the demo with the current upstream Jury limitations and confirm that S1-V records motion observations separately from still-image ratings.

### 7Y656bMpANs — 7 GitHub Repos That Make Claude INSANE at Motion Graphics & Animations

- **Observed** — RandomAI presents Lemo Opuscar, Manim, PixelFX, Librosa, Video ShotCraft, Blender MCP and React Three Rapier. At about 8:55 the ShotCraft interface groups selectable shot cards by transition, camera, type and other functions. The transcript describes beat timing and a recipe-driven render. The claim of testing more than 100 repos is the creator's account. [ShotCraft excerpt](https://www.youtube.com/watch?v=7Y656bMpANs&t=535s), [Independent notes with chapter markers](https://visions.joaoqueiros.com/blog/seven-github-repos-claude-motion-graphics-manim-shotcraft/).
- **Relevance, equivalent and fit** — Identify what a clip should teach, choose one rendering path and test a few seconds before committing to production. Studio already has static diagrams and captions. Manim is the strongest focused candidate for an offline research explanation. Live physics belongs to an explicitly scoped Lab project.
- **Compatibility, dependencies and security** — Both agents can use the notes on Windows. Render stacks and optional external model calls vary. Verify exact third-party inputs, licences and laptop fit from upstream before granting tool access.
- **Verification** — Translate one shot card into an original silent storyboard beat with a starting and ending viewer state. Compare it with the existing static figure. Record the accessible fallback before any local render pilot.

### aTEvOXfXFZQ — Turn Claude Into a Design GENIUS in 3 Simple Steps (Claude Code)

- **Observed** — This exact ID is the Russian-language upload from ИИ МАСТОДОНТ with an English-localized title and description. The transcript covers reference collection, Impeccable/Taste Skill and Higgsfield, then a brief containing aesthetic, reference, intent and boundaries. The player at 9:44 shows Impeccable's catalogue of generic UI patterns. The description also covers multiple compositions and a live styling panel. [Exact upload and Impeccable frame](https://www.youtube.com/watch?v=aTEvOXfXFZQ&t=582s), [Brief structure](https://www.youtube.com/watch?v=aTEvOXfXFZQ&t=969s).
- **Relevance, equivalent and fit** — Keep two reference options and one written visitor action in the brief, then compare two original concepts at one viewport before polishing. Existing design tokens and typed admin controls are the correct place for visual changes.
- **Compatibility, dependencies and security** — Both agents can apply the method on Windows from the captions and notes. Image generation, local preview servers, and any dynamic tweaks panel introduce separate prerequisites and project scope.
- **Verification** — Give a reviewer two small desktop compositions for the same brief with identifying reference branding omitted. Check which composition best communicates the action and why, using the originality and composition criteria.

### -FWcve-uzJI — Prevent AI Slop with Inspiration, Skills, Iteration

- **Observed** — Vadym's description and short transcript identify three steps and four brief fields. A playback frame near the start shows an example dominated by a solar-house hero image with the action and heading grouped alongside it. It is a lead for content-to-imagery hierarchy. [Playback and description](https://www.youtube.com/watch?v=-FWcve-uzJI), [Four brief fields](https://www.youtube.com/watch?v=-FWcve-uzJI&t=50s).
- **Relevance, equivalent and fit** — Name the desired aesthetic, an observable precedent, the visitor's action, and governing limits in the brief. Reuse the installed optional critique skill and the existing bounded review loop.
- **Compatibility, dependencies and security** — Both agents can apply the brief on Windows. Public screenshots and saved notes suffice. Third-party screenshots, socials and installation commands do not need to enter the project.
- **Verification** — Ask a reviewer to locate all four fields in one real task brief and tie one design correction to the visitor's task.

### VwGrXe2ricE — Claude Design Now Builds Beautiful $10,000 Websites (NO AI Slop)

- **Observed** — Jack Roberts uses a Duolingo reference for a hypothetical education site, then discusses generated assets, font choices, an independent design loop and a separate copy pass. At about 5:52 the draft has a placeholder illustration next to a compact product promise and two actions, showing that layout can be reviewed before assets are supplied. A paid-provider demonstration is separate from the reusable process. No basis was established for treating the title's price as a valuation. [First draft frame](https://www.youtube.com/watch?v=VwGrXe2ricE&t=350s), [Design loop](https://www.youtube.com/watch?v=VwGrXe2ricE&t=474s), [Public transcript mirror](https://www.usetranscribe.io/yt/VwGrXe2ricE/claude-website-design).
- **Relevance, equivalent and fit** — Check component hierarchy with synthetic text and a deliberate empty image state, then apply approved imagery and finally review factual copy. Studio's empty-state and honesty rules already cover both.
- **Compatibility, dependencies and security** — Both agents can use the transcript and original design notes on Windows. The demonstrated Higgsfield generation, API-assisted copy and downloaded skill introduce separate network and permissions. Keep the approved text and artwork in the project workflow.
- **Verification** — Compare the same Studio section with an eligible image and with no image. Confirm hierarchy and action remain clear in both, and trace the final copy to an approved source.

## Services mentioned in the demonstrations

These decisions address the named services from the directive at the level needed to rule in or out a zero-cost design workflow. Their hosted service terms and model or asset licences remain product-specific. Service signup, API credentials, execution and paid entitlements were Unverified.

| Service | Relevance and equivalent | Availability, cost and permissions | Decision and verification |
| --- | --- | --- | --- |
| Claude and Claude Code | Existing implementation agent and optional local design skill host | Owner's existing plan and permissions. Web Free and agent/plan entitlements are distinct. Anthropic hosted terms govern the service | Retain existing access. In a later task check discovery of the approved project skill and compare it with AGENTS.md. [Plan details](https://claude.com/pricing) |
| ChatGPT/Codex and OpenAI API | Existing reviewer. Separate API could make assets or edit copy, jobs already covered by existing approved workflows | Owner's existing Codex seat applies to current work. Separate hosted API uses its own project, key and pricing, and receives submitted material | Retain existing Codex. No API integration. Verify in the existing reviewer session with a synthetic screenshot. [Pricing](https://platform.openai.com/docs/pricing) |
| Zapier | Automates the demo's mail delivery. Existing review and evidence require no mail automation | Hosted free plan has limits and requires a Zapier account. Different integrations require their own OAuth permissions and may be paid. Provider terms apply | No. Validate approved HTML copy and layout locally from previews without sending mail. [Plan limits](https://zapier.com/pricing) |
| OpenRouter | Hosted routing for alternative models. Current design work fits existing agents | Free plan includes selected free models and limits. Other model usage is billed. API calls require network/key and may send input to underlying providers. Hosted terms and model terms apply | No. Run a synthetic comparison in the existing agent before considering additional routing. [Pricing](https://openrouter.ai/pricing) |
| Higgsfield | Optional original visual production. Existing approved assets and static diagrams suffice | Hosted credit and plan pricing. Cached skills do not establish a recurring free allowance for the demo's generation model. MCP/CLI require service access and transfer prompts or media | No for D0/S1. An approved future pilot would establish exact plan, input rights, output terms and the resulting image budget. [Pricing](https://higgsfield.ai/pricing) |
| Google Antigravity | Another coding agent. Claude Code and Codex already cover the project roles | Download and hosted free quota are distinct from paid plans. Verify current account and permission requirements before any future use. Provider terms apply | No. The existing fresh-context review exercises the required capability. [Pricing](https://antigravity.google/pricing/) |
| Hermes Agent | Optional persistent agent and media workflow. Repo-owned notes and scoped evidence already provide persistence | Public agent repository. Model, hosting, optional connectors and any asset tools carry separate terms/costs. Persistent processes and tool access would expand scope | No. Confirm the approved reference index and project instructions are reproducible without adding an agent. [Upstream](https://github.com/NousResearch/hermes-agent) |
| Linear | Useful design reference. The issue tracker would duplicate project task files and GitHub | Public website is readable. Hosted free tracker has account and issue/team limits. API/MCP would need authorized project access. Provider terms apply | Use the website as a reference. No tracker migration. Validate a public reference observation with desktop/mobile evidence. [Pricing](https://linear.app/pricing) |
| Refero Styles | Gallery visible in the first video. Awesome DESIGN.md and actual public sites provide free alternatives | Public Linear example and gallery were readable without signing in. Full export or paid entitlement was Unverified. Underlying brand assets retain their rights | Use public examples only. Verify one observation against the original Linear site. [Gallery](https://styles.refero.design/), [Exact Linear entry](https://styles.refero.design/style/90ce5883-bb24-4466-93f7-801cd617b0d1) |
