# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

Cloud Math Garden (数学花园) is a smart math learning platform for elementary school students (primary 5 level). It features:
- **Choice Mode**: Structured unit-based practice with real-time feedback
- **AI Mode**: AI-powered problem solving and step-by-step explanations
- **Performance Analysis**: AI-generated learning suggestions based on student performance

## Commands

```bash
# Install dependencies
npm install

# Development (with auto-reload)
npm run dev

# Production
npm start
```

Access the app at `http://localhost:3000/final.html`

## Architecture

- Start with [README.md](README.md) for the file map and [API documentation](docs/API_DOCUMENTATION.md) for request and response examples.
- `server.js` starts Express. Assembly and the legacy page aliases live in `src/app.js`.
- `src/routes/questions.js` reads `data/questions.json`. AI routes use the OpenAI-compatible SDK in `src/routes/ai.js` and validate custom units via `src/custom-unit.js`.
- `src/config.js` reads the root .env file. Specify the key, base URL and model for the chosen provider.
- Only `public/` is served. The SPA uses `public/final.html`, `public/css/app.css` and ordered scripts in `public/js/`. Keep `main.js` last.
- `public/examples/` holds separate prototypes. `archive/` is outside the running app.
- Run `npm test` for local integration tests with a mock AI provider.

## API Endpoints
| Endpoint | Method | Description |
|----------|--------|-------------|
| `/api/questions` | GET | Get comprehensive questions (7 per unit) |
| `/api/questions/units/:unitId` | GET | Get 10 questions for specific unit |
| `/api/questions/ai` | GET | Get AI mode questions |
| `/api/ai/analyze-performance` | POST | Get AI learning suggestions |
| `/api/ai/solve-question` | POST | Get AI step-by-step solution |
| `/api/ai/format-custom-unit` | POST | Format a custom question set |
| `/api/ai/config` | GET | Test the configured provider with a live request |
