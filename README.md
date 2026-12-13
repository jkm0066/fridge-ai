# Fridge AI

**Jimin Kim — DA200-2 Design of AI and Data-driven Services, Fall 2026**

Live beta: https://fridge-ai-murex.vercel.app/

Fridge AI is a mobile-first, ingredient-first meal recommendation and nutrition logging beta. It combines a curated recipe library with AI-assisted food image recognition, preference-aware ranking and approximate calorie estimation.

## Architecture

- `index.html`: HTML/CSS/JavaScript client, curated recipes, ingredient confirmation, dietary filters, cuisine/availability ordering, local profiles and meal logs.
- `api/scan.js`: image recognition endpoint.
- `api/recommend.js`: AI ranking of eligible candidate IDs.
- `api/calories.js`: optional rough calorie estimation from food name and portion.
- `lib/ai.js`: OpenRouter server-side requests, response validation, free-model fallback and best-effort request throttling.
- `vercel.json`: serverless configuration and response headers.

## Run

Node.js 22.x; deploy to Vercel or use the Vercel CLI (`npx vercel dev`). Configure `OPENROUTER_API_KEY` as a server-side environment variable in the deployment settings or an ignored local environment file. No key is included. Static HTML alone does not provide the AI endpoints.

## Limitations and responsible use

This is a classroom beta, not a production authentication or medical system. Account records, password verifiers, remembered login and meal records are stored locally in the browser; they are not synchronized across devices or domains. Shared devices should use guest mode or sign out. AI outputs may be incorrect, and free models may be unavailable. Users must confirm detected ingredients and check labels, cross-contact, ingredient amounts and preparation. Calories are rough estimates; no allergy safety, medical or nutritional guarantee is made. Only the inputs needed for an AI request are sent to the external provider; provider data policies may vary. Never send sensitive images or personal information.

## AI-assisted development

ChatGPT assisted with prototyping, HTML/CSS/JavaScript, serverless endpoints, debugging and code changes. OpenRouter supplies runtime AI inference. The design decisions and feedback-driven iterations were directed by Jimin Kim. Verification included JavaScript syntax checks, ingredient/cuisine ranking tests, simulated local-session checks and API response tests on sample inputs. These are not comprehensive production security or accuracy tests. The deployed source is preserved here for course review.

## Demo Day update

Recipe nutrition is calculated using local USDA FoodData Central reference values and explicit portion assumptions. See [DEMO_DAY_TESTS.md](DEMO_DAY_TESTS.md) for source details, limitations and executed code checks. No live USDA API key is required.
