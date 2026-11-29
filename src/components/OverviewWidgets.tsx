import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ChevronLeft, ChevronRight, Cloud, CloudDrizzle, CloudLightning, CloudRain, CloudSun, LocateFixed, RefreshCw, Sun } from "lucide-react";
import { Avatar } from "./Navigation";
import { useStore } from "../data/store";
import { FloatingWidget } from "./FloatingWidget";
import { StudyAudioPlayer } from "./StudyAudioPlayer";
import { StudyTimer } from "./StudyTimer";
import { LearningCharacters } from "./LearningCharacters";

type Forecast = {
  current: { temperature_2m: number; weather_code: number };
  daily: { time: string[]; temperature_2m_max: number[]; weather_code: number[] };
};

function weatherLabel(code: number) {
  if (code === 0) return "Clear sky";
  if (code <= 3) return "Partly cloudy";
  if (code <= 48) return "Cloudy or foggy";
  if (code <= 67) return "Rain";
  if (code <= 77) return "Snow";
  if (code <= 82) return "Rain showers";
  if (code <= 86) return "Snow showers";
  return "Thunderstorm";
}

function WeatherIcon({ code }: { code: number }) {
  if (code === 0) return <Sun aria-hidden="true" />;
  if (code <= 3) return <CloudSun aria-hidden="true" />;
  if (code <= 48) return <Cloud aria-hidden="true" />;
  if (code <= 67) return <CloudRain aria-hidden="true" />;
  if (code <= 82) return <CloudDrizzle aria-hidden="true" />;
  return <CloudLightning aria-hidden="true" />;
}

function CalendarCard() {
  const [today] = useState(() => new Date());
  const [month, setMonth] = useState(() => new Date(today.getFullYear(), today.getMonth(), 1));
  const [selected, setSelected] = useState(() => new Date(today.getFullYear(), today.getMonth(), today.getDate()));
  const firstWeekday = new Date(month.getFullYear(), month.getMonth(), 1).getDay();
  const days = new Date(month.getFullYear(), month.getMonth() + 1, 0).getDate();
  const monthLabel = new Intl.DateTimeFormat("en", { month: "long", year: "numeric" }).format(month);
  const dateLabel = new Intl.DateTimeFormat("en", { weekday: "long", day: "numeric", month: "long", year: "numeric" }).format(selected);
  const moveMonth = (offset: number) => setMonth(new Date(month.getFullYear(), month.getMonth() + offset, 1));
  return (
    <section className="overview-calendar panel" aria-label="Calendar">
      <div className="overview-calendar-head">
        <h2>{monthLabel}</h2>
        <div>
          <button type="button" onClick={() => moveMonth(-1)} aria-label="Previous month"><ChevronLeft size={18} /></button>
          <button type="button" onClick={() => moveMonth(1)} aria-label="Next month"><ChevronRight size={18} /></button>
        </div>
      </div>
      <div className="overview-calendar-grid" role="group" aria-label={monthLabel}>
        {["S", "M", "T", "W", "T", "F", "S"].map((day, index) => <span className="calendar-weekday" key={index}>{day}</span>)}
        {Array.from({ length: firstWeekday }, (_, index) => <span key={`blank-${index}`} />)}
        {Array.from({ length: days }, (_, index) => {
          const day = index + 1;
          const isSelected = selected.getFullYear() === month.getFullYear() && selected.getMonth() === month.getMonth() && selected.getDate() === day;
          const isToday = today.getFullYear() === month.getFullYear() && today.getMonth() === month.getMonth() && today.getDate() === day;
          return <button type="button" key={day} className={isSelected ? "selected" : isToday ? "today" : ""} aria-label={new Intl.DateTimeFormat("en", { dateStyle: "full" }).format(new Date(month.getFullYear(), month.getMonth(), day))} aria-pressed={isSelected} onClick={() => setSelected(new Date(month.getFullYear(), month.getMonth(), day))}>{day}</button>;
        })}
      </div>
      <div className="overview-calendar-foot"><span>{dateLabel}</span><button type="button" onClick={() => { setMonth(new Date(today.getFullYear(), today.getMonth(), 1)); setSelected(today); }}>Today</button></div>
    </section>
  );
}

function WeatherCard() {
  const [location, setLocation] = useState({ latitude: -8.65, longitude: 115.22, label: "Bali, Indonesia" });
  const [forecast, setForecast] = useState<Forecast | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [revision, setRevision] = useState(0);
  const refresh = useCallback(() => setRevision((value) => value + 1), []);
  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    setError("");
    const params = new URLSearchParams({ latitude: String(location.latitude), longitude: String(location.longitude), current: "temperature_2m,weather_code", daily: "temperature_2m_max,weather_code", forecast_days: "7", timezone: "auto" });
    fetch(`https://api.open-meteo.com/v1/forecast?${params}`, { signal: controller.signal })
      .then((response) => { if (!response.ok) throw new Error("Weather unavailable"); return response.json() as Promise<Forecast>; })
      .then(setForecast)
      .catch((cause: unknown) => { if (!controller.signal.aborted) setError(cause instanceof Error ? cause.message : "Weather unavailable"); })
      .finally(() => { if (!controller.signal.aborted) setLoading(false); });
    return () => controller.abort();
  }, [location, revision]);
  const useLocation = () => {
    if (!navigator.geolocation) { setError("Location is not supported in this browser."); return; }
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => setLocation({ latitude: coords.latitude, longitude: coords.longitude, label: "Your location" }),
      () => setError("Location access was unavailable. Showing Bali weather."),
      { timeout: 10000, maximumAge: 300000 },
    );
  };
  return (
    <section className="overview-weather panel" aria-label="Current weather">
      <div className="overview-weather-head">
        <div><h2>{location.label}</h2><p>{forecast ? weatherLabel(forecast.current.weather_code) : "Current weather"}</p></div>
        {forecast && <div className="overview-weather-now"><WeatherIcon code={forecast.current.weather_code} /><strong>{Math.round(forecast.current.temperature_2m)}°C</strong></div>}
      </div>
      <div className="overview-weather-actions">
        <button type="button" onClick={useLocation}><LocateFixed size={15} /> Use my location</button>
        <button type="button" onClick={refresh} aria-label="Refresh weather"><RefreshCw size={15} /> Refresh</button>
      </div>
      {loading && !forecast ? <p>Loading weather…</p> : null}
      {error && <p className="overview-weather-error" role="status">{error}</p>}
      {forecast && <div className="overview-forecast">
        {forecast.daily.time.map((date, index) => <div key={date} title={weatherLabel(forecast.daily.weather_code[index])}>
          <span>{new Intl.DateTimeFormat("en", { weekday: "short", timeZone: "UTC" }).format(new Date(`${date}T12:00:00Z`))}</span>
          <WeatherIcon code={forecast.daily.weather_code[index]} />
          <strong>{Math.round(forecast.daily.temperature_2m_max[index])}°</strong>
        </div>)}
      </div>}
      <small>Weather: Open-Meteo · Current conditions and 7-day forecast</small>
    </section>
  );
}

export function OverviewWidgets({ showMusic = false }: { showMusic?: boolean }) {
  const { profile, workspace } = useStore();
  return <div className={showMusic ? "overview-widgets has-characters" : "overview-widgets"}>
    <div className="overview-widgets-left">
      <FloatingWidget name="profile" className="floating-profile"><Link to="/profile" className="overview-profile panel" aria-label="Open profile"><Avatar /><span><small>{workspace === "student" ? "Student profile" : "Lecturer profile"}</small><strong>{profile.name || "My profile"}</strong></span></Link></FloatingWidget>
      {showMusic && <FloatingWidget name="music player" className="floating-music"><StudyAudioPlayer /></FloatingWidget>}
      {showMusic && <FloatingWidget name="study timer" className="floating-timer"><StudyTimer /></FloatingWidget>}
    </div>
    {showMusic && <LearningCharacters />}
    <div className="overview-widgets-right">
      <FloatingWidget name="calendar" className="floating-calendar"><CalendarCard /></FloatingWidget>
      <FloatingWidget name="weather" className="floating-weather"><WeatherCard /></FloatingWidget>
    </div>
  </div>;
}
