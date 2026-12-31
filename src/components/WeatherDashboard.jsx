import { useEffect, useState } from "react";
import CurrentWeather from "./CurrentWeather";
import TodayForecast from "./TodayForecast";
import AirConditions from "./AirConditions";
import WeeklyForecast from "./WeeklyForecast";

const API_KEY = import.meta.env.VITE_OPENWEATHER_API_KEY;

function WeatherDashboard() {
  const [location, setLocation] = useState({
    lat: 33.92,
    lon: 72.36,
  });

  const [weatherData, setWeatherData] = useState(null);
  const [forecastData, setForecastData] = useState(null);

  const [searchInput, setSearchInput] = useState("");
  const [recentSearches, setRecentSearches] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("recentSearches")) || [];
    } catch {
      return [];
    }
  });

  const [theme, setTheme] = useState(
    () => localStorage.getItem("weatherTheme") || "dark"
  );

  const [loading, setLoading] = useState(true);
  const [searching, setSearching] = useState(false);
  const [error, setError] = useState("");

  const [currentTime, setCurrentTime] = useState(new Date());

  // Update the clock every minute.
  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);

    return () => clearInterval(interval);
  }, []);

  // Save theme and search history.
  useEffect(() => {
    localStorage.setItem("weatherTheme", theme);
  }, [theme]);

  useEffect(() => {
    localStorage.setItem(
      "recentSearches",
      JSON.stringify(recentSearches)
    );
  }, [recentSearches]);

  // Fetch current weather and forecast whenever location changes.
  useEffect(() => {
    const controller = new AbortController();

    async function fetchWeather() {
      try {
        setLoading(true);
        setError("");

        const currentURL =
          `https://api.openweathermap.org/data/2.5/weather?lat=${location.lat}&lon=${location.lon}&appid=${API_KEY}&units=metric`;

        const forecastURL =
          `https://api.openweathermap.org/data/2.5/forecast?lat=${location.lat}&lon=${location.lon}&appid=${API_KEY}&units=metric`;

        const [currentResponse, forecastResponse] = await Promise.all([
          fetch(currentURL, { signal: controller.signal }),
          fetch(forecastURL, { signal: controller.signal }),
        ]);

        if (!currentResponse.ok || !forecastResponse.ok) {
          throw new Error("Unable to load weather data. Please try again.");
        }

        const currentJSON = await currentResponse.json();
        const forecastJSON = await forecastResponse.json();

        if (!controller.signal.aborted) {
          setWeatherData(currentJSON);
          setForecastData(forecastJSON);
        }
      } catch (err) {
        if (err.name !== "AbortError") {
          setError(err.message);
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    fetchWeather();

    return () => controller.abort();
  }, [location]);

  // Search for a city using OpenWeather's Geocoding API.
  async function handleSearch(event) {
    event.preventDefault();

    const city = searchInput.trim();

    if (!city) return;

    try {
      setSearching(true);
      setError("");

      const geocodingURL =
        `https://api.openweathermap.org/geo/1.0/direct?q=${encodeURIComponent(city)}&limit=1&appid=${API_KEY}`;

      const response = await fetch(geocodingURL);

      if (!response.ok) {
        throw new Error("City search failed. Please try again.");
      }

      const results = await response.json();

      if (results.length === 0) {
        throw new Error("City not found. Please check the spelling.");
      }

      const result = results[0];

      setLocation({
        lat: result.lat,
        lon: result.lon,
      });

      const cityName = result.state
        ? `${result.name}, ${result.state}, ${result.country}`
        : `${result.name}, ${result.country}`;

      setRecentSearches((previous) => [
        cityName,
        ...previous.filter((item) => item !== cityName),
      ].slice(0, 5));

      setSearchInput("");
    } catch (err) {
      setError(err.message);
    } finally {
      setSearching(false);
    }
  }

  // Search again using a city from history.
  async function selectRecentCity(city) {
    setSearchInput(city);
    setError("");

    try {
      setSearching(true);

      const cityName = city.split(",")[0].trim();

      const url =
        `https://api.openweathermap.org/geo/1.0/direct?q=${encodeURIComponent(cityName)}&limit=1&appid=${API_KEY}`;

      const response = await fetch(url);
      const results = await response.json();

      if (!response.ok || results.length === 0) {
        throw new Error("Unable to find this city.");
      }

      setLocation({
        lat: results[0].lat,
        lon: results[0].lon,
      });

      setSearchInput("");
    } catch (err) {
      setError(err.message);
    } finally {
      setSearching(false);
    }
  }

  const dateText = currentTime.toLocaleDateString("en-US", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });

  const timeText = currentTime.toLocaleTimeString("en-US", {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  });

  if (loading && !weatherData) {
    return (
      <div className={`dashboard loading-screen ${theme}`}>
        <p>Loading weather...</p>
      </div>
    );
  }

  return (
    <main className={`dashboard ${theme}`}>
      <div className="dashboard-container">

        <header className="topbar">
          <div className="brand">
            <span className="brand-icon">☀</span>
            <div>
              <h1>Weatherly</h1>
              <p>Weather at a glance</p>
            </div>
          </div>

          <div className="date-clock">
            <p>{dateText}</p>
            <strong>{timeText}</strong>
          </div>

          <button
            className="theme-toggle"
            onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
            aria-label="Toggle theme"
          >
            {theme === "dark" ? "☀ Light" : "☾ Dark"}
          </button>
        </header>

        <section className="search-section">
          <form className="search-form" onSubmit={handleSearch}>
            <span className="search-icon">⌕</span>

            <input
              type="text"
              value={searchInput}
              onChange={(event) => setSearchInput(event.target.value)}
              placeholder="Search for a city..."
              aria-label="Search for a city"
            />

            <button type="submit" disabled={searching}>
              {searching ? "Searching..." : "Search"}
            </button>
          </form>

          {recentSearches.length > 0 && (
            <div className="recent-searches">
              <span>Recent:</span>
              {recentSearches.map((city) => (
                <button
                  key={city}
                  onClick={() => selectRecentCity(city)}
                  type="button"
                >
                  {city.split(",")[0]}
                </button>
              ))}
            </div>
          )}

          {error && <p className="error-message">{error}</p>}
          {loading && weatherData && (
            <p className="loading-message">Updating weather...</p>
          )}
        </section>

        {weatherData && forecastData && (
          <section className="weather-layout">
            <div className="main-column">
              <CurrentWeather
                weather={weatherData}
                theme={theme}
              />

              <TodayForecast
                forecast={forecastData.list}
                timezone={weatherData.timezone}
              />

              <AirConditions
                weather={weatherData}
              />
            </div>

            <aside className="side-column">
              <WeeklyForecast
                forecast={forecastData.list}
                timezone={weatherData.timezone}
              />
            </aside>
          </section>
        )}

        <footer className="dashboard-footer">
          Weather data provided by OpenWeather
        </footer>
      </div>
    </main>
  );
}

export default WeatherDashboard;
