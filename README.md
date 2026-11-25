# Skycast Weather

A responsive weather dashboard built with JavaScript, CSS, and Webpack. It shows current conditions, an hourly forecast, and a 7-day forecast, with Celsius/Fahrenheit display switching.

## Run it

1. Install Node.js, then run `npm install`.
2. For live forecasts, copy `.env.example` to `.env` and put your Visual Crossing API key in `VISUAL_CROSSING_API_KEY`. Get a key at [Visual Crossing Weather](https://www.visualcrossing.com/weather-api/).
3. Run `npm start` and open the local URL printed by webpack-dev-server.

Without a key, the app uses a built-in demo forecast. Weather data is attributed to Visual Crossing in the dashboard footer. The free API key is bundled into browser code for this learning project; do not use a personal key in a public production deployment.

Run `npm run build` to create a production bundle in `dist/`.
