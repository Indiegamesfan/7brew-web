# 7 Brew Barista Trainer

An interactive web application for practicing **7 Brew** drink recipes, scoop keys, fill lines, and shift speed standards. Built with React and Vite, designed to run smoothly on both mobile and desktop browsers with zero backend required.

## Features

- **Store Shifts Mode (`/shift-select`, `/game`):** Progress through 4 timed shifts (*Morning Shift*, *Lunch Rush*, *After School Rush*, *Night Owls / Saturday Slam*) with customer patience timers, lives, streaks, speed-bonus tips, and official target recipe breakdowns on mistakes.
- **Training Lab (`/practice`):**
  - **Build to Learn:** Practice constructing orders step-by-step across flavor scoops, espresso shots, concentrates, cream scoops, tea bags, liquid bases, fill lines, and process lines.
  - **Flashcards:** Rapid reveal and self-grading cards with category filters (*Original Breves*, *Original Mochas*, *Classics*, *Chillers*, *Energy / Fizz*, *Teas / Lemonades*).
  - **Authentic 7 Originals Test Rules:** Keeps default flavor formulas hidden on Original Breves & Original Mochas until revealed.
- **Recipe Book (`/recipes`):** Searchable and filterable reference guide covering all drinks, scoop counts, shots, fill lines, and prep notes.
- **Custom Recipe Editor (`/editor`):** Create and save custom drink recipes locally in your browser.
- **Per-Browser Progress Persistence:** Automatically saves unlocked shifts, high scores, accuracy, recipe mastery streaks, and custom recipes in browser `localStorage`.

## Tech Stack

- **React 18** + **React Router 7** (`HashRouter` for zero-config static hosting)
- **Vite 6**
- **Lucide React** icons

## Getting Started

```bash
# Install dependencies
npm install

# Start development server
npm run dev
```

## Production Build & Hosting

```bash
# Build static files into dist/
npm run build

# Preview production build on port 4173
npm start
```

You can also deploy the generated `dist/` folder directly to any static host (GitHub Pages, Netlify, Vercel, Nginx, Apache, or Caddy).

## Project Structure

```text
src/
├── components/   # React views (Menu, Game, Practice, Workstation, Recipes, RecipeEditor, Settings, Shift screens)
├── data/         # Drink recipes dataset (recipes.json) and shift configurations (shifts.js)
├── utils/        # Order generation/validation (gameLogic.js), localStorage persistence (storage.js), audio cues (soundFX.js)
├── App.jsx       # Route definitions
└── main.jsx      # Application entry point
```
