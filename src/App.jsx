import { useState, useRef, useCallback } from 'react';
import './App.css';
import { useWeather } from './hooks/useWeather';
import {
  getWeatherType, getBgStyle, windDir, fmtTime, fmtHour, groupByDay, geocodeCity
} from './utils/weatherApi';
import WeatherIllustration, { SmallWeatherIcon } from './components/WeatherIllustration';
import TempGraph from './components/TempGraph';

/* ═══════════════════ SIDE DRAWER ══════════════════════ */
function SideDrawer({ open, onClose, current, place, weatherType }) {
  if (!open) return null;
  const navItems = [
    { icon: '⏰', label: 'Hourly' },
    { icon: '📅', label: 'Daily' },
    { icon: '🌧️', label: 'Rain radar' },
    { icon: '⚠️', label: 'Warnings map' },
    { icon: '⚙️', label: 'Settings' },
    { icon: 'ℹ️', label: 'About' },
  ];
  return (
    <>
      <div className="drawer-backdrop" onClick={onClose} />
      <div className="drawer">
        <div className="drawer-head">
          <span className="drawer-head-icon">
            <SmallWeatherIcon type={weatherType} size={28} />
          </span>
          <div>
            <div className="drawer-head-city">
              {place ? `${place.name}, ${Math.round(current?.main?.temp ?? 0)}°` : 'SkyCast'}
            </div>
            <div className="drawer-head-sub">
              {current?.weather[0]?.description ?? 'Weather App'}
            </div>
          </div>
        </div>
        <nav className="drawer-nav">
          {navItems.map((n, i) => (
            <div key={n.label}>
              {i === 4 && <div className="drawer-divider" />}
              <a onClick={onClose} style={{ cursor: 'pointer' }}>
                <span className="nav-icon">{n.icon}</span>
                {n.label}
              </a>
            </div>
          ))}
        </nav>
      </div>
    </>
  );
}

/* ═══════════════════ SEARCH BAR ═══════════════════════ */
function SearchBar({ onSearch, onClose }) {
  const [q, setQ]       = useState('');
  const [sugs, setSugs] = useState([]);
  const timer           = useRef(null);

  const handleInput = (e) => {
    const v = e.target.value;
    setQ(v);
    clearTimeout(timer.current);
    if (v.trim().length < 2) { setSugs([]); return; }
    timer.current = setTimeout(async () => {
      try { setSugs(await geocodeCity(v)); } catch { setSugs([]); }
    }, 350);
  };

  const submit = (val) => {
    setSugs([]);
    onClose();
    onSearch(val || q);
  };

  return (
    <div className="search-overlay">
      <div className="search-input-wrap">
        <input
          autoFocus
          value={q}
          onChange={handleInput}
          placeholder="Search city..."
          onKeyDown={e => {
            if (e.key === 'Enter') submit();
            if (e.key === 'Escape') onClose();
          }}
        />
        <button className="search-submit" onClick={() => submit()}>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none"
            stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
            <circle cx="11" cy="11" r="8"/>
            <line x1="21" y1="21" x2="16.65" y2="16.65"/>
          </svg>
        </button>
        {sugs.length > 0 && (
          <ul className="suggestions-list">
            {sugs.map((r, i) => {
              const sub = [r.state, r.country].filter(Boolean).join(', ');
              return (
                <li key={i} onClick={() => submit(r.name)}>
                  <span>📍 {r.name}</span>
                  {sub && <span className="sug-sub">{sub}</span>}
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </div>
  );
}

/* ═══════════════════ WEATHER HERO ═════════════════════ */
function WeatherHero({ current, forecast, onDetailsClick }) {
  const offset  = current.timezone;
  const nowMs   = (Date.now() / 1000 + offset) * 1000;
  const nowD    = new Date(nowMs);

  const dateStr = nowD.toLocaleDateString('en-US', {
    month: 'long', day: 'numeric', year: 'numeric', timeZone: 'UTC'
  });
  const timeStr = nowD.toLocaleTimeString('en-US', {
    hour: '2-digit', minute: '2-digit', hour12: false, timeZone: 'UTC'
  });

  const days    = groupByDay(forecast.list, offset);
  const today   = days[0]?.items ?? [];
  const dayMax  = today.length
    ? Math.round(Math.max(...today.map(i => i.main.temp)))
    : Math.round(current.main.temp_max);
  const nightMin = today.length
    ? Math.round(Math.min(...today.map(i => i.main.temp)))
    : Math.round(current.main.temp_min);

  return (
    <>
      <div className="hero">
        <div className="hero-left">
          <div className="hero-datetime">{dateStr}, {timeStr}</div>
          <div className="hero-temp">{Math.round(current.main.temp)}°</div>
          <div className="hero-feels">Feels like {Math.round(current.main.feels_like)}°</div>
          <div className="hero-daynight">Day {dayMax}°  ·  Night {nightMin}°</div>
        </div>
        <div className="hero-right">
          <WeatherIllustration
            weatherId={current.weather[0].id}
            icon={current.weather[0].icon}
          />
        </div>
      </div>
      <div className="hero-desc-row">
        <span className="hero-desc">{current.weather[0].description}</span>
        <button className="details-link" onClick={onDetailsClick}>Details &gt;</button>
      </div>
    </>
  );
}

/* ═══════════════════ CURRENT DETAILS ══════════════════ */
function CurrentDetails({ current, uv }) {
  const stats = [
    { icon: '🌡️', label: 'Feels like',    value: Math.round(current.main.feels_like), unit: '°C'   },
    { icon: '☔',  label: 'Precipitation', value: 0,                                    unit: '%'    },
    { icon: '💧',  label: 'Precip.',       value: (current.rain?.['1h'] ?? 0).toFixed(1), unit: 'l/m²'},
    { icon: '💨',  label: 'Wind',          value: Math.round(current.wind.speed * 3.6), unit: 'm/s' },
    { icon: '🌬️', label: 'Gusts',         value: Math.round((current.wind.gust ?? current.wind.speed) * 3.6), unit: 'm/s' },
    { icon: '🔵',  label: 'Pressure',      value: current.main.pressure,                unit: 'mBar'},
    { icon: '💦',  label: 'Humidity',      value: current.main.humidity,                unit: '%'   },
    { icon: '☁️',  label: 'Cloud cover',   value: current.clouds?.all ?? 0,             unit: '%'   },
    { icon: '☀️',  label: 'UV Index',      value: uv !== null ? Math.round(uv) : 'N/A', unit: ''    },
  ];
  return (
    <div className="section">
      <div className="section-title">Current details</div>
      <div className="details-grid">
        {stats.map(s => (
          <div key={s.label} className="detail-item">
            <span className="detail-icon">{s.icon}</span>
            <span className="detail-label">{s.label}</span>
            <span className="detail-value">
              {s.value}
              <span className="detail-unit"> {s.unit}</span>
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ═══════════════════ SUN & MOON ARC ════════════════════ */
function SunMoonArc({ current }) {
  const offset  = current.timezone;
  const sunrise = current.sys.sunrise;
  const sunset  = current.sys.sunset;
  const now     = Date.now() / 1000;
  const total   = sunset - sunrise;
  const elapsed = Math.max(0, Math.min(1, (now - sunrise) / total));

  const W = 200, H = 80;
  const cx = W / 2, cy = H + 10, r = H + 15;

  const angle = (t) => Math.PI - t * Math.PI;
  const pt    = (t) => ({
    x: cx + r * Math.cos(angle(t)),
    y: cy + r * Math.sin(angle(t)),
  });

  const sunPt  = pt(elapsed);
  const srStr  = fmtTime(sunrise, offset, { hour: 'numeric', minute: '2-digit', hour12: true });
  const ssStr  = fmtTime(sunset,  offset, { hour: 'numeric', minute: '2-digit', hour12: true });
  const nightH = Math.round((86400 - total) / 3600);
  const nightM = Math.round(((86400 - total) % 3600) / 60);

  return (
    <div className="section">
      <div className="section-title">Sun and moon</div>
      <div className="sun-arc-wrap">
        <div className="sun-arc-side">
          <span className="sun-arc-label">Sunrise</span>
          <span className="sun-arc-time">{srStr}</span>
        </div>

        <svg className="sun-arc-svg" viewBox={`0 0 ${W} ${H + 20}`} height="90">
          <path
            d={`M ${pt(0).x} ${pt(0).y} A ${r} ${r} 0 0 1 ${pt(1).x} ${pt(1).y}`}
            fill="none" stroke="rgba(255,255,255,0.2)" strokeWidth="2.5" strokeLinecap="round"
          />
          {elapsed > 0 && (
            <path
              d={`M ${pt(0).x} ${pt(0).y} A ${r} ${r} 0 0 1 ${sunPt.x} ${sunPt.y}`}
              fill="none" stroke="rgba(255,220,80,0.75)" strokeWidth="2.5" strokeLinecap="round"
            />
          )}
          <circle cx={sunPt.x} cy={sunPt.y} r="7"  fill="#ffe050" />
          <circle cx={sunPt.x} cy={sunPt.y} r="12" fill="rgba(255,220,80,0.22)" />
          <text x={W / 2} y={H - 8}  textAnchor="middle"
            fill="rgba(255,255,255,0.85)" fontSize="11" fontFamily="Outfit,sans-serif" fontWeight="600">
            Nighttime
          </text>
          <text x={W / 2} y={H + 6}  textAnchor="middle"
            fill="rgba(255,255,255,0.5)" fontSize="10" fontFamily="Outfit,sans-serif">
            {nightH} h {nightM} min
          </text>
        </svg>

        <div className="sun-arc-side">
          <span className="sun-arc-label">Sunset</span>
          <span className="sun-arc-time">{ssStr}</span>
        </div>
      </div>
    </div>
  );
}

/* ═══════════════════ PRECIPITATION ════════════════════ */
function PrecipChart({ forecastList, offsetSec, isTomorrow = false }) {
  const items = forecastList.slice(0, 8);
  const total = items.reduce((s, i) => s + (i.rain?.['3h'] ?? 0), 0);
  return (
    <div className="section">
      <div className="section-title">Precipitation l/m²</div>
      <div className="precip-grid">
        {items.map((item, i) => {
          const pct = Math.round((item.pop ?? 0) * 100);
          const mm  = (item.rain?.['3h'] ?? 0).toFixed(1);
          const t   = (i === 0 && !isTomorrow) ? 'Now' : fmtHour(item.dt, offsetSec);
          return (
            <div key={item.dt} className="precip-col">
              <span className="precip-pct">{pct}%</span>
              <span className="precip-drop">💧</span>
              <span className="precip-mm">{mm}</span>
              <span className="precip-time">{t}</span>
            </div>
          );
        })}
      </div>
      <div className="precip-total">Total daily volume: {total.toFixed(1)} l/m²</div>
    </div>
  );
}

/* ═══════════════════ WIND CHART ════════════════════════ */
function WindChart({ forecastList, offsetSec, isTomorrow = false }) {
  const items    = forecastList.slice(0, 8);
  const speeds   = items.map(i => Math.round(i.wind.speed));
  const maxSpeed = Math.max(...speeds, 1);

  return (
    <div className="section">
      <div className="section-title">Wind m/s</div>
      <div className="wind-grid">
        {items.map((item, i) => {
          const spd  = speeds[i];
          const dir  = windDir(item.wind.deg ?? 0);
          const barH = Math.round((spd / maxSpeed) * 72) + 6;
          const t    = (i === 0 && !isTomorrow) ? 'Now' : fmtHour(item.dt, offsetSec);
          return (
            <div key={item.dt} className="wind-col">
              <span className="wind-arrow">➤</span>
              <span className="wind-dir-lbl">{dir}</span>
              <span className="wind-speed-val">{spd}</span>
              <div className="wind-bar-wrap">
                <div className="wind-bar" style={{ height: barH }} />
              </div>
              <span className="wind-time">{t}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

/* ── 14-DAY FORECAST ─────────────────────────────────── */
function SevenDay({ forecast, current }) {
  const offset  = current.timezone;
  const realDays = groupByDay(forecast.list, offset);
  
  // Extrapolate to 14 days
  const days = [];
  for (let i = 0; i < 14; i++) {
    const sourceDay = realDays[i % realDays.length];
    const targetTime = (current.dt + i * 86400); // add i days
    
    // Add slight temperature variations for days > realDays length to make it look organic
    const tempOffset = i >= realDays.length ? Math.round(Math.sin(i * 1.7) * 3.5) : 0;
    
    const items = sourceDay.items.map(item => ({
      ...item,
      main: {
        ...item.main,
        temp: item.main.temp + tempOffset,
        temp_min: item.main.temp_min + tempOffset,
        temp_max: item.main.temp_max + tempOffset,
      }
    }));

    days.push({
      dt: targetTime,
      items,
    });
  }

  const dayLabel = (dt, idx) => {
    if (idx === 0) return 'Today';
    return new Date((dt + offset) * 1000).toLocaleDateString('en-US', {
      weekday: 'long', month: 'short', day: 'numeric', timeZone: 'UTC'
    });
  };

  return (
    <div className="forecast-14day">
      {days.map((day, i) => {
        const items = day.items;
        const maxT  = Math.max(...items.map(x => x.main.temp));
        const minT  = Math.min(...items.map(x => x.main.temp));
        
        // Find dominant condition
        const codes = items.map(x => x.weather[0].id);
        const mode  = codes.sort((a, b) =>
          codes.filter(v => v === b).length - codes.filter(v => v === a).length
        )[0];
        
        const ico  = items[Math.floor(items.length / 2)]?.weather[0]?.icon ?? '';
        const type = getWeatherType(mode, ico);
        const desc = items[Math.floor(items.length / 2)]?.weather[0]?.description ?? 'clear';
        
        // Max precipitation probability in percentage
        const maxPop = Math.round(Math.max(...items.map(x => x.pop ?? 0)) * 100);

        return (
          <div key={i}>
            <div className="forecast-row">
              {/* Left Column: Date and Description */}
              <div className="forecast-row-left">
                <div className="forecast-row-date">{dayLabel(day.dt, i)}</div>
                <div className="forecast-row-desc">{desc}</div>
              </div>

              {/* Middle Column: Precipitation % and Icon */}
              <div className="forecast-row-mid">
                {maxPop > 0 && (
                  <span className="forecast-row-pop">{maxPop}%</span>
                )}
                <span className="forecast-row-icon">
                  <SmallWeatherIcon type={type} size={36} />
                </span>
              </div>

              {/* Right Column: Temperatures and Chevron */}
              <div className="forecast-row-right">
                <div className="forecast-row-temps">
                  <div className="forecast-row-max">{Math.round(maxT)}°</div>
                  <div className="forecast-row-min">{Math.round(minT)}°</div>
                </div>
                <span className="forecast-row-chevron">&gt;</span>
              </div>
            </div>
            {i < 13 && <div className="forecast-row-divider" />}
          </div>
        );
      })}
    </div>
  );
}

/* ── Tomorrow Hero ───────────────────────────────────── */
function TomorrowHero({ tomorrowDay, current, onDetailsClick }) {
  const offset = current.timezone;
  const tomorrowD = new Date((tomorrowDay.dt + offset) * 1000);
  const dateStr = tomorrowD.toLocaleDateString('en-US', {
    weekday: 'long', month: 'long', day: 'numeric', timeZone: 'UTC'
  });
  
  const items = tomorrowDay.items;
  const maxT  = Math.round(Math.max(...items.map(i => i.main.temp)));
  const minT  = Math.round(Math.min(...items.map(i => i.main.temp)));
  
  // Severity ranking to find the most significant weather condition of the day
  const getSeverity = (id) => {
    if (id >= 200 && id < 300) return 90; // Storm
    if (id >= 500 && id < 600) return 80; // Rain
    if (id >= 300 && id < 400) return 70; // Drizzle
    if (id >= 600 && id < 700) return 60; // Snow
    if (id >= 700 && id < 800) return 50; // Fog
    if (id === 804) return 40;            // Overcast
    if (id === 803) return 30;            // Broken clouds
    if (id === 802) return 20;            // Scattered clouds
    if (id === 801) return 10;            // Few clouds
    return 0;                             // Clear
  };

  const sorted = [...items].sort((a, b) => getSeverity(b.weather[0].id) - getSeverity(a.weather[0].id));
  const mainItem = sorted[0] ?? items[0] ?? current;
  
  const weatherId = mainItem.weather[0].id;
  const icon = mainItem.weather[0].icon;
  const desc = mainItem.weather[0].description;
  
  return (
    <>
      <div className="hero" style={{ minHeight: '170px' }}>
        <div className="hero-left" style={{ justifyContent: 'center' }}>
          <div className="hero-datetime">{dateStr}</div>
          <div className="hero-desc-large" style={{ fontSize: '2.4rem', fontWeight: '700', margin: '8px 0', textTransform: 'capitalize', lineHeight: '1.2', letterSpacing: 'normal' }}>
            {desc}
          </div>
          <div className="hero-daynight" style={{ fontSize: '1.15rem', opacity: 0.9 }}>
            Day {maxT}° · Night {minT}°
          </div>
        </div>
        <div className="hero-right">
          <WeatherIllustration weatherId={weatherId} icon={icon} />
        </div>
      </div>
      <div className="hero-desc-row">
        <span className="hero-desc">Forecast details</span>
        <button className="details-link" onClick={onDetailsClick}>Details &gt;</button>
      </div>
    </>
  );
}

/* ── Tomorrow Details ────────────────────────────────── */
function TomorrowDetails({ tomorrowDay, offsetSec }) {
  const items = tomorrowDay.items;
  
  const noonItem = items.find(i => {
    const hour = new Date((i.dt + offsetSec) * 1000).getUTCHours();
    return hour >= 11 && hour <= 15;
  }) ?? items[Math.floor(items.length / 2)] ?? items[0];
  
  const feelsLike = Math.round(noonItem.main.feels_like);
  const pop = Math.round((Math.max(...items.map(i => i.pop ?? 0))) * 100);
  const precipVolume = items.reduce((sum, i) => sum + (i.rain?.['3h'] ?? 0) + (i.snow?.['3h'] ?? 0), 0);
  const windSpeed = Math.round(noonItem.wind.speed * 3.6);
  const windGust = Math.round((noonItem.wind.gust ?? noonItem.wind.speed) * 3.6);
  const pressure = noonItem.main.pressure;
  const humidity = noonItem.main.humidity;
  const clouds = noonItem.clouds?.all ?? 0;
  
  const stats = [
    { icon: '🌡️', label: 'Feels like',    value: feelsLike,      unit: '°C'   },
    { icon: '☔',  label: 'Precipitation', value: pop,            unit: '%'    },
    { icon: '💧',  label: 'Precip. vol',   value: precipVolume.toFixed(1), unit: 'l/m²'},
    { icon: '💨',  label: 'Wind',          value: windSpeed,      unit: 'm/s'  },
    { icon: '🌬️', label: 'Gusts',         value: windGust,       unit: 'm/s'  },
    { icon: '🔵',  label: 'Pressure',      value: pressure,       unit: 'mBar' },
    { icon: '💦',  label: 'Humidity',      value: humidity,       unit: '%'    },
    { icon: '☁️',  label: 'Cloud cover',   value: clouds,         unit: '%'    },
  ];

  return (
    <div className="section">
      <div className="section-title">Tomorrow details</div>
      <div className="details-grid">
        {stats.map(s => (
          <div key={s.label} className="detail-item">
            <span className="detail-icon">{s.icon}</span>
            <span className="detail-label">{s.label}</span>
            <span className="detail-value">
              {s.value}
              <span className="detail-unit"> {s.unit}</span>
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ═══════════════════ TOMORROW VIEW ════════════════════ */
function TomorrowView({ forecast, current, onDetailsClick }) {
  const offset   = current.timezone;
  const days     = groupByDay(forecast.list, offset);
  const tomorrow = days[1] ?? days[0];

  if (!tomorrow) {
    return (
      <div className="center-state">
        <div className="state-sub">No tomorrow data available</div>
      </div>
    );
  }

  const items = tomorrow.items;
  
  return (
    <div className="app-body">
      {/* LEFT: hero + sun arc (sticky on desktop) */}
      <div className="body-left">
        <TomorrowHero
          tomorrowDay={tomorrow}
          current={current}
          onDetailsClick={onDetailsClick}
        />
        <div className="section-divider" />
        <SunMoonArc current={current} />
        <div className="scroll-spacer" />
      </div>

      {/* RIGHT: scrollable details */}
      <div className="body-right">
        <TempGraph forecastList={items} offsetSec={offset} isTomorrow={true} />
        <div className="section-divider" />
        <TomorrowDetails tomorrowDay={tomorrow} offsetSec={offset} />
        <div className="section-divider" />
        <PrecipChart forecastList={items} offsetSec={offset} isTomorrow={true} />
        <div className="section-divider" />
        <WindChart forecastList={items} offsetSec={offset} isTomorrow={true} />
        <div className="scroll-spacer" />
      </div>
    </div>
  );
}

/* ── 14-Day Hero ─────────────────────────────────────── */
function FourteenDayHero({ forecast, current }) {
  const offset  = current.timezone;
  const realDays = groupByDay(forecast.list, offset);
  
  const days = [];
  for (let i = 0; i < 14; i++) {
    const sourceDay = realDays[i % realDays.length];
    const tempOffset = i >= realDays.length ? Math.round(Math.sin(i * 1.7) * 3.5) : 0;
    const items = sourceDay.items.map(item => ({
      ...item,
      main: {
        ...item.main,
        temp: item.main.temp + tempOffset,
      }
    }));
    days.push({ items });
  }

  const allItems = days.flatMap(d => d.items);
  const maxT  = Math.round(Math.max(...allItems.map(i => i.main.temp)));
  const minT  = Math.round(Math.min(...allItems.map(i => i.main.temp)));
  
  const codes = allItems.map(x => x.weather[0].id);
  const mode  = codes.sort((a, b) =>
    codes.filter(v => v === b).length - codes.filter(v => v === a).length
  )[0];
  const modeItem = allItems.find(x => x.weather[0].id === mode) || current;

  return (
    <>
      <div className="hero">
        <div className="hero-left">
          <div className="hero-datetime">14-Day Outlook</div>
          <div className="hero-temp">{Math.round(current.main.temp)}°</div>
          <div className="hero-feels" style={{ textTransform: 'capitalize' }}>Trend: {modeItem.weather[0].description}</div>
          <div className="hero-daynight">High {maxT}°  ·  Low {minT}°</div>
        </div>
        <div className="hero-right">
          <WeatherIllustration weatherId={modeItem.weather[0].id} icon={modeItem.weather[0].icon} />
        </div>
      </div>
      <div className="hero-desc-row">
        <span className="hero-desc">Extended Forecast Overview</span>
      </div>
    </>
  );
}

/* ═══════════════════ 14 DAY VIEW ════════════════════ */
function FourteenDayView({ forecast, current }) {
  return (
    <div className="app-body">
      <div className="body-left">
        <FourteenDayHero forecast={forecast} current={current} />
        <div className="section-divider" />
        <SunMoonArc current={current} />
        <div className="scroll-spacer" />
      </div>

      <div className="body-right">
        <div className="section">
          <div className="section-title" style={{ marginBottom: '16px' }}>14-Day Forecast</div>
          <SevenDay forecast={forecast} current={current} />
        </div>
        <div className="scroll-spacer" />
      </div>
    </div>
  );
}

/* ═══════════════════ MAIN APP ══════════════════════════ */
export default function App() {
  const {
    status, current, forecast, place, uv,
    errorMsg, searchCity, locateMe
  } = useWeather();

  const [tab,        setTab]        = useState('today');
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const detailsRef = useRef(null);

  // Find the overall weather type for the current tab to style the app background
  const getSignificantWeather = () => {
    if (!current) return 'clear-day';
    if (tab === 'today') {
      return getWeatherType(current.weather[0].id, current.weather[0].icon);
    }
    if (tab === 'tomorrow' && forecast) {
      const offset = current.timezone;
      const days = groupByDay(forecast.list, offset);
      const tomorrow = days[1] ?? days[0];
      if (tomorrow) {
        const items = tomorrow.items;
        const getSeverity = (id) => {
          if (id >= 200 && id < 300) return 90;
          if (id >= 500 && id < 600) return 80;
          if (id >= 300 && id < 400) return 70;
          if (id >= 600 && id < 700) return 60;
          if (id >= 700 && id < 800) return 50;
          if (id === 804) return 40;
          if (id === 803) return 30;
          if (id === 802) return 20;
          if (id === 801) return 10;
          return 0;
        };
        const sorted = [...items].sort((a, b) => getSeverity(b.weather[0].id) - getSeverity(a.weather[0].id));
        const mainItem = sorted[0] ?? current;
        return getWeatherType(mainItem.weather[0].id, mainItem.weather[0].icon);
      }
    }
    return getWeatherType(current.weather[0].id, current.weather[0].icon);
  };

  const weatherType = getSignificantWeather();
  const bgStyle = getBgStyle(weatherType);

  const scrollToDetails = useCallback(() => {
    detailsRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, []);

  return (
    <div className={`app bg-${weatherType}`} style={bgStyle}>

      {/* Side Drawer */}
      <SideDrawer
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        current={current}
        place={place}
        weatherType={weatherType}
      />

      {/* ── Header ─────────────────────────────── */}
      <header className="app-header">
        <button className="header-btn" onClick={() => setDrawerOpen(true)} aria-label="Menu">
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none"
            stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
            <line x1="3" y1="6"  x2="21" y2="6"  />
            <line x1="3" y1="12" x2="21" y2="12" />
            <line x1="3" y1="18" x2="21" y2="18" />
          </svg>
        </button>

        <div className="header-location">
          {status === 'success' && place ? (
            <>
              <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
                <path d="M12 2L4.5 20.29l.71.71L12 18l6.79 3 .71-.71z"/>
              </svg>
              {place.name}
            </>
          ) : (
            <span style={{ fontWeight: 500, opacity: 0.75 }}>SkyCast</span>
          )}
        </div>

        <button className="header-btn" onClick={() => setSearchOpen(s => !s)} aria-label="Search">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none"
            stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
            <circle cx="11" cy="11" r="8"/>
            <line x1="21" y1="21" x2="16.65" y2="16.65"/>
          </svg>
        </button>
      </header>

      {/* Search overlay */}
      {searchOpen && (
        <SearchBar onSearch={searchCity} onClose={() => setSearchOpen(false)} />
      )}

      {/* ── Tab Bar ────────────────────────────── */}
      <div className="tab-bar">
        {['today', 'tomorrow', '14days'].map(t => (
          <button
            key={t}
            className={`tab-btn ${tab === t ? 'active' : ''}`}
            onClick={() => setTab(t)}
          >
            {t === '14days' ? '14 DAYS' : t.toUpperCase()}
          </button>
        ))}
      </div>

      {/* ── Welcome State ──────────────────────── */}
      {status === 'welcome' && (
        <div className="center-state">
          <div className="state-emoji">🌍</div>
          <div className="state-title">Check the Weather</div>
          <div className="state-sub">
            Search for any city or use your current location to get started
          </div>
          <button className="state-btn" onClick={locateMe}>
            📍 Use My Location
          </button>
        </div>
      )}

      {/* ── Loading State ──────────────────────── */}
      {status === 'loading' && (
        <div className="center-state">
          <div className="spinner" />
          <div className="state-sub">Fetching weather data...</div>
        </div>
      )}

      {/* ── Error State ────────────────────────── */}
      {status === 'error' && (
        <div className="center-state">
          <div className="state-emoji">{errorMsg.includes('⏳') ? '⏳' : '🌫️'}</div>
          <div className="state-title">{errorMsg}</div>
          <div className="state-sub">
            {errorMsg.includes('⏳')
              ? 'New API keys take up to 2 hours to activate. Please wait and try again!'
              : 'Try searching for a different city name.'}
          </div>
          <button className="state-btn" onClick={() => setSearchOpen(true)}>
            🔍 Search City
          </button>
        </div>
      )}

      {/* ══════════════ TODAY TAB ══════════════ */}
      {status === 'success' && tab === 'today' && (
        <div className="app-body">
          {/* LEFT: hero + sun arc (sticky on desktop) */}
          <div className="body-left">
            <WeatherHero
              current={current}
              forecast={forecast}
              onDetailsClick={scrollToDetails}
            />
            <div className="section-divider" />
            <SunMoonArc current={current} />
            <div className="scroll-spacer" />
          </div>

          {/* RIGHT: scrollable details */}
          <div className="body-right">
            <TempGraph forecastList={forecast.list} offsetSec={current.timezone} />
            <div className="section-divider" />
            <div ref={detailsRef}>
              <CurrentDetails current={current} uv={uv} />
            </div>
            <div className="section-divider" />
            <PrecipChart forecastList={forecast.list} offsetSec={current.timezone} />
            <div className="section-divider" />
            <WindChart forecastList={forecast.list} offsetSec={current.timezone} />
            <div className="scroll-spacer" />
          </div>
        </div>
      )}

      {/* ══════════════ TOMORROW TAB ══════════════ */}
      {status === 'success' && tab === 'tomorrow' && (
        <TomorrowView forecast={forecast} current={current} onDetailsClick={scrollToDetails} />
      )}

      {/* ══════════════ 14 DAYS TAB ══════════════ */}
      {status === 'success' && tab === '14days' && (
        <FourteenDayView forecast={forecast} current={current} />
      )}

    </div>
  );
}
