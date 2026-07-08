import { useState, useCallback } from 'react';
import { geocodeCity, reverseGeocode, fetchCurrent, fetchForecast, fetchUV } from '../utils/weatherApi';

export function useWeather() {
  const [status,   setStatus]   = useState('welcome');
  const [current,  setCurrent]  = useState(null);
  const [forecast, setForecast] = useState(null);
  const [place,    setPlace]    = useState(null);
  const [uv,       setUv]       = useState(null);
  const [errorMsg, setErrorMsg] = useState('');

  const loadCoords = useCallback(async (lat, lon, placeName = null) => {
    setStatus('loading');
    try {
      const [cur, fcast, uvVal, geo] = await Promise.all([
        fetchCurrent(lat, lon),
        fetchForecast(lat, lon),
        fetchUV(lat, lon),
        placeName ? Promise.resolve(null) : reverseGeocode(lat, lon),
      ]);
      const p = placeName
        ? { name: placeName, state: '', country: cur.sys?.country ?? '' }
        : { name: geo?.name ?? cur.name, state: geo?.state ?? '', country: geo?.country ?? '' };
      setCurrent(cur);
      setForecast(fcast);
      setPlace(p);
      setUv(uvVal);
      setStatus('success');
    } catch (err) {
      setErrorMsg(err.message === '401' ? 'API Key Activating... ⏳' : 'City not found');
      setStatus('error');
    }
  }, []);

  const searchCity = useCallback(async (query) => {
    if (!query.trim()) return;
    setStatus('loading');
    try {
      const results = await geocodeCity(query);
      if (!results.length) { setErrorMsg('City not found'); setStatus('error'); return; }
      const r = results[0];
      await loadCoords(r.lat, r.lon, r.name);
      setPlace(p => p ? { ...p, state: r.state ?? '', country: r.country ?? '' } : p);
    } catch (err) {
      setErrorMsg(err.message === '401' ? 'API Key Activating... ⏳' : 'City not found');
      setStatus('error');
    }
  }, [loadCoords]);

  const locateMe = useCallback(() => {
    if (!navigator.geolocation) { alert('Geolocation not supported.'); return; }
    setStatus('loading');
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => loadCoords(coords.latitude, coords.longitude),
      () => { setStatus('welcome'); alert('Could not get location. Search manually.'); },
      { timeout: 10000 }
    );
  }, [loadCoords]);

  return { status, current, forecast, place, uv, errorMsg, searchCity, locateMe };
}
