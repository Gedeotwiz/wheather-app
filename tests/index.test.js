import {
    dayName,
    escapeHtml,
    getWeather,
    iconFor,
    initializeApp,
    processWeather,
    windDirection,
} from '../src/index';

const makeWeatherResponse = () => ({
    location: { name: 'Kigali', country: 'Rwanda', localtime: '2026-11-28 14:00' },
    current: {
        temp_c: 22,
        temp_f: 71.6,
        feelslike_c: 23,
        feelslike_f: 73.4,
        humidity: 55,
        wind_kph: 12,
        wind_degree: 90,
        uv: 4,
        condition: { text: 'Partly cloudy' },
        is_day: 1,
    },
    forecast: {
        forecastday: [{
            date: '2026-11-28',
            day: {
                maxtemp_c: 25,
                maxtemp_f: 77,
                mintemp_c: 17,
                mintemp_f: 62.6,
                daily_chance_of_rain: 20,
                condition: { text: 'Sunny' },
            },
            astro: { sunset: '6:00 PM' },
            hour: [
                { time: '2026-11-28 13:00', temp_c: 21, temp_f: 69.8, condition: { text: 'Sunny' }, is_day: 1 },
                { time: '2026-11-28 14:00', temp_c: 22, temp_f: 71.6, condition: { text: 'Partly cloudy' }, is_day: 1 },
            ],
        }],
    },
});

afterEach(() => {
    jest.restoreAllMocks();
    jest.clearAllTimers();
    delete global.fetch;
    document.body.innerHTML = '';
});

test('escapeHtml encodes special HTML characters', () => {
    expect(escapeHtml(`<tag a="x">'&`)).toBe('&lt;tag a=&quot;x&quot;&gt;&#39;&amp;');
    expect(escapeHtml(12)).toBe('12');
});

test('iconFor selects icons and descriptions from conditions', () => {
    expect(iconFor('Heavy rain')).toEqual(['🌧️', 'Rain']);
    expect(iconFor('Clear', 1)).toEqual(['☀️', 'Sunny']);
    expect(iconFor('Clear', 0)).toEqual(['🌙', 'Clear']);
    expect(iconFor('unknown', 0)).toEqual(['🌙', 'Weather']);
});

test('processWeather maps current, daily, and future hourly data', () => {
    const result = processWeather(makeWeatherResponse());

    expect(result.location).toBe('Kigali, Rwanda');
    expect(result.current).toMatchObject({
        temp: 22, temp_f: 71.6, feelslike: 23, humidity: 55,
        windspeed: 12, winddir: 90, precipprob: 20, conditions: 'Partly cloudy',
        datetime: '14:00', sunset: '6:00 PM',
    });
    expect(result.days[0]).toMatchObject({ date: '2026-11-28', high: 25, low: 17, chanceOfRain: 20 });
    expect(result.hours).toHaveLength(1);
    expect(result.hours[0]).toMatchObject({ time: '2026-11-28 14:00', temp: 22 });
});

test.each([
    [0, 'N'], [45, 'NE'], [90, 'E'], [135, 'SE'],
    [180, 'S'], [225, 'SW'], [270, 'W'], [315, 'NW'], [360, 'N'],
])('windDirection(%i) is %s', (degrees, direction) => {
    expect(windDirection(degrees)).toBe(direction);
});

test('dayName handles today and a later forecast day', () => {
    expect(dayName('2026-11-28', 0)).toBe('Today');
    expect(dayName('2026-11-29', 1)).toBe(
        new Date('2026-11-29T12:00:00').toLocaleDateString(undefined, { weekday: 'short' }),
    );
});

test('getWeather requests forecast data and reports API errors', async () => {
    global.fetch = jest.fn().mockResolvedValue({
        ok: true,
        json: async () => makeWeatherResponse(),
    });
    const fetchMock = global.fetch;

    await expect(getWeather('Kigali, Rwanda')).resolves.toMatchObject({
        location: { name: 'Kigali' },
    });
    const requestedUrl = new URL(fetchMock.mock.calls[0][0]);
    expect(requestedUrl.pathname).toBe('/v1/forecast.json');
    expect(requestedUrl.searchParams.get('q')).toBe('Kigali, Rwanda');
    expect(requestedUrl.searchParams.get('days')).toBe('7');

    fetchMock.mockResolvedValueOnce({
        ok: false,
        status: 400,
        json: async () => ({ error: { message: 'Invalid location' } }),
    });
    await expect(getWeather('bad-place')).rejects.toThrow('Invalid location');
});

test('loadWeather updates the interface after a successful request', async () => {
    jest.useFakeTimers();
    document.body.innerHTML = '<div id="app"></div>';
    global.fetch = jest.fn().mockResolvedValue({
        ok: true,
        json: async () => makeWeatherResponse(),
    });
    const { loadWeather } = initializeApp({ loadInitial: false });

    await loadWeather(' Kigali ');

    expect(document.querySelector('#location').textContent).toBe('Kigali, Rwanda');
    expect(document.querySelector('#current-temp').textContent).toBe('22°');
    expect(document.querySelector('#notice').textContent).toBe('Weather loaded successfully for Kigali, Rwanda');
    expect(document.querySelector('#search-button').disabled).toBe(false);
});

test('loadWeather shows API errors and rejects blank locations without fetching', async () => {
    jest.useFakeTimers();
    document.body.innerHTML = '<div id="app"></div>';
    global.fetch = jest.fn().mockRejectedValue(new Error('Network unavailable'));
    const fetchMock = global.fetch;
    const errorSpy = jest.spyOn(console, 'error').mockImplementation(() => {});
    const { loadWeather } = initializeApp({ loadInitial: false });

    await loadWeather('Nowhere');
    expect(document.querySelector('#notice').textContent).toBe('Network unavailable');
    await loadWeather('   ');
    expect(document.querySelector('#notice').textContent).toBe('Please enter a city or location.');
    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(errorSpy).toHaveBeenCalled();
});
