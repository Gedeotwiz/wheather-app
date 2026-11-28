# Skycast Weather

A responsive weather dashboard built with JavaScript, CSS, and Webpack. It shows current conditions, an hourly forecast, and a 7-day forecast, with Celsius/Fahrenheit display switching.

## Deploy to GitHub Pages

The intended site URL is <https://gedeotwiz.github.io/wheather-app/>. It becomes available after the first successful publish and once GitHub Pages is enabled for the repository.

To publish an update, install dependencies with `npm install`, then run `npm run deploy`. This builds the app and publishes `dist/` to the `gh-pages` branch. In the repository's GitHub Pages settings, select the `gh-pages` branch and the root folder as the publishing source.

## Run it

1. Install Node.js, then run `npm install`.
2. For live forecasts, copy `.env.example` to `.env` and put your Visual Crossing API key in `VISUAL_CROSSING_API_KEY`. Get a key at [Visual Crossing Weather](https://www.visualcrossing.com/weather-api/).
3. Run `npm start` and open the local URL printed by webpack-dev-server.

Without a key, the app uses a built-in demo forecast. Weather data is attributed to Visual Crossing in the dashboard footer. The free API key is bundled into browser code for this learning project; do not use a personal key in a public production deployment.

Run `npm run build` to create a production bundle in `dist/`.
