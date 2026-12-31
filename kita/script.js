// ===== 設定 =====
const HOURS_TO_SHOW = 16;          // 1時間ごとの予報の表示数
const STRONG_WIND = 5;             // 強風マークを出す風速 (m/s)
const UMBRELLA_MM = 0.5;           // 「次に傘が必要」と判定する1時間の降水量 (mm)
const WEATHER_INTERVAL = 10 * 60 * 1000;
const NEWS_INTERVAL = 30 * 60 * 1000;
const NEWS_MAX_AGE = 24 * 60 * 60 * 1000; // これより古い記事は表示しない

// 上から順に試し、新しい記事が取れたものを使う
const NEWS_SOURCES = [
  { name: 'NHKニュース', url: 'https://news.web.nhk/n-data/conf/na/rss/cat0.xml' },
  { name: 'Yahoo!ニュース', url: 'https://news.yahoo.co.jp/rss/topics/top-picks.xml' }
];

const $ = (id) => document.getElementById(id);

// ===== 背景（1時間ごとに変更） =====
function updateBackground() {
  const url = `https://picsum.photos/2048/2048?random=${Date.now()}`;
  const img = new Image();
  // 読み込みが終わってから差し替える（失敗時は今の背景のまま）
  img.onload = () => { $('bg-container').style.backgroundImage = `url('${img.src}')`; };
  img.src = url;
}

// ===== 時計・祝日・今日は何の日 =====
let holidaysMap = {};
let shownDate = '';
let shownHour = -1;

async function fetchHolidays() {
  try {
    holidaysMap = await fetchJson('https://holidays-jp.github.io/api/v1/date.json');
  } catch (e) {
    console.warn('祝日データを取得できませんでした:', e);
  }
}

function dateKey(d) {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

function showLabel(el, text) {
  el.textContent = text || '';
  el.hidden = !text;
  requestFit();
}

function updateClock() {
  const now = new Date();
  const hour = now.getHours();
  const time = `${hour}:${String(now.getMinutes()).padStart(2, '0')}`;
  if ($('clock').textContent !== time) $('clock').textContent = time;

  if (hour !== shownHour) {
    shownHour = hour;
    $('clock').style.color = hourColor(hour);
    if (lastForecast) renderWeather(lastForecast); // 過ぎた時間を予報から消す
  }

  // 日付が変わったときだけ実行
  const key = dateKey(now);
  if (key !== shownDate) {
    shownDate = key;
    $('date').textContent = `${key.replaceAll('-', '/')} (${DAY_NAMES[now.getDay()]})`;
    showLabel($('anniversary'), '');
    fetchHolidays().then(() => {
      showLabel($('holiday'), holidaysMap[key]);
      return updateAnniversary(now);
    });
  }
}

// Wikipedia「○月○日」の「記念日・年中行事」から1件表示
async function updateAnniversary(now) {
  const key = dateKey(now);
  const api = 'https://ja.wikipedia.org/w/api.php?action=parse&format=json&formatversion=2&origin=*' +
    `&page=${encodeURIComponent(`${now.getMonth() + 1}月${now.getDate()}日`)}`;
  try {
    const { parse } = await fetchJson(`${api}&prop=sections`);
    const section = parse.sections.find(s => s.line.includes('記念日'));
    if (!section) return;
    const body = await fetchJson(`${api}&prop=text&section=${section.index}`);
    const doc = new DOMParser().parseFromString(body.parse.text, 'text/html');
    doc.querySelectorAll('sup, style, dl, li ul').forEach(e => e.remove());
    const names = [...doc.querySelectorAll('.mw-parser-output > ul > li')]
      .map(li => li.textContent.trim().split(/[（(\n]/)[0].trim())
      .filter(n => n.length >= 2 && n.length <= 20 && n !== holidaysMap[key]);
    const name = names.find(n => /(の日|記念日|デー)$/.test(n)) || names[0];
    if (key === shownDate) showLabel($('anniversary'), name);
  } catch (e) {
    console.warn('今日は何の日を取得できませんでした:', e);
  }
}

// ===== 天気 =====
let lastForecast = null;  // 最後に取得できたデータ
let lastUpdated = null;
let weatherChart = null;
let weatherLoading = false;

function tempClass(temp) {
  if (temp <= 8) return 'temp-cold';
  if (temp >= 18) return 'temp-hot';
  return '';
}

function setTemp(id, temp) {
  $(id).textContent = `${temp}°C`;
  $(id).className = `value ${tempClass(temp)}`;
}

async function fetchWeather() {
  if (weatherLoading) return;
  weatherLoading = true;
  $('retry-button').disabled = true;
  try {
    const data = await fetchForecast(
      'current=temperature_2m,weather_code,wind_speed_10m,is_day' +
      '&daily=temperature_2m_max,temperature_2m_min' +
      '&hourly=temperature_2m,precipitation_probability,precipitation,weather_code,wind_speed_10m,is_day' +
      '&wind_speed_unit=ms');
    renderWeather(data);
    lastForecast = data;
    lastUpdated = new Date();
    showStatus(false);
  } catch (e) {
    console.error('天気を取得できませんでした:', e);
    showStatus(true); // 前回の予報は消さずに残す
  } finally {
    weatherLoading = false;
    $('retry-button').disabled = false;
  }
}

function showStatus(failed) {
  const time = lastUpdated &&
    `${lastUpdated.getMonth() + 1}/${lastUpdated.getDate()} ${lastUpdated.getHours()}:${String(lastUpdated.getMinutes()).padStart(2, '0')}`;
  const el = $('update-status');
  el.classList.toggle('is-error', failed);
  $('retry-button').hidden = !failed;
  requestFit();
  if (!failed) {
    el.textContent = `最終更新 ${time}`;
  } else if (time) {
    el.textContent = `更新できませんでした（${time} 時点の予報）`;
  } else {
    el.textContent = '天気を取得できませんでした';
    $('hourly-container').innerHTML = '<div class="loading is-error">天気を取得できませんでした。通信状態を確認してください。</div>';
    $('rain-info').textContent = '降水情報を表示できません';
  }
}

function renderWeather(data) {
  const now = new Date();
  const currentHour = startOfHour(now);

  // サマリー
  const day = Math.max(0, data.daily.time.indexOf(dateKey(now)));
  const maxTemp = data.daily.temperature_2m_max[day];
  setTemp('current-temp', data.current.temperature_2m);
  setTemp('max-temp', maxTemp);
  setTemp('min-temp', data.daily.temperature_2m_min[day]);
  $('current-wind').hidden = data.current.wind_speed_10m < STRONG_WIND;

  let remark = '';
  if (maxTemp >= 35) remark = '（猛暑日 🔥）';
  else if (maxTemp >= 30) remark = '（真夏日）';
  else if (maxTemp >= 25) remark = '（夏日）';
  else if (maxTemp < 0) remark = '（真冬日 ❄️）';
  const w = getWeather(data.current.weather_code, data.current.is_day === 1);
  $('weather-summary').textContent = `${w.icon} ${w.text}${remark}`;

  // 現在の時刻以降だけを取り出す
  const h = data.hourly;
  const upcoming = h.time.map((t, i) => ({
    date: new Date(t),
    temp: h.temperature_2m[i],
    prob: h.precipitation_probability[i],
    precip: h.precipitation[i],
    code: h.weather_code[i],
    wind: h.wind_speed_10m[i],
    isDay: h.is_day[i] === 1
  })).filter(x => x.date.getTime() >= currentHour && x.temp !== null);

  renderHourly(upcoming.slice(0, HOURS_TO_SHOW), currentHour);
  renderRain(upcoming, now);
  renderChart(upcoming.slice(0, 12));
  requestFit();
}

function renderHourly(items, currentHour) {
  const container = $('hourly-container');
  if (items.length === 0) {
    container.innerHTML = '<div class="loading">表示できるデータがありません</div>';
    return;
  }
  const temps = items.map(x => x.temp);
  const max = Math.max(...temps);
  const min = Math.min(...temps);

  container.innerHTML = items.map(x => {
    const hour = x.date.getHours();
    const zone = hour >= 6 && hour < 12 ? 'morning' : hour >= 12 && hour < 18 ? 'afternoon' : 'night';
    const peak = x.temp === max ? 'max' : x.temp === min ? 'min' : '';
    const heavy = x.precip > 1.5;
    const weather = getWeather(x.code, x.isDay);
    return `
      <div class="hourly-item hourly-${zone} ${peak ? `${peak}-peak` : ''}">
        ${peak ? `<span class="peak-badge">${peak === 'max' ? '最高' : '最低'}</span>` : ''}
        <div class="hourly-time">${x.date.getTime() === currentHour ? '現在' : `${hour}:00`}</div>
        <div class="hourly-icon" role="img" aria-label="${weather.text}">${weather.icon}</div>
        <div class="hourly-temp ${tempClass(x.temp)}">${x.temp}°C</div>
        <div class="hourly-precip ${heavy ? 'heavy-precip' : ''}">
          <span class="prob">${x.prob ?? '--'}%</span>
          <span class="mm">${x.precip}mm${heavy ? '☔' : ''}</span>
        </div>
        <div class="hourly-wind">${x.wind >= STRONG_WIND ? '<span class="wind-stamp">強風🌬️</span>' : ''}</div>
      </div>`;
  }).join('');
}

function renderRain(upcoming, now) {
  const next = upcoming.find(x => x.date > now && x.precip >= UMBRELLA_MM);
  if (next) {
    const d = next.date;
    $('rain-info').innerHTML = `☔ 次に傘が必要になるのは、<strong>${d.getMonth() + 1}/${d.getDate()}(${DAY_NAMES[d.getDay()]}) の ${d.getHours()}時頃</strong> です。`;
  } else {
    $('rain-info').textContent = '今後1週間、傘が必要な雨の予報はありません。';
  }
}

function renderChart(items) {
  if (typeof Chart === 'undefined') return; // グラフ部品が読めなくても他は表示する
  const hours = items.map(x => x.date.getHours());
  const labels = hours.map(x => `${x}時`);
  const temps = items.map(x => x.temp);
  const probs = items.map(x => x.prob);
  const tempMin = Math.floor(Math.min(...temps) / 5) * 5;
  const tempMax = Math.max(tempMin + 5, Math.ceil(Math.max(...temps) / 5) * 5);

  if (weatherChart) {
    weatherChart.data.labels = labels;
    weatherChart.data.datasets[0].data = temps;
    weatherChart.data.datasets[1].data = probs;
    weatherChart.options.scales.x.ticks.color = hours.map(hourColor);
    weatherChart.options.scales.yTemp.min = tempMin;
    weatherChart.options.scales.yTemp.max = tempMax;
    weatherChart.update('none');
    return;
  }

  weatherChart = new Chart($('weather-chart'), {
    type: 'line',
    data: {
      labels,
      datasets: [
        { label: '温度 (°C)', data: temps, borderColor: '#dc2626', borderWidth: 3, pointRadius: 0, yAxisID: 'yTemp', tension: 0.4 },
        { label: '降水確率 (%)', data: probs, borderColor: '#2563eb', backgroundColor: 'rgba(37, 99, 235, 0.12)', borderWidth: 3, pointRadius: 0, yAxisID: 'yPrecip', tension: 0.4, fill: true }
      ]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      animation: false,
      events: [], // タップは詳細ページへの移動に使う
      plugins: { legend: { labels: { color: '#064e3b', boxWidth: 14, boxHeight: 3, font: { size: 13, weight: 'bold' } } } },
      scales: {
        x: { ticks: { color: hours.map(hourColor), font: { size: 13, weight: 'bold' }, maxRotation: 0 }, grid: { display: false } },
        yTemp: { position: 'left', min: tempMin, max: tempMax, ticks: { color: '#b91c1c', font: { size: 13 }, maxTicksLimit: 4 } },
        yPrecip: { position: 'right', min: 0, max: 100, ticks: { color: '#1d4ed8', font: { size: 13 }, stepSize: 50 }, grid: { display: false } }
      }
    }
  });
}

// ===== ニュース・話題のタグ =====
let newsShown = false;
let newsUpdated = 0;

async function fetchFeed(source) {
  const data = await fetchJson(`https://api.rss2json.com/v1/api.json?rss_url=${encodeURIComponent(source.url)}`);
  if (data.status !== 'ok') throw new Error(data.message || 'RSSエラー');
  // pubDate は UTC の "YYYY-MM-DD HH:mm:ss"
  const items = data.items.filter(i =>
    Date.now() - new Date(`${i.pubDate.replace(' ', 'T')}Z`).getTime() < NEWS_MAX_AGE);
  return { name: source.name, titles: items.map(i => i.title) };
}

async function fetchNews() {
  newsUpdated = Date.now();
  const results = await Promise.allSettled(NEWS_SOURCES.map(fetchFeed));
  results.filter(r => r.status === 'rejected').forEach(r => console.warn('ニュース取得エラー:', r.reason));
  const feeds = results.filter(r => r.status === 'fulfilled' && r.value.titles.length > 0).map(r => r.value);

  if (feeds.length > 0) {
    $('news-ticker-content').textContent = `📺 ${feeds[0].name}： ${feeds[0].titles.slice(0, 10).join('　　◆　　')}`;
    renderTags(feeds.flatMap(f => f.titles));
    newsShown = true;
  } else if (!newsShown || results.some(r => r.status === 'fulfilled')) {
    // 取得できたが全部古い場合も、古い記事は出さない
    $('news-ticker-content').textContent = '最新のニュースを取得できませんでした。しばらくすると自動で再取得します。';
    $('trending-tags').textContent = '';
  }
}

function extractTags(titles) {
  const stopWords = ['動画', '写真', '速報', '詳報', 'ライブ', '詳細', '更新', '解説', '発表', 'NHK'];
  const particleEnd = /(について|による|により|から|まで|など|する|した|なる|れる|られる|[はにをがのでとへも])$/;
  const ok = (w, max) => w.length >= 2 && w.length <= max &&
    !stopWords.some(s => w === s) && !w.includes('速報') && !/^[\d.,]+$/.test(w);
  const tags = [];
  titles.forEach(title => {
    // 「」や【】の中の言葉を優先
    for (const m of title.matchAll(/[【「『](.+?)[】」』]/g)) {
      if (ok(m[1].trim(), 12)) tags.push(m[1].trim());
    }
    title.split(/[\s　、。！？!?・：；()（）「」【】『』]/).forEach(w => {
      const word = w.replace(/^[…ー〜]+|[…〜]+$/g, '');
      if (ok(word, 8) && !particleEnd.test(word)) tags.push(word);
    });
  });
  return [...new Set(tags)].slice(0, 15);
}

function renderTags(titles) {
  $('trending-tags').replaceChildren(...extractTags(titles).map(tag => {
    const a = document.createElement('a');
    a.className = 'tag-card';
    a.href = `https://x.com/search?q=${encodeURIComponent(tag)}`;
    a.target = '_blank';
    a.rel = 'noopener';
    a.textContent = `#${tag}`;
    return a;
  }));
}

// ===== ニュースの速さ（右ほど速い。次回も同じ速さで表示） =====
function setupSpeedSlider() {
  const slider = $('speed-slider');
  const total = Number(slider.min) + Number(slider.max);
  try {
    slider.value = localStorage.getItem('kita-news-speed') || slider.value;
  } catch (e) { /* 保存が使えない環境では初期値のまま */ }
  const apply = () => document.documentElement.style.setProperty('--ticker-duration', `${total - slider.value}s`);
  slider.addEventListener('input', apply);
  slider.addEventListener('change', () => {
    try { localStorage.setItem('kita-news-speed', slider.value); } catch (e) { /* 同上 */ }
  });
  apply();
}

// ===== 画面の高さに合わせる =====
// アドレスバーなどで表示領域が低いときは、1画面に収まるまで全体を少しずつ縮める
const MIN_FONT_SIZE = 11;

function fitToScreen() {
  const root = document.documentElement;
  root.style.fontSize = '';
  if (window.innerWidth < 600) return; // スマホは縦スクロール
  const app = $('app-container');
  let size = parseFloat(getComputedStyle(root).fontSize);
  while (app.offsetHeight > window.innerHeight && size > MIN_FONT_SIZE) {
    size -= 0.5;
    root.style.fontSize = `${size}px`;
  }
}

let fitTimer = 0;
function requestFit() {
  clearTimeout(fitTimer);
  fitTimer = setTimeout(fitToScreen, 100);
}
window.addEventListener('resize', requestFit);
document.fonts?.ready.then(requestFit);

// ===== 起動 =====
setupSpeedSlider();
updateBackground();
updateClock();
fetchWeather();
fetchNews();
$('retry-button').addEventListener('click', fetchWeather);

setInterval(updateClock, 1000);
setInterval(updateBackground, 60 * 60 * 1000);
setInterval(fetchWeather, WEATHER_INTERVAL);
setInterval(fetchNews, NEWS_INTERVAL);

// タブレットのスリープから戻ったら、古くなった情報をすぐ取り直す
document.addEventListener('visibilitychange', () => {
  if (document.hidden) return;
  updateClock();
  if (!lastUpdated || Date.now() - lastUpdated > WEATHER_INTERVAL) fetchWeather();
  if (Date.now() - newsUpdated > NEWS_INTERVAL) fetchNews();
});
