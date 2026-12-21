# FitByMacro – AI Nutrition Assistant

FitByMacro turns a chat message into a nutrition log. Users send a **photo, text or voice note** of their meal to a Telegram bot; **Google Gemini** identifies the foods, estimates portions, calories and macros, and the result is saved and shown on a personal web dashboard.

**Website: [fitbymacro.com](https://fitbymacro.com)**

> Built end to end by Tal Cohen: product design, backend, AI pipeline, database and UI.

![FitByMacro dashboard](docs/fitbymacro-dashboard.png)

| Chat experience (demo) | Mobile dashboard |
|---|---|
| <img src="docs/fitbymacro-chat-demo.png" alt="Chat demo" width="320"> | <img src="docs/fitbymacro-dashboard-mobile.png" alt="Mobile dashboard" width="320"> |

<sub>The chat image is the interactive demo from the landing page, showing the format of the bot's replies.</sub>

![Landing page](docs/fitbymacro-landing.png)

## Features

- **Log meals from chat:** photo, text or voice via a Telegram bot (`@fitbymacro_bot`)
- **AI meal analysis:** Gemini detects each food item and estimates portion, calories, protein, carbs and fat
- **Personal targets:** calorie and macro goals calculated from the user's profile (age, height, weight, activity level, goal)
- **Live dashboard:** today's intake vs. targets, remaining macros, meal timeline and 7-day history
- **Timezone-aware:** daily totals are calculated in the user's local time
- **Secure sign-in:** one-time codes sent through the bot, stored as SHA-256 hashes and checked with timing-safe comparison; session tokens are hashed too
- **Reliable logging:** meals and food items are saved in a single database transaction, with idempotency keys to prevent duplicate entries on retries
- **Subscriptions:** trial / active / expired account states

## How it works

```
User (Telegram: photo / text / voice)
        │
        ▼
Telegram bot (Telegraf)  ──►  Express API (Node.js, TypeScript)
                                   │
                                   ├──►  Google Gemini API  → foods, portions, calories, macros
                                   │
                                   └──►  PostgreSQL (Neon)  → users, sessions, nutrition_profiles, meals, food_items
                                              │
                                              ▼
                                   React dashboard (Vite + Tailwind)
```

## Tech stack

| Layer | Technology |
|---|---|
| Frontend | React 18, TypeScript, Vite, Tailwind CSS, Motion |
| Backend | Node.js, Express, TypeScript |
| AI | Google Gemini API (`@google/genai`) |
| Messaging | Telegram Bot API (Telegraf) |
| Database | PostgreSQL on Neon (`pg`), SQL migrations |

## Run locally

1. Clone the repo and install dependencies:
   ```bash
   npm install
   ```
2. Copy `.env.example` to `.env` and fill in:
   - `GEMINI_API_KEY`: your Gemini API key
   - `DATABASE_URL`: PostgreSQL connection string
   - `TELEGRAM_BOT_TOKEN`: token from @BotFather
   - `APP_URL`: the URL the app runs on
3. Run the database migrations in `migrations/`.
4. Start the dev server:
   ```bash
   npm run dev
   ```

## Project structure

```
server.ts          Express server, Telegram bot, Gemini calls, auth
src/
  components/      React UI (dashboard, onboarding, history)
  routes/          API routes
  services/        Business logic
  utils/           Date/time and helper functions
  db.ts            PostgreSQL connection
migrations/        Database schema
```

## Status

Website: [fitbymacro.com](https://fitbymacro.com). Planned pricing: 5-day free trial, then $5/month.
