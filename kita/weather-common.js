// index.html / weekly.html / chart.html で共通に使う設定と関数
const KITAMOTO = { lat: 36.0333, lon: 139.5333 };
const DAY_NAMES = ['日', '月', '火', '水', '木', '金', '土'];

// 天気コード（WMO）→ アイコンと日本語名
function getWeather(code, isDay = true) {
  if (code === 0) return { icon: isDay ? '☀️' : '🌙', text: '快晴' };
  if (code === 1) return { icon: isDay ? '🌤️' : '🌙', text: '晴れ' };
  if (code === 2) return { icon: isDay ? '⛅' : '☁️', text: '晴れ時々曇り' };
  if (code === 3) return { icon: '☁️', text: '曇り' };
  if (code === 45 || code === 48) return { icon: '🌫️', text: '霧' };
  if (code >= 51 && code <= 55) return { icon: '🌦️', text: '霧雨' };
  if (code === 56 || code === 57) return { icon: '🌧️', text: '凍る霧雨' };
  if (code >= 61 && code <= 65) return { icon: '☔', text: '雨' };
  if (code === 66 || code === 67) return { icon: '🌧️', text: '凍る雨' };
  if (code >= 71 && code <= 77) return { icon: '❄️', text: '雪' };
  if (code >= 80 && code <= 82) return { icon: '🌧️', text: 'にわか雨' };
  if (code === 85 || code === 86) return { icon: '🌨️', text: 'にわか雪' };
  if (code >= 95) return { icon: '⛈️', text: '雷雨' };
  return { icon: '❓', text: '不明' };
}

// Open-Meteo から取得（HTTPエラーや15秒の無応答は失敗として扱う）
async function fetchForecast(params) {
  const url = `https://api.open-meteo.com/v1/forecast?latitude=${KITAMOTO.lat}&longitude=${KITAMOTO.lon}&${params}&timezone=Asia%2FTokyo`;
  return fetchJson(url);
}

async function fetchJson(url) {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), 15000);
  try {
    const res = await fetch(url, { signal: ctrl.signal });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return await res.json();
  } finally {
    clearTimeout(timer);
  }
}

// 現在の「時」の先頭（分秒切り捨て）
function startOfHour(date = new Date()) {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate(), date.getHours()).getTime();
}

// 時間帯の文字色
function hourColor(hour) {
  if (hour >= 6 && hour < 12) return '#0369a1';
  if (hour >= 12 && hour < 18) return '#c2410c';
  return '#6d28d9';
}
