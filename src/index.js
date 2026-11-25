
import './styles.css';


const API_KEY = '30d40555c5034247ba9192621262511';
const BASE_URL = 'https://api.weatherapi.com/v1';



const $ = (selector) => document.querySelector(selector);

const escapeHtml = (value) =>
    String(value).replace(/[&<>"']/g, (character) => ({
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#39;',
    })[character]);

const iconFor = (condition = '', isDay = 1) => {
    const text = condition.toLowerCase();

    if (text.includes('thunder')) return ['⛈️', 'Thunderstorms'];
    if (text.includes('snow') || text.includes('ice')) return ['🌨️', 'Snow'];
    if (text.includes('rain') || text.includes('drizzle')) return ['🌧️', 'Rain'];
    if (text.includes('shower')) return ['🌦️', 'Showers'];
    if (text.includes('fog') || text.includes('mist')) return ['🌫️', 'Foggy'];
    if (text.includes('overcast')) return ['☁️', 'Overcast'];
    if (text.includes('cloud')) return ['⛅', 'Cloudy'];

    if (text.includes('clear')) {
        return isDay ? ['☀️', 'Sunny'] : ['🌙', 'Clear'];
    }

    return isDay ? ['🌤️', 'Weather'] : ['🌙', 'Weather'];
};



async function getWeather(location) {
    const url = new URL(`${BASE_URL}/forecast.json`);

    url.search = new URLSearchParams({
        key: API_KEY,
        q: location,
        days: 7,
        aqi: 'no',
        alerts: 'no',
    });

    const response = await fetch(url);

    const result = await response.json();

    if (!response.ok) {
        throw new Error(
            result.error?.message ||
            `Weather service error (${response.status})`
        );
    }

    return result;
}



function processWeather(raw) {
    const current = raw.current;
    const forecastDays = raw.forecast.forecastday;
    const today = forecastDays[0];

    return {
        location: `${raw.location.name}, ${raw.location.country}`,

        current: {
            temp: current.temp_c,
            temp_f: current.temp_f,

            feelslike: current.feelslike_c,
            feelslike_f: current.feelslike_f,

            humidity: current.humidity,

            windspeed: current.wind_kph,
            winddir: current.wind_degree,

            precipprob: today.day.daily_chance_of_rain,

            uvindex: current.uv,

            conditions: current.condition.text,
            icon: current.condition.text,

            isDay: current.is_day,

            datetime: raw.location.localtime.split(' ')[1],

            sunset: today.astro.sunset,
        },

        days: forecastDays.map((day) => ({
            date: day.date,

            high: day.day.maxtemp_c,
            highF: day.day.maxtemp_f,

            low: day.day.mintemp_c,
            lowF: day.day.mintemp_f,

            conditions: day.day.condition.text,
            icon: day.day.condition.text,

            chanceOfRain: day.day.daily_chance_of_rain,
        })),

        hours: forecastDays
            .flatMap((day) => day.hour)

            .filter((hour) => hour.time >= raw.location.localtime)

            .slice(0, 7)

            .map((hour) => ({
                time: hour.time,

                temp: hour.temp_c,
                tempF: hour.temp_f,

                conditions: hour.condition.text,
                icon: hour.condition.text,

                isDay: hour.is_day,
            })),
    };
}


let data = null;
let unit = 'C';

let typedLocation = 'Kigali, Rwanda';



const temp = (celsius, fahrenheit) => {
    const value = unit === 'C' ? celsius : fahrenheit;

    return `${Math.round(value)}°`;
};



const windDirection = (degrees) =>
    ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'][
        Math.round((degrees || 0) / 45) % 8
    ];



const dayName = (date, index) =>
    index === 0
        ? 'Today'
        : new Date(`${date}T12:00:00`).toLocaleDateString(
              undefined,
              { weekday: 'short' }
          );



function render() {
    if (!data) return;

    const current = data.current;

    $('#location').textContent = data.location;

    $('#current-temp').textContent = temp(
        current.temp,
        current.temp_f
    );

    $('#condition').textContent = current.conditions;

    $('#feels').textContent =
        `Feels like ${temp(
            current.feelslike,
            current.feelslike_f
        )} · Current conditions in ${data.location}`;

    $('#current-icon').textContent =
        iconFor(current.icon, current.isDay)[0];

    $('#high').textContent = temp(
        data.days[0]?.high ?? current.temp,
        data.days[0]?.highF ?? current.temp_f
    );

    $('#low').textContent = temp(
        data.days[0]?.low ?? current.temp,
        data.days[0]?.lowF ?? current.temp_f
    );

    $('#sunset').textContent = current.sunset || '—';

    $('#uv').textContent =
        `${current.uvindex} · ${
            current.uvindex < 3
                ? 'Low'
                : current.uvindex < 6
                  ? 'Moderate'
                  : 'High'
        }`;

    $('#humidity').textContent = `${current.humidity}%`;

    $('#wind').textContent =
        `${Math.round(current.windspeed)} km/h`;

    $('#wind-note').textContent =
        `${windDirection(current.winddir)} · ${
            current.windspeed < 20 ? 'Light breeze' : 'Breezy'
        }`;

    $('#precip').textContent =
        `${Math.round(current.precipprob)}%`;

    $('#updated').textContent =
        `Updated ${current.datetime} · ${
            iconFor(current.icon, current.isDay)[1]
        }`;

    

    $('#hourly').innerHTML =
        data.hours.map((hour) => {
            const [emoji, description] = iconFor(
                hour.icon,
                hour.isDay
            );

            const time = new Date(
                hour.time.replace(' ', 'T')
            ).toLocaleTimeString([], {
                hour: 'numeric',
            });

            return `
                <article class="hour-card">

                    <span class="weather-emoji">${emoji}</span>

                    <b>${time}</b>

                    <strong>${temp(hour.temp, hour.tempF)}</strong>

                    <small>${escapeHtml(description)}</small>

                </article>
            `;
        }).join('') ||
        '<p class="muted">Hourly forecast unavailable.</p>';

    

    $('#daily').innerHTML = data.days.map((day, index) => {
        const [emoji] = iconFor(day.icon);

        const maxTemp = unit === 'C' ? day.high : day.highF;
        const minTemp = unit === 'C' ? day.low : day.lowF;

        return `
            <article class="day-row">

                <b>${dayName(day.date, index)}</b>

                <span>
                    ${new Date(`${day.date}T12:00:00`)
                        .toLocaleDateString(undefined, {
                            weekday: 'short',
                            month: 'short',
                            day: 'numeric',
                        })}
                </span>

                <span class="day-condition">
                    <i>${emoji}</i>
                    ${escapeHtml(day.conditions)}
                </span>

                <span class="range">

                    <i style="--fill: ${Math.max(
                        18,
                        Math.min(100, (maxTemp - minTemp) * 7)
                    )}%"></i>

                    <b>
                        ${temp(day.high, day.highF)} /
                        ${temp(day.low, day.lowF)}
                    </b>

                </span>

            </article>
        `;
    }).join('');

    

    document.querySelectorAll('[data-unit]').forEach((button) => {
        button.classList.toggle(
            'active',
            button.dataset.unit === unit
        );
    });
}



$('#app').innerHTML = `
    <header class="topbar">

        <a class="brand" href="#" aria-label="Skycast home">
            <span>🌤</span> SKYCAST
        </a>

        <form id="search-form" class="search">

            <span>⌕</span>

            <input
                id="location-input"
                type="text"
                name="location"
                placeholder="Search for city, location…"
                aria-label="Search for a city"
                autocomplete="off"
                spellcheck="false"
                value="${escapeHtml(typedLocation)}"
            >

            <button type="submit" id="search-button">
                Search
            </button>

        </form>

        <div class="controls">

            <div class="units">
                <button type="button" data-unit="C" class="active">°C</button>
                <button type="button" data-unit="F">°F</button>
            </div>

            <button
                type="button"
                id="refresh"
                class="refresh"
                title="Refresh forecast"
                aria-label="Refresh forecast"
            >
                ↻
            </button>

            <div class="avatar">SC</div>

        </div>

    </header>

    <main>

        <section class="left-column">

            <article class="current panel">

                <div class="place">
                    <span>⌖</span>
                    <span id="location"></span>
                </div>

                <div class="temperature">
                    <strong id="current-temp"></strong>
                    <span id="current-icon"></span>
                </div>

                <h1 id="condition"></h1>

                <p id="feels" class="subline"></p>

                <div class="divider"></div>

                <div class="high-low">

                    <div>
                        <span>↗</span>
                        <small>High</small>
                        <b id="high"></b>
                    </div>

                    <div>
                        <span>↘</span>
                        <small>Low</small>
                        <b id="low"></b>
                    </div>

                </div>

                <div class="details">

                    <div>
                        <span class="detail-icon">🌇</span>
                        <span>
                            <b>Sunset</b>
                            <strong id="sunset"></strong>
                        </span>
                    </div>

                    <div>
                        <span class="detail-icon">☀️</span>
                        <span>
                            <b>UV Index</b>
                            <strong id="uv"></strong>
                        </span>
                    </div>

                </div>

                <p class="updated" id="updated"></p>

                <div class="demo-note" id="demo-note">
                    Live weather powered by WeatherAPI
                </div>

            </article>

        </section>

        <section class="right-column">

            <div class="section-title">
                <span>◷</span>
                <h2>Hourly Forecast</h2>
                <small>Next hours</small>
            </div>

            <div class="hourly" id="hourly"></div>

            <div class="section-title daily-title">
                <span>▦</span>
                <h2>7-Day Forecast</h2>
            </div>

            <div class="daily" id="daily"></div>

            <div class="stats">

                <article class="stat panel">
                    <span>💧</span>
                    <small>Humidity</small>
                    <b id="humidity"></b>
                    <em>Current humidity</em>
                </article>

                <article class="stat panel">
                    <span>〰️</span>
                    <small>Wind</small>
                    <b id="wind"></b>
                    <em id="wind-note"></em>
                </article>

                <article class="stat panel">
                    <span>🌧️</span>
                    <small>Precipitation</small>
                    <b id="precip"></b>
                    <em>Chance of rain</em>
                </article>

            </div>

            <footer>
                Weather data by
                <a
                    href="https://www.weatherapi.com/"
                    target="_blank"
                    rel="noreferrer"
                >
                    WeatherAPI
                </a>.
            </footer>

        </section>

    </main>

    <div id="notice" role="status" aria-live="polite"></div>
`;



const locationInput = $('#location-input');
const searchForm = $('#search-form');
const searchButton = $('#search-button');



locationInput.addEventListener('input', (event) => {
    typedLocation = event.target.value;
});



async function loadWeather(location) {
    const searchedLocation = location.trim();

    if (!searchedLocation) {
        $('#notice').textContent =
            'Please enter a city or location.';

        locationInput.focus();
        return;
    }

    searchButton.disabled = true;
    searchButton.textContent = 'Searching...';

    $('#notice').textContent =
        `Searching weather for ${searchedLocation}...`;

    try {
        const raw = await getWeather(searchedLocation);

        

        const newData = processWeather(raw);

        data = newData;

        

        typedLocation = data.location;
        locationInput.value = data.location;

      

        render();

        $('#notice').textContent =
            `Weather loaded successfully for ${data.location}`;

    } catch (error) {
        console.error('Weather error:', error);

        $('#notice').textContent =
            error.message || 'Unable to load weather.';

    } finally {
        searchButton.disabled = false;
        searchButton.textContent = 'Search';

        setTimeout(() => {
            $('#notice').textContent = '';
        }, 5000);
    }
}



searchForm.addEventListener('submit', (event) => {
    event.preventDefault();


    const location = locationInput.value.trim();

    loadWeather(location);
});



document.querySelectorAll('[data-unit]').forEach((button) => {

    button.addEventListener('click', () => {

        unit = button.dataset.unit;

        render();

    });

});



$('#refresh').addEventListener('click', () => {

    loadWeather(data?.location || 'Kigali, Rwanda');

});



loadWeather('Kampala, Uganda');
