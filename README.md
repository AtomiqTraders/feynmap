# FeynMap — Multi-Engine STEM Study OS

> **Stop handing out right answers. Debug the mental model—and prove understanding by teaching it back.**
> Live App: https://feynmap.vercel.app · Built by **Sanskar Tiwari (Grimm)**

FeynMap is a mobile-first PWA study OS built around the **Feynman Technique** and **prerequisite knowledge graphs**: map the structure, explore visually or build it, then teach **Milo** until it clicks.

## Core Workflows
- **`/` Home:** Animated pendulum + live code boot sequence, 6-pillar launcher, and smart resume cards.
- **`/check` Check (Text + Photo):** Paste work or snap a notebook photo (**Photo-to-Map**), calibrated to your exact class or standard.
- **`/map` Prerequisite Graph:** Interactive React Flow DAG isolating one root gap, plus a slide-out **Study Journal** with JSON export.
- **`/learn` & `/learn/roadmap`:** Progressive **Self-Learner (Basic → Master)** or **Class / Standard** roadmaps with inline steps, YouTube tutorials, and Milo tests.
- **`/build` & `/build/blueprint`:** Guided **Setup → Core → Polish → Ship** project blueprints with architecture, starter snippets, pitfalls, and anti-copy-paste Milo checks.
- **`/labs` 23 Free STEM Labs:** 20 verified **PhET HTML5** simulations + custom Break-It sandboxes at zero AI token cost.
- **`/teach` Voice Milo:** Type or speak aloud with live diffing, hint nudges, and spoken neural replies.
- **`/space` My Space:** Personal dashboard tracking **Milo Level (Lv 1–5)**, XP, active builds/roadmaps, and mastery trends.
- **`/eval` Eval Lab:** 15-case cross-domain benchmark auditing root-cause isolation, PhET routing, failover, and latency.

## Multi-Engine Architecture
- **4-Provider Text & Vision Cascade (`src/lib/aiRouter.ts`):** Automatic failover across **Gemini**, **Groq**, **NVIDIA NIM**, and **OpenRouter**, plus client-compressed Vision JSON extraction (`/api/vision-extract`).
- **Resilient Voice Pipeline (`/api/stt`, `/api/tts`):** Concept-hinted **Groq Whisper → Gemini Audio → Browser Web Speech** for STT and **Edge TTS** neural playback via Web Audio API.
- **Cross-Tab Persistence & Motion UX:** Global store (`src/lib/workspaceStore.ts`) keeps drafts, photos, Milo threads, and background AI jobs alive across tabs with sloshing fluid dock indicators and slow-network route loaders.

## Local Setup
Install and run locally with `npm install && npm run dev`, adding `GEMINI_API_KEY`, `GROQ_API_KEY`, `NVIDIA_API_KEY`, and `OPENROUTER_API_KEY` to `.env.local`.

## Builder
Built by **Sanskar Tiwari (Grimm)** · https://github.com/AtomiqTraders · https://x.com/sanskarbuilds
