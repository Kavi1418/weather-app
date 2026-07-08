const API_KEY  = import.meta.env.VITE_WEATHER_API_KEY;
const BASE_URL = 'https://api.openweathermap.org/data/2.5';
const GEO_URL  = 'https://api.openweathermap.org/geo/1.0';

async function apiFetch(url) {
  const res = await fetch(url);
  if (res.status === 401) throw new Error('401');
  if (!res.ok) throw new Error(String(res.status));
  return res.json();
}

export const geocodeCity    = q   => apiFetch(`${GEO_URL}/direct?q=${encodeURIComponent(q)}&limit=5&appid=${API_KEY}`);
export const fetchCurrent   = (lat,lon) => apiFetch(`${BASE_URL}/weather?lat=${lat}&lon=${lon}&appid=${API_KEY}&units=metric`);
export const fetchForecast  = (lat,lon) => apiFetch(`${BASE_URL}/forecast?lat=${lat}&lon=${lon}&appid=${API_KEY}&units=metric`);

export async function reverseGeocode(lat, lon) {
  const d = await apiFetch(`${GEO_URL}/reverse?lat=${lat}&lon=${lon}&limit=1&appid=${API_KEY}`);
  return d[0] ?? null;
}

export async function fetchUV(lat, lon) {
  try {
    const d = await apiFetch(`${BASE_URL}/uvi?lat=${lat}&lon=${lon}&appid=${API_KEY}`);
    return d.value ?? null;
  } catch { return null; }
}

// Weather type string from OWM id + icon
export function getWeatherType(id, icon = '') {
  const n = icon.endsWith('n');
  if (id >= 200 && id < 300) return 'storm';
  if (id >= 300 && id < 600) return 'rain';
  if (id >= 600 && id < 700) return 'snow';
  if (id >= 700 && id < 800) return 'fog';
  if (id === 800)             return n ? 'clear-night' : 'clear-day';
  if (id <= 802)              return n ? 'cloudy-night' : 'cloudy-day';
  return n ? 'overcast-night' : 'overcast';
}

// Background gradient per weather type
export function getBgStyle(type) {
  const map = {
    'clear-day':      ['#1565C0','#1E88E5','#2196F3'],
    'clear-night':    ['#0A1628','#101D30','#162540'],
    'cloudy-day':     ['#1565C0','#1976D2','#42A5F5'],
    'cloudy-night':   ['#0D1825','#15253A','#1C3050'],
    'overcast':       ['#1255A0','#1868B8','#1E78C8'],
    'overcast-night': ['#0A1525','#122035','#182A45'],
    'rain':           ['#104080','#185098','#1E60B0'],
    'snow':           ['#1868B8','#2080D0','#2890E0'],
    'storm':          ['#0A1830','#102040','#182850'],
    'fog':            ['#1460A8','#1A72BC','#2282CC'],
  };
  const [c0, c1, c2] = map[type] ?? map['cloudy-night'];
  return { background: `linear-gradient(175deg, ${c0} 0%, ${c1} 55%, ${c2} 100%)` };
}

// Wind degree → compass
export function windDir(deg) {
  return ['N','NE','E','SE','S','SW','W','NW'][Math.round(deg/45)%8];
}

// Unix → local time string (UTC offset in seconds)
export function fmtTime(unix, offsetSec, opts = {}) {
  return new Date((unix + offsetSec) * 1000).toLocaleTimeString('en-US', { ...opts, timeZone: 'UTC' });
}
export function fmtDate(unix, offsetSec, opts = {}) {
  return new Date((unix + offsetSec) * 1000).toLocaleDateString('en-US', { ...opts, timeZone: 'UTC' });
}
export function fmtHour(unix, offsetSec) {
  return new Date((unix + offsetSec) * 1000).toLocaleTimeString('en-US', { hour: 'numeric', hour12: false, timeZone: 'UTC' }) + ':00';
}

// Group forecast list by day (returns array of {date, items, dt})
export function groupByDay(list, offsetSec) {
  const map = {};
  list.forEach(item => {
    const key = fmtDate(item.dt, offsetSec, { year:'numeric', month:'2-digit', day:'2-digit' });
    if (!map[key]) map[key] = { key, items: [], dt: item.dt };
    map[key].items.push(item);
  });
  return Object.values(map);
}

// Dew point approximation
export const dewPoint = (t, rh) => t - ((100 - rh) / 5);
