# D0 installed inventory

Snapshot from the D0 worktree, 17 December 2026. Installed means a matching skill directory, cached plugin manifest, or direct project dependency was seen. Cached plugins may include multiple versions and do not establish activation. Partly installed means one agent only, a related skill with uncertain upstream identity, or an adjacent capability without the named local package or connector. Not installed means no match in the requested surfaces. This directory and manifest inventory cannot establish host-wide absence or tool health. No local skill content was read to assign inventory status. The karpathy-guidelines skill was read separately under AGENTS.md for the engineering workflow.

## Skill and plugin directories

Only immediate directory names are listed. Dot folders, cache stores and other positive matches are retained as directory names. A bare skill directory supplies no version.

| Directory | Immediate directory names |
| --- | --- |
| `~/.claude/skills` | `.trash`, `graphify`, `gsap-core`, `gsap-frameworks`, `gsap-performance`, `gsap-plugins`, `gsap-react`, `gsap-scrolltrigger`, `gsap-timeline`, `gsap-utils`, `gstack`, `gstack-autoplan`, `gstack-careful`, `gstack-freeze`, `gstack-office-hours`, `gstack-plan-ceo-review`, `gstack-plan-eng-review`, `gstack-qa`, `gstack-review`, `gstack-ship`, `gstack-unfreeze`, `gstack-upgrade`, `higgsfield-brandkit`, `higgsfield-generate`, `higgsfield-marketplace-cards`, `higgsfield-product-photoshoot`, `higgsfield-soul-id`, `higgsfield-video-explainer`, `higgsfield-websites`, `higgsfield-youtube-thumbnail`, `image-to-code`, `impeccable`, `learned`, `shadcn-component-discovery`, `shadcn-component-review`, `synced`, `tailwind-v4-shadcn`, `web-design-guidelines`, `_gstack-command` |
| `~/.claude/plugins` | `.trash`, `cache`, `data`, `marketplaces`, `store`, `synced` |
| `~/.codex/skills` | `.system`, `gstack`, `gstack-autoplan`, `gstack-browse`, `gstack-build-check`, `gstack-careful`, `gstack-freeze`, `gstack-office-hours`, `gstack-plan-ceo-review`, `gstack-plan-design-review`, `gstack-plan-eng-review`, `gstack-qa`, `gstack-qa-only`, `gstack-review`, `gstack-ship`, `gstack-test-audit`, `gstack-unfreeze`, `gstack-upgrade`, `hatch-pet`, `karpathy-guidelines` |
| `~/.agents/skills` | `context7-mcp`, `emil-design-eng`, `find-skills`, `gpt-taste`, `higgsfield-brandkit`, `higgsfield-generate`, `higgsfield-marketplace-cards`, `higgsfield-product-photoshoot`, `higgsfield-soul-id`, `higgsfield-video-explainer`, `higgsfield-websites`, `higgsfield-youtube-thumbnail` |
| `~/.codex/plugins` (matching manifest cache) | `.plugin-appserver`, `.remote-plugin-install-staging`, `cache` |

### Cached plugin manifests

The cache slot is a directory name. The two right columns are only manifest `name` and `version`. An em dash means the field was absent or none of the conventional manifest files was present in that slot. Identical fields reported by multiple manifests in the same slot appear once.

| Agent | Cache slot | Manifest name | Manifest version |
| --- | --- | --- | --- |
| Claude Code | `claude-plugins-official/frontend-design/1.1.1` | frontend-design | 1.1.1 |
| Claude Code | `claude-plugins-official/rust-analyzer-lsp/1.0.0` | — | — |
| Claude Code | `claude-plugins-official/skill-creator/03ee161f621d` | skill-creator | — |
| Claude Code | `claude-plugins-official/skill-creator/13c93bde72a6` | skill-creator | — |
| Claude Code | `claude-plugins-official/skill-creator/4e594c24ccc4` | skill-creator | — |
| Claude Code | `claude-plugins-official/skill-creator/60e6c443233d` | skill-creator | — |
| Claude Code | `claude-plugins-official/skill-creator/9555ab2ea7f8` | skill-creator | — |
| Claude Code | `claude-plugins-official/skill-creator/aaa21dd8e098` | skill-creator | — |
| Claude Code | `claude-plugins-official/skill-creator/c976f697a0dd` | skill-creator | — |
| Claude Code | `claude-plugins-official/skill-creator/f8c3f7d73a85` | skill-creator | — |
| Claude Code | `claude-plugins-official/superpowers/7.0.2` | superpowers | 7.0.2 |
| Claude Code | `context-mode/context-mode/1.0.169` | context-mode | 1.0.169 |
| Claude Code | `cursor-plugins/pstack/0.15.51` | pstack | 0.15.51 |
| Claude Code | `ecc/ecc/2.2.3` | ecc | 2.2.3 |
| Claude Code | `karpathy-skills/andrej-karpathy-skills/1.0.0` | andrej-karpathy-skills | 1.0.0 |
| Claude Code | `mattpocock/mattpocock-skills/1.3.2` | mattpocock-skills | 1.3.2 |
| Claude Code | `nateherk/nateherk-design/0.3.1` | nateherk-design | 0.3.1 |
| Claude Code | `openai-codex/codex/1.0.6` | codex | 1.0.6 |
| Claude Code | `rea/rea/unknown` | — | — |
| Claude Code | `taste-skill/taste-skill/2.1.5` | taste-skill | 2.1.5 |
| Claude Code | `ui-ux-pro-max-skill/ui-ux-pro-max/2.13.0` | ui-ux-pro-max | 2.13.0 |
| Codex | `mattpocock/mattpocock-skills/1.3.2` | mattpocock-skills | 1.3.2 |
| Codex | `openai-bundled/browser/26.1212.32238` | browser | 26.1212.32238 |
| Codex | `openai-bundled/chrome/26.1212.32238` | chrome | 26.1212.32238 |
| Codex | `openai-bundled/chrome/latest` | chrome | 26.1212.32238 |
| Codex | `openai-bundled/codex-app-tools/26.1212.32238` | codex-app-tools | 26.1212.32238 |
| Codex | `openai-bundled/computer-use/26.1212.32238` | computer-use | 26.1212.32238 |
| Codex | `openai-bundled/unified-computer-use/26.1212.32238` | unified-computer-use | 26.1212.32238 |
| Codex | `openai-bundled/visualize/1.0.132` | visualize | 1.0.132 |
| Codex | `openai-curated/google-calendar/11c74d6b` | google-calendar | 1.2.3 |
| Codex | `openai-curated/slack/11c74d6b` | slack | 0.1.2 |
| Codex | `openai-curated-remote/ads-manager/0.1.52` | ads-manager | 0.1.52 |
| Codex | `openai-curated-remote/ai-graphic-design/0.1.3` | ai-graphic-design | 0.1.3 |
| Codex | `openai-curated-remote/app-695325bae7348191b58ae9349a963d22/3.0.1` | app-695325bae7348191b58ae9349a963d22 | 3.0.1 |
| Codex | `openai-curated-remote/app-69764b4dee2081919eec8a58395a9c30/2.0.0` | app-69764b4dee2081919eec8a58395a9c30 | 2.0.0 |
| Codex | `openai-curated-remote/app-69949aa62bf48191be5e57a01202beca/1.0.0` | app-69949aa62bf48191be5e57a01202beca | 1.0.0 |
| Codex | `openai-curated-remote/app-69aa0adb8df081918832f2a84cb57adf/1.0.0` | app-69aa0adb8df081918832f2a84cb57adf | 1.0.0 |
| Codex | `openai-curated-remote/app-69cacd9394a88191ba6564e1bb0430fa/3.0.0` | app-69cacd9394a88191ba6564e1bb0430fa | 3.0.0 |
| Codex | `openai-curated-remote/app-69cdf9990c90819185974d8727ef9d73/2.0.0` | app-69cdf9990c90819185974d8727ef9d73 | 2.0.0 |
| Codex | `openai-curated-remote/app-69d73fc8aa5c8191bec1583760b130c7/2.0.0` | app-69d73fc8aa5c8191bec1583760b130c7 | 2.0.0 |
| Codex | `openai-curated-remote/app-69ef18c674308191a2f952431f91ea61/1.0.0` | app-69ef18c674308191a2f952431f91ea61 | 1.0.0 |
| Codex | `openai-curated-remote/app-6a057d268ebc81919918d37eec718425/2.0.3` | app-6a057d268ebc81919918d37eec718425 | 2.0.3 |
| Codex | `openai-curated-remote/app-6a0d835ff1dc8191972eeabd14967446/2.0.0` | app-6a0d835ff1dc8191972eeabd14967446 | 2.0.0 |
| Codex | `openai-curated-remote/app-6a2f6c66e6348191abac0a9c9716cb89/3.2.3` | app-6a2f6c66e6348191abac0a9c9716cb89 | 3.2.2 |
| Codex | `openai-curated-remote/app-6a2f6c66e6348191abac0a9c9716cb89/3.2.3` | app-6a2f6c66e6348191abac0a9c9716cb89 | 3.2.3 |
| Codex | `openai-curated-remote/app-6a3293e129088191abf0875820e839da/2.2.5` | app-6a3293e129088191abf0875820e839da | 2.2.5 |
| Codex | `openai-curated-remote/app-6a42dbbe74c081918a592a0aad65ca26/1.7.1` | app-6a42dbbe74c081918a592a0aad65ca26 | 1.7.1 |
| Codex | `openai-curated-remote/app-6a60df60877081919ad4a8109d27535d/2.1.0` | app-6a60df60877081919ad4a8109d27535d | 2.1.0 |
| Codex | `openai-curated-remote/app-6a83b9972a208191af33dfc98d091c78/1.0.9` | app-6a83b9972a208191af33dfc98d091c78 | 1.0.9 |
| Codex | `openai-curated-remote/app-6a883213fb288191aa91f89a5db31f60/2.0.0` | app-6a883213fb288191aa91f89a5db31f60 | 2.0.0 |
| Codex | `openai-curated-remote/app-6a917708c64481918f7ddea0cef4b8e6/1.0.0` | app-6a917708c64481918f7ddea0cef4b8e6 | 1.0.0 |
| Codex | `openai-curated-remote/arrowgram/0.1.0+codex.20260806033509` | arrowgram | 0.1.0+codex.20260806033509 |
| Codex | `openai-curated-remote/artdesigner/1.0.1` | artdesigner | 1.0.1 |
| Codex | `openai-curated-remote/astria/1.5.21` | astria | 1.5.21 |
| Codex | `openai-curated-remote/canva/17.0.5` | canva | 17.0.5 |
| Codex | `openai-curated-remote/codex-browser-recorder/0.4.1` | codex-browser-recorder | 0.4.1 |
| Codex | `openai-curated-remote/codex-engineering-guardrails/1.1.1` | codex-engineering-guardrails | 1.1.1 |
| Codex | `openai-curated-remote/codex-security/0.1.34` | codex-security | 0.1.34 |
| Codex | `openai-curated-remote/codex-tasks/0.1.1` | codex-tasks | 0.1.1 |
| Codex | `openai-curated-remote/data-analytics/1.2.3-hosted.2` | data-analytics | 1.2.3-hosted.2 |
| Codex | `openai-curated-remote/engineering-skills-for-go/0.4.0` | engineering-skills-for-go | 0.4.0 |
| Codex | `openai-curated-remote/figma/27.0.0` | figma | 27.0.0 |
| Codex | `openai-curated-remote/frontend-design-premium/2.0.5` | frontend-design-premium | 2.0.5 |
| Codex | `openai-curated-remote/gmail/0.1.10` | gmail | 0.1.10 |
| Codex | `openai-curated-remote/google-calendar/1.2.7` | google-calendar | 1.2.7 |
| Codex | `openai-curated-remote/google-contacts/1.0.0` | google-contacts | 1.0.0 |
| Codex | `openai-curated-remote/google-drive/0.1.32` | google-drive | 0.1.32 |
| Codex | `openai-curated-remote/image-generator/1.0.0` | image-generator | 1.0.0 |
| Codex | `openai-curated-remote/impeccable/4.13.8` | impeccable | 4.13.8 |
| Codex | `openai-curated-remote/insforge/1.2.0` | insforge | 1.2.0 |
| Codex | `openai-curated-remote/linkedin-animated-infographics/3.7.0` | linkedin-animated-infographics | 3.7.0 |
| Codex | `openai-curated-remote/notion/3.0.9` | notion | 3.0.9 |
| Codex | `openai-curated-remote/open-design/0.2.1` | open-design | 0.2.1 |
| Codex | `openai-curated-remote/openai-templates/0.1.1` | openai-templates | 0.1.1 |
| Codex | `openai-curated-remote/pages/0.1.50` | pages | 0.1.50 |
| Codex | `openai-curated-remote/plugin-creator/0.1.28` | plugin-creator | 0.1.28 |
| Codex | `openai-curated-remote/plugin-management/0.1.2-proactive.1` | plugin-management | 0.1.2-proactive.1 |
| Codex | `openai-curated-remote/power-bi/0.1.4` | power-bi | 0.1.4 |
| Codex | `openai-curated-remote/product-design/0.1.57` | product-design | 0.1.57 |
| Codex | `openai-curated-remote/remotion/4.0.544` | remotion | 4.0.544 |
| Codex | `openai-curated-remote/sites/1.2.8` | sites | 1.2.8 |
| Codex | `openai-curated-remote/skillquiver/2.1.0` | skillquiver | 2.1.0 |
| Codex | `openai-curated-remote/superdesign/0.6.0` | superdesign | 0.6.0 |
| Codex | `openai-curated-remote/vercel/0.54.1` | vercel | 0.54.1 |
| Codex | `openai-curated-remote/video-tool/0.3.6` | video-tool | 0.3.6 |
| Codex | `openai-curated-remote/visual-truth/1.3.0` | visual-truth | 1.3.0 |
| Codex | `openai-curated-remote/visualize/1.1.0` | visualize | 1.1.0 |
| Codex | `openai-curated-remote/work-pets/0.1.10` | work-pets | 0.1.10 |
| Codex | `openai-primary-runtime/documents/26.1216.11921` | documents | 26.1216.11921 |
| Codex | `openai-primary-runtime/pdf/26.1216.11921` | pdf | 26.1216.11921 |
| Codex | `openai-primary-runtime/presentations/26.1216.11921` | presentations | 26.1216.11921 |
| Codex | `openai-primary-runtime/spreadsheets/26.1216.11921` | spreadsheets | 26.1216.11921 |
| Codex | `openai-primary-runtime/template-creator/26.1216.11921` | template-creator | 26.1216.11921 |
| Codex | `pstack-reviewed/pstack/0.15.51` | pstack | 0.15.51 |

## PrinceHQ direct dependencies

The D0 checkout declares the following relevant development packages in [apps/web/package.json](../../../apps/web/package.json). These are manifest declarations, with install state Unverified.

| Development dependency | Version | Scope |
| --- | --- | --- |
| `vitest` | 5.1.2 | Unit and integration test runner |
| `vite` | 8.4.2 | Vitest tooling |
| `eslint-plugin-jsx-a11y` | 6.10.2 | JSX accessibility lint |
| `eslint` | 9.39.5 | Static checks |
| `eslint-config-next` | 16.5.1 | Framework lint rules |
| `typescript` | 6.0.3 | Static type verification |
| `pg` | 8.20.0 | Integration DB support |
| `@types/pg` | 8.20.0 | Integration DB types |

No requested browser automation, runtime accessibility or performance package is a direct dev dependency here. `sharp@0.35.6` is an application dependency relevant to image processing. `screenshots` exists as an app script. [S1](../../tasks/S1-studio-foundation.md) authorizes axe-core under its own task scope. This is the D0 snapshot, while S1 proceeds in a separate worktree.

## Status of each requested resource

| Resource | Installation status | Evidence or boundary |
| --- | --- | --- |
| Impeccable | Installed | Claude `impeccable` and Codex cache 4.13.8 with a session skill |
| Taste Skill (Leonxlnx) | Partly installed | Claude cache 2.1.5. Shared `gpt-taste` name alone cannot establish Codex parity |
| Hallmark | Not installed | No named match |
| Awwwards skill | Not installed | No named match |
| Jury skill | Not installed | No named match. Repo owns an independent design rubric |
| Site Clone | Not installed | No named match. `image-to-code` is separate |
| Animate (cth9191) | Not installed | No named match. Remotion plugin is separate |
| Blender to Web | Not installed | No named match |
| React Bits | Not installed | No named match or direct dependency |
| Awesome DESIGN.md | Not installed | Public repository reference. Local `DESIGN.md` is original project guidance |
| Oil Motion | Not installed | No named match |
| AnyMachine | Not installed | No named match |
| Blueprint | Not installed | No named match verified for this upstream repository |
| Lemo Opuscar | Not installed | No named match |
| Manim | Not installed | No match in scoped surfaces. Python site packages were outside the inventory |
| PixelFX | Not installed | No named match |
| Librosa | Not installed | No match in scoped surfaces. Python site packages were outside the inventory |
| Video ShotCraft | Not installed | Remotion plugin 4.0.544 is present, ShotCraft is separate |
| Blender MCP | Not installed | No named match. Blender and host-wide MCP configuration were outside inventory |
| React Three Rapier | Not installed | No named match or direct dependency |
| Anthropic frontend-design skill | Partly installed | Official Claude plugin cache 1.1.1. Codex's `frontend-design-premium` is separate |
| Anthropic frontend-design article | Not installed | Public reading reference |
| Emil Kowalski skills | Partly installed | `emil-design-eng` available in Codex and shared skill folder. Full upstream pack and Claude plugin unverified |
| Emil Kowalski site | Not installed | Public reading reference |
| Design Loop (Devon Weaver) | Not installed | No named match. PrinceHQ has its own design loop |
| Design Loop (Victor Benazzi) | Not installed | No named match. PrinceHQ has its own design loop |
| UI/UX Pro Max | Partly installed | Claude plugin cache 2.13.0. Codex copy not observed |
| GSAP | Partly installed | Eight Claude guidance directories. No direct web runtime package |
| Motion | Not installed | No named match or direct dependency |
| Lenis | Not installed | No named match or direct dependency |
| Playwright | Partly installed | Codex session exposed and successfully used the browser MCP. No direct PrinceHQ runner dependency |
| Chrome DevTools MCP | Partly installed | Bundled Chrome/browser plugin manifests and working browser access are adjacent. Exact upstream server activation Unverified |
| Lighthouse | Partly installed | Chrome tooling is present. Bundled panel availability and standalone package are Unverified |
| axe-core | Not installed | No direct D0 dependency. Installation permitted by S1 task |
| Three.js | Not installed | No direct dependency |
| React Three Fiber | Not installed | No direct dependency |
| Lucide | Not installed | No direct dependency. No inference about transitive dependencies |
| Radix | Not installed | No direct dependency. No inference about transitive dependencies |
| Storybook | Not installed | No direct dependency |
| NAumQObJEwM | Not installed | Public video reference |
| N-vO8lhdxS4 | Not installed | Public video reference |
| 7Y656bMpANs | Not installed | Public video reference |
| aTEvOXfXFZQ | Not installed | Public video reference |
| -FWcve-uzJI | Not installed | Public video reference |
| VwGrXe2ricE | Not installed | Public video reference |

The reference websites and Human Interface Guidelines in the [reference library](reference-library.md) are **Not installed** as resources. They are read in a browser. Supplementary services mentioned in the directive have separate procurement and authentication scopes. Local Higgsfield skill directories establish **Partly installed** for the interface only, with no inference about free generation. Access to the existing Claude and Codex environments follows the owner directive and current session. No host-wide status was established for the other services.
