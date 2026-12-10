# Workout Meals — Seminar 4 update

Open the project folder in VS Code and run index.html with Live Server (or `python3 -m http.server 8000`). A web server is required for loading local JSON files. No API key, framework or backend is needed. GitHub Pages also supports these relative paths.

## Changes
- index.html: existing Guide now has seven expandable educational topics and compact emoji icons, including a black text question mark. The existing educational content, goal guidance, sources, other screens, and four navigation tabs are retained. The header includes a language selector and translatable text/attributes.
- style.css: black header and navigation, yellow accents, light grey background, white cards. Focus styles and responsive layout retained.
- i18n.js: fetches a local language dictionary, updates text and accessibility labels, sets HTML lang, remembers choice in localStorage, and falls back to original English on missing translation keys.
- translations/en.json, sv.json, bn.json: English, Swedish and Bengali UI text, Guide, recipe names, explanations, ingredients, preparation steps and supplement precautions. Reference titles remain in their original language.
- script.js: dynamic text is translated, search recognizes English and selected-language meal names, filter values and saved IDs stay language-independent, and switching language refreshes content without resetting the meal plan form.
- meals.js: unchanged food data, meal IDs and illustrative nutrition values.

Meal planning remains optional. Existing planner accepts any positive interval with warnings outside the suggested 1–4 hour window; reminders are simulated, not actual notifications. Nutrition content and data are educational, not personalized advice. Swedish and Bengali translations should be reviewed by fluent speakers before formal release. Browser-native date/time and confirmation controls may follow browser/OS language.
