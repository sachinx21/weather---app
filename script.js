// 1) Get a free key at https://openweathermap.org/api  and paste it below.
// Note: a key in front-end code is visible to everyone; use a free key only.
const API_KEY = '12017310b2d6f4ac02dcce4515601f33ss';
const BASE = 'https://api.openweathermap.org/data/2.5';

const $ = id => document.getElementById(id);
const msg = $('msg');

function setMsg(text, isError = false) {
  msg.textContent = text;
  msg.className = isError ? 'error' : '';
}

async function getJSON(path, params) {
  const url = `${BASE}/${path}?${new URLSearchParams({ ...params, units: 'metric', appid: API_KEY })}`;
  const res = await fetch(url);
  if (res.status === 404) throw new Error('City not found. Check the spelling.');
  if (res.status === 401) throw new Error('Invalid API key. Add your OpenWeatherMap key in script.js.');
  if (!res.ok) throw new Error('Could not load weather. Try again.');
  return res.json();
}

async function load(params) {
  setMsg('Loading…');
  try {
    const [now, fc] = await Promise.all([getJSON('weather', params), getJSON('forecast', params)]);
    showCurrent(now);
    showForecast(fc);
    setMsg('');
  } catch (err) {
    $('current').hidden = $('forecast').hidden = true;
    setMsg(err.message || 'No internet connection.', true);
  }
}

const icon = code => `https://openweathermap.org/img/wn/${code}@2x.png`;

function showCurrent(d) {
  $('place').textContent = `${d.name}, ${d.sys.country}`;
  $('icon').src = icon(d.weather[0].icon);
  $('icon').alt = d.weather[0].main;
  $('temp').textContent = `${Math.round(d.main.temp)}°C`;
  $('desc').textContent = d.weather[0].description;
  $('feels').textContent = `${Math.round(d.main.feels_like)}°C`;
  $('hum').textContent = `${d.main.humidity}%`;
  $('wind').textContent = `${(d.wind.speed * 3.6).toFixed(1)} km/h`;
  $('pres').textContent = `${d.main.pressure} hPa`;
  $('current').hidden = false;
}

function showForecast(fc) {
  // One reading per day around noon
  const days = fc.list.filter(x => x.dt_txt.includes('12:00:00')).slice(0, 5);
  $('days').innerHTML = days.map(x => `
    <div>${new Date(x.dt * 1000).toLocaleDateString('en', { weekday: 'short' })}
    <img src="${icon(x.weather[0].icon)}" alt="${x.weather[0].main}">
    <b>${Math.round(x.main.temp)}°</b></div>`).join('');
  $('forecast').hidden = false;
}

$('search').addEventListener('submit', e => {
  e.preventDefault();
  const city = $('city').value.trim();
  if (city) load({ q: city });
});

$('locate').addEventListener('click', () => {
  if (!navigator.geolocation) return setMsg('Location is not supported.', true);
  navigator.geolocation.getCurrentPosition(
    p => load({ lat: p.coords.latitude, lon: p.coords.longitude }),
    () => setMsg('Location permission denied. Search by city instead.', true));
});
