# YueSub - Cantonese Subtitle Generator

YueSub is a Next.js 15 web application for language learners who want synchronized Cantonese subtitles from their own videos.

The app supports a batch workflow:
1. Upload a local video file.
2. Configure API keys (Deepgram required, Google Translation optional).
3. Extract audio client-side with FFmpeg WASM.
4. Transcribe Cantonese speech (Traditional Chinese output).
5. Convert Chinese text into Jyutping.
6. Optionally translate each segment to English.
7. Generate a WebVTT subtitle file and preview it in a Plyr video player.

## Tech Stack

- Next.js 15 App Router + TypeScript
- Tailwind CSS + shadcn-style UI components
- @ffmpeg/ffmpeg for browser-side audio extraction
- Deepgram API for zh-HK transcription
- to-jyutping for Jyutping conversion
- Google Cloud Translation API for optional English translation
- Plyr for video playback with native subtitle support

## Project Structure

```text
.
├── src
│   ├── app
│   │   ├── api
│   │   │   └── generate-subtitles
│   │   │       └── route.ts
│   │   ├── globals.css
│   │   ├── layout.tsx
│   │   └── page.tsx
│   ├── api
│   │   └── stream-client.ts
│   ├── components
│   │   ├── key-setup.tsx
│   │   ├── playback-speed-control.tsx
│   │   ├── processing-status.tsx
│   │   ├── subtitle-mode-toggle.tsx
│   │   ├── video-player.tsx
│   │   ├── video-uploader.tsx
│   │   └── ui
│   │       ├── badge.tsx
│   │       ├── button.tsx
│   │       ├── card.tsx
│   │       ├── input.tsx
│   │       ├── label.tsx
│   │       ├── progress.tsx
│   │       ├── select.tsx
│   │       └── textarea.tsx
│   ├── hooks
│   │   ├── use-media-extractor.ts
│   │   ├── use-plyr-player.ts
│   │   ├── use-session-keys.ts
│   │   ├── use-subtitle-generation.ts
│   │   └── use-subtitle-mode.ts
│   ├── lib
│   │   ├── ffmpeg
│   │   │   ├── extractor.ts
│   │   │   └── server-fallback.ts
│   │   ├── jyutping
│   │   │   └── converter.ts
│   │   ├── providers
│   │   │   ├── asr
│   │   │   │   ├── deepgram.ts
│   │   │   │   ├── factory.ts
│   │   │   │   └── types.ts
│   │   │   └── translation
│   │   │       ├── factory.ts
│   │   │       ├── google.ts
│   │   │       ├── noop.ts
│   │   │       └── types.ts
│   │   ├── storage
│   │   │   └── key-manager.ts
│   │   └── webvtt
│   │       ├── builder.ts
│   │       └── formatter.ts
│   ├── services
│   │   └── subtitle-pipeline.ts
│   ├── types
│   │   ├── api.ts
│   │   └── index.ts
│   ├── utils
│   │   ├── cn.ts
│   │   ├── errors.ts
│   │   ├── time.ts
│   │   └── validators.ts
│   └── constants.ts
├── package.json
└── README.md
```

### What Each Major Area Does

- src/app/page.tsx: Main user flow orchestration for upload, key setup, extraction, API submission, mode switching, and playback.
- src/app/api/generate-subtitles/route.ts: Single heavy API route that streams progress and completion events.
- src/services/subtitle-pipeline.ts: Core orchestration layer using factories for ASR and translation providers.
- src/lib/providers: Provider interfaces and implementations for Deepgram and Google, designed for extension.
- src/lib/ffmpeg/extractor.ts: Client-side FFmpeg wrapper for extracting MP3 audio from uploaded video.
- src/lib/webvtt: Cue formatting and WebVTT assembly for all subtitle display modes.
- src/hooks: Client state and side-effect management for keys, extraction, stream consumption, subtitle mode, and player lifecycle.
- src/components: Presentation layer for upload, key setup, progress, mode toggles, and video playback.
- src/types: Shared domain and API message contracts.
- src/utils: Validation helpers, error models, class merging, and timestamp formatting.

## Subtitle Generation Mechanism

### 1. Upload

The user selects a video in the upload card.
Client-side validation enforces video MIME type and a 200 MB max size recommendation.

### 2. Audio Extraction (Client-Side)

The browser loads @ffmpeg/ffmpeg WASM and runs:
- input video file
- output mono MP3 (16 kHz)

This keeps the server free of system-level FFmpeg dependencies.

### 3. API Submission and Progress Streaming

The client sends FormData to POST /api/generate-subtitles containing:
- extracted audio file
- Deepgram API key
- optional Google API key

The route returns a text/event-stream response and emits progress messages as JSON in SSE frames.

### 4. ASR (Deepgram)

The server pipeline creates an ASR provider using factory injection and requests a zh-HK transcription from Deepgram.
Segments are normalized into start/end/text structures.

### 5. Post-Processing

For each segment:
- Chinese text is converted to Jyutping with to-jyutping.
- English translation is requested in batch if a valid Google key is provided.
- If Google is missing or invalid, the pipeline continues and emits a warning.

### 6. WebVTT Generation

The pipeline builds a single canonical WebVTT output (triple-line default).
Canonical segment data is also returned so the client can dynamically regenerate mode-specific cues.

### 7. Player Rendering

Plyr displays the original uploaded video with generated subtitles.
Users can switch subtitle modes:
- Traditional Chinese only
- Chinese + Jyutping
- Chinese + Jyutping + English

Playback speed can be adjusted with the explicit speed selector and Plyr settings.

## Security and Key Handling

- Keys are only stored in browser localStorage.
- Keys are never persisted server-side.
- A beforeunload cleanup clears stored keys when the tab closes, keeping behavior session-scoped.

## Extension Points

1. Add a new ASR provider:
	- Implement src/lib/providers/asr/types.ts contract.
	- Register the implementation in src/lib/providers/asr/factory.ts.

2. Add a new translation provider:
	- Implement src/lib/providers/translation/types.ts contract.
	- Register in src/lib/providers/translation/factory.ts.

3. Add subtitle export formats:
	- Reuse canonical SubtitleSegment data from pipeline output.
	- Implement additional format builders beside WebVTT.

4. Add learning overlays:
	- Inject vocabulary tagging, sentence drills, or clickable word lookup in player components.

5. Add long-job resilience:
	- Introduce job IDs with resumable state snapshots if partial resume is needed in future versions.

## Setup and Run

1. Install dependencies:

```bash
npm install
```

2. Start development server:

```bash
npm run dev
```

3. Open the app:

http://localhost:3000

## Validation Commands

```bash
npm run lint
npm run type-check
npm run build
```

## Notes

- Deepgram API key is required for every run.
- Google Translation API key is optional.
- fluent-ffmpeg is included as a documented fallback hook but not used in the default browser-first pipeline.
