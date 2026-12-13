# Demo Day nutrition and recommendation update

Date: 2026-12-13

- Source: USDA FoodData Central (https://fdc.nal.usda.gov/). Local per-100-g reference records, not a live database API; values transcribed from USDA-derived tables (https://geteatai.com/nutrition-facts, https://yolkpal.com/recipe-protein-calculator, and individual FDC-ID reference pages). The actual reference IDs, descriptions and weights are in index.html, and recipe detail links to each original FDC record. Data sources are SR Legacy except the branded gochujang label (2113732). Generic oil uses olive oil as a proxy. Household weights are explicit approximations. No dried nori reference was verified, so that recipe deliberately omits a full nutrient total.
- Calories and protein are calculated by summing ingredient mass × per-100-g reference / 100. Prepared rice/pasta, chicken and household portions follow the stated weight assumptions. No medical or allergen guarantees.
- Goal fit and Favourites compare eligible ready recipes first, using protein amounts for the high-protein goal and the selected cuisine for favourites. The main list maintains ready-first ordering and other cuisine ideas.
- Allergen tags are checked in deterministic JavaScript before AI ranking; ingredient-based tags supplement catalog tags. Packaged food and cross-contact still require label checks.

## Executed code checks

- PASS: 25/26 recipes have complete nutrient estimates; nori intentionally unavailable
- PASS: 2 eggs (100 g): 143 kcal / 12.6 g protein
- PASS: Peanut allergy excludes synthetic peanut butter recipe with missing manual tag
- PASS: Egg allergy excludes real egg recipes
- PASS: Soy allergy excludes real tofu recipe
- PASS: Goal and Favourites both ready; preferred Korean cuisine selected
- PASS: Distinct goal and taste picks with sample pantry

Sample results: [{"id":"chickenbowl","kcal":351,"protein":32.5},{"id":"eggrice","kcal":385,"protein":17.5},{"id":"gyeranbap","kcal":420,"protein":17.1},{"id":"gyeranjjim","kcal":143,"protein":12.6},{"id":"dakbap","kcal":419,"protein":32.1}]

Recommendation sample: {"goal":"chickenbowl","taste":"gyeranbap"}

These are programmatic code checks, not a completed human usability study or a comprehensive clinical/security validation. The peanut recipe is a synthetic test fixture, not a published recipe.

## Ready-only featured recommendations

- PASS: Complete pantry: both featured picks ready
- PASS: Ready groups before missing groups
- PASS: Other cuisine ready: no incomplete preferred dish featured
- PASS: No complete recipes: empty featured state only
- PASS: Missing recipes remain visible below

## Minimal-ingredient fallback update

33 curated simple options appear only when the main recipe catalog has no complete match. Water is assumed, other ingredients are not. Some options are snacks/sides. No unsafe or unknown-ingredient recipes are forced; nutrition totals remain unavailable if an ingredient lacks a reference record. These options are deterministic, not runtime AI-generated recipes.

- PASS: Banana only: ready fresh banana, no invented ingredients
- PASS: Egg and rice without oil/salt: ready simple egg rice
- PASS: Ready fallback visible with missing ideas below
- PASS: Chicken only: safe-temperature instructions
- PASS: Egg allergy: no unsafe fallback
- PASS: Vegan and soy allergy: rice only, tofu excluded
- PASS: Existing complete recipes retain priority
- PASS: Unknown ingredient: no fabricated edible recipe
- PASS: Fallback has working recipe detail
