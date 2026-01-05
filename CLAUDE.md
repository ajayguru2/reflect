# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Build and Development Commands

```bash
# Install dependencies
npm install

# Start development (frontend only)
npm run dev

# Start Tauri development (full app with Rust backend)
npm run tauri dev

# Build for production
npm run build              # Frontend only
npm run tauri build        # Full app bundle (creates .dmg/.app)

# Type check
npx tsc --noEmit
```

## Architecture Overview

This is **Reflect**, a habit tracking desktop app built with Tauri 2 + React + TypeScript. It runs as a menu bar app on macOS with a tray icon for quick habit toggling.

### Tech Stack
- **Frontend**: React 19, TypeScript, Tailwind CSS 4, Framer Motion, Zustand
- **Backend**: Tauri 2 (Rust), runs as accessory app with tray icon
- **AI Coaching**: OpenAI API (gpt-4o-mini) for personalized habit insights

### Key Directories
- `src/` - React frontend
- `src-tauri/` - Rust backend (Tauri)
- `src-tauri/src/lib.rs` - Main Tauri setup, tray menu, window management

### Data Flow

**State Management**: Zustand store with localStorage persistence (`src/hooks/useStore.ts`)
- All habit data stored in `days: Record<string, DayLog>` keyed by `YYYY-MM-DD`
- Stats include XP, levels, streaks, achievements

**Tray-to-Frontend Communication**:
- Rust emits `toggle-habit` events via `app.emit()` in `lib.rs:75`
- React listens via `@tauri-apps/api/event` in `App.tsx:30-38`

### Core Concepts

**Habits** (`src/types/index.ts`): 7 habits organized by category (morning/health/craft/builder/bonus). Each has XP value, emoji, and optional day restriction.

**Minimum Viable Week (MVW)**: Weekly requirements (3 walks, 1 gym, 1 leetcode, 1 learning) tracked for "week shield" percentage.

**XP & Levels**: Streak multipliers (1x-3x) applied to habit XP. Levels: Seeker → Apprentice → Practitioner → Craftsman → Master → Sage.

### Window Behavior
- Close button hides window (doesn't quit)
- Tray click toggles visibility
- macOS activation policy switches between Regular/Accessory mode
