import { fmtHour, getWeatherType } from '../utils/weatherApi';
import { SmallWeatherIcon } from './WeatherIllustration';


function smoothPath(pts) {
  if (pts.length < 2) return '';
  let d = `M ${pts[0].x} ${pts[0].y}`;
  for (let i = 1; i < pts.length; i++) {
    const p = pts[i - 1], c = pts[i];
    const cx = (c.x - p.x) / 2;
    d += ` C ${p.x + cx} ${p.y}, ${c.x - cx} ${c.y}, ${c.x} ${c.y}`;
  }
  return d;
}

export default function TempGraph({ forecastList, offsetSec, isTomorrow = false }) {
  const items = forecastList.slice(0, 9);
  if (!items.length) return null;

  const temps   = items.map(i => i.main.temp);
  const minT    = Math.min(...temps) - 3;
  const maxT    = Math.max(...temps) + 3;
  const range   = maxT - minT || 1;
  const W       = 360, H = 90, PL = 12, PR = 12, PT = 28, PB = 8;
  const iW      = W - PL - PR;

  const px = (i) => PL + (i / (items.length - 1)) * iW;
  const py = (t) => PT + ((maxT - t) / range) * (H - PT - PB);

  const pts  = items.map((item, i) => ({ x: px(i), y: py(item.main.temp), t: Math.round(item.main.temp) }));
  const line = smoothPath(pts);
  const area = `${line} L ${pts[pts.length - 1].x} ${H + 10} L ${pts[0].x} ${H + 10} Z`;

  return (
    <div className="section temp-graph-section">
      {/* SVG wave */}
      <svg viewBox={`0 0 ${W} ${H + 10}`} style={{ width:'100%', display:'block', overflow:'visible' }}>
        <defs>
          <linearGradient id="tGrad" x1="0" x2="0" y1="0" y2="1">
            <stop offset="0%"   stopColor="rgba(130,196,255,0.38)" />
            <stop offset="100%" stopColor="rgba(130,196,255,0)"    />
          </linearGradient>
        </defs>
        <path d={area} fill="url(#tGrad)" />
        <path d={line} fill="none" stroke="rgba(255,255,255,0.9)" strokeWidth="2.5"
          strokeLinecap="round" strokeLinejoin="round" />
        <g>
          {pts.map((p, i) => (
            <g key={i}>
              <circle cx={p.x} cy={p.y} r="4" fill="white" opacity="0.9" />
              <text x={p.x} y={p.y - 10} textAnchor="middle"
                fill="white" fontSize="11.5" fontWeight="700" fontFamily="Outfit,sans-serif">
                {p.t}°
              </text>
            </g>
          ))}
        </g>
      </svg>

      {/* Hourly icon strip */}
      <div className="hourly-strip" style={{ marginTop: 6 }}>
        {items.map((item, i) => {
          const type = getWeatherType(item.weather[0].id, item.weather[0].icon);
          const time = (i === 0 && !isTomorrow) ? 'Now' : fmtHour(item.dt, offsetSec);
          const pop  = Math.round((item.pop ?? 0) * 100);
          return (
            <div key={item.dt} className={`hour-col ${i === 0 && !isTomorrow ? 'hour-col--now' : ''}`}>
              {pop > 0 ? (
                <span className="hour-pop" style={{ fontSize: 10, fontWeight: 700, color: '#00E5FF', marginBottom: 2 }}>
                  {pop}%
                </span>
              ) : (
                <span className="hour-pop-spacer" style={{ height: 14, display: 'block' }} />
              )}
              <SmallWeatherIcon type={type} size={32} />
              <span className="hour-time" style={{ marginTop: 2 }}>{time}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
