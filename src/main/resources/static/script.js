const $ = id => document.getElementById(id);
let forecast = null;
let unit = 'C';
let activeRequest = null;
let lastCity = 'Mequon';
const formatTemperature = value => `${new Intl.NumberFormat('en-US', { maximumFractionDigits: 1 }).format(unit === 'F' ? value * 9 / 5 + 32 : value)}°`;
function iconFor(condition) {
  const text = condition.toLowerCase();
  if (/thunder|storm/.test(text)) return 'storm';
  if (/snow|sleet|ice|blizzard|freezing/.test(text)) return 'snow';
  if (/rain|drizzle|shower/.test(text)) return 'rain';
  if (/fog|mist|haze/.test(text)) return 'fog';
  if (/partly|patchy/.test(text)) return 'partly-cloudy';
  if (/cloud|overcast/.test(text)) return 'cloudy';
  if (/sun/.test(text)) return 'sunny';
  if (/clear/.test(text)) return 'clear';
  return 'unknown';
}
function parseDate(value) {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) throw new Error('Invalid forecast date');
  const date = new Date(`${value}T12:00:00Z`);
  if (!Number.isFinite(date.getTime()) || date.toISOString().slice(0, 10) !== value) throw new Error('Invalid forecast date');
  return date;
}
function validate(data) {
  const current = data?.weatherResponse;
  if (!current || typeof current.city !== 'string' || !current.city.trim() || typeof current.condition !== 'string' || !Number.isFinite(current.temperature) || !Array.isArray(data.dayTemp) || !data.dayTemp.length) throw new Error('Invalid forecast response');
  const dates = new Set();
  for (const day of data.dayTemp) {
    parseDate(day.date);
    if (dates.has(day.date) || ![day.minTemp, day.avgTemp, day.maxTemp].every(Number.isFinite) || day.minTemp > day.avgTemp || day.avgTemp > day.maxTemp) throw new Error('Invalid daily temperatures');
    dates.add(day.date);
  }
  return { weatherResponse: current, dayTemp: [...data.dayTemp].sort((a,b) => a.date.localeCompare(b.date)).slice(0,7) };
}
function render() {
  if (!forecast) return;
  const current = forecast.weatherResponse;
  $('location').textContent = current.city;
  $('region').textContent = [current.region, current.country].filter(value => typeof value === 'string' && value.trim()).join(', ');
  $('temperature').replaceChildren(document.createTextNode(formatTemperature(current.temperature)));
  const suffix = document.createElement('span');
  suffix.className = 'unit'; suffix.textContent = unit;
  $('temperature').append(suffix);
  $('temperature').setAttribute('aria-label', `${formatTemperature(current.temperature)} ${unit === 'C' ? 'Celsius' : 'Fahrenheit'}`);
  $('condition').textContent = current.condition;
  $('current-icon').src = `images/${iconFor(current.condition)}.svg`;
  const days = forecast.dayTemp;
  const low = Math.min(...days.map(day => day.minTemp));
  const high = Math.max(...days.map(day => day.maxTemp));
  const span = high - low || 1;
  $('forecast-list').replaceChildren();
  for (const day of days) {
    const date = parseDate(day.date);
    const card = document.createElement('article'); card.className = 'day';
    const heading = document.createElement('h3'); heading.textContent = new Intl.DateTimeFormat('en-US', {weekday:'short',timeZone:'UTC'}).format(date);
    const label = document.createElement('p'); label.className = 'date'; label.textContent = new Intl.DateTimeFormat('en-US', {month:'short',day:'numeric',timeZone:'UTC'}).format(date);
    const track = document.createElement('div'); track.className = 'range-track'; track.setAttribute('aria-hidden','true');
    const fill = document.createElement('div'); fill.className = 'range-fill'; fill.style.bottom = `${(day.minTemp-low)/span*100}%`; fill.style.height = `${(day.maxTemp-day.minTemp)/span*100}%`; track.append(fill);
    const values = document.createElement('div'); values.className = 'day-values';
    const min = document.createElement('span'); min.className = 'low'; min.textContent = formatTemperature(day.minTemp); min.setAttribute('aria-label', `Low ${formatTemperature(day.minTemp)} ${unit}`);
    const max = document.createElement('span'); max.textContent = formatTemperature(day.maxTemp); max.setAttribute('aria-label', `High ${formatTemperature(day.maxTemp)} ${unit}`); values.append(min,max);
    const avg = document.createElement('p'); avg.className = 'avg'; avg.textContent = `Avg ${formatTemperature(day.avgTemp)}${unit}`;
    card.append(heading,label,track,values,avg); $('forecast-list').append(card);
  }
  $('forecast-heading').textContent = days.length === 7 ? 'The week in temperatures' : `${days.length}-day temperature outlook`;
}
async function loadWeather(city) {
  city = city.trim();
  if (!city) { $('city').focus(); return; }
  lastCity = city;
  activeRequest?.abort();
  const controller = new AbortController(); activeRequest = controller;
  let timedOut = false;
  const timeout = setTimeout(() => { timedOut = true; controller.abort(); }, 15000);
  $('weather').setAttribute('aria-busy','true'); $('error').hidden = true;
  $('status').textContent = `Getting the forecast for ${city}…`;
  try {
    const query = new URLSearchParams({city, days:'7'});
    const response = await fetch(`/weather/forecast?${query}`, {signal:controller.signal, headers:{Accept:'application/json'}, cache:'no-store'});
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const next = validate(await response.json());
    if (activeRequest !== controller) return;
    forecast = next; render();
    $('status').textContent = `Forecast loaded for ${forecast.weatherResponse.city}. Temperatures in ${unit === 'C' ? 'Celsius' : 'Fahrenheit'}.`;
    $('updated').textContent = `Fetched at ${new Intl.DateTimeFormat(undefined,{hour:'numeric',minute:'2-digit'}).format(new Date())}`;
  } catch (error) {
    if (activeRequest !== controller) return;
    if (error.name === 'AbortError' && !timedOut) return;
    $('error-message').textContent = timedOut ? 'The weather service took too long. Please try again.' : 'We couldn’t load this forecast. Check the city name and make sure your weather service is running.';
    $('error').hidden = false;
    $('status').textContent = forecast ? `Showing the previous forecast for ${forecast.weatherResponse.city}.` : 'No forecast available yet.';
  } finally {
    clearTimeout(timeout);
    if (activeRequest === controller) $('weather').setAttribute('aria-busy','false');
  }
}
$('search-form').addEventListener('submit', event => {event.preventDefault(); loadWeather($('city').value);});
$('retry').addEventListener('click', () => loadWeather(lastCity));
document.querySelectorAll('[data-unit]').forEach(button => button.addEventListener('click', () => {
  unit = button.dataset.unit;
  document.querySelectorAll('[data-unit]').forEach(item => item.setAttribute('aria-pressed', String(item.dataset.unit === unit)));
  render();
  if (forecast && activeRequest && $('weather').getAttribute('aria-busy') !== 'true' && $('error').hidden) $('status').textContent = `Forecast loaded for ${forecast.weatherResponse.city}. Temperatures in ${unit === 'C' ? 'Celsius' : 'Fahrenheit'}.`;
}));
loadWeather(lastCity);
