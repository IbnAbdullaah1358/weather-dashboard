function formatLocalTime(timestamp, timezone) {
  const date = new Date((timestamp + timezone) * 1000);
  return date.toISOString().slice(11, 16);
}

function CurrentWeather({ weather }) {
  if (!weather) return null;

  const temperature = Math.round(weather.main.temp);
  const description = weather.weather[0].description;
  const icon = weather.weather[0].icon;

  const sunrise = formatLocalTime(
    weather.sys.sunrise,
    weather.timezone
  );

  const sunset = formatLocalTime(
    weather.sys.sunset,
    weather.timezone
  );

  return (
    <section className="panel current-weather">

      <div className="current-info">
        <p className="eyebrow">CURRENT WEATHER</p>

        <h2>
          {weather.name}, {weather.sys.country}
        </h2>

        <p className="weather-description">
          {description}
        </p>

        <h3 className="temperature">
          {temperature}°
        </h3>

        <p className="feels-like">
          Feels like {Math.round(weather.main.feels_like)}°C
        </p>
      </div>

      <div className="current-icon">
        <img
          src={`https://openweathermap.org/img/wn/${icon}@4x.png`}
          alt={description}
        />
      </div>

      <div className="sun-times">
        <div>
          <span>🌅</span>
          <div>
            <p>Sunrise</p>
            <strong>{sunrise}</strong>
          </div>
        </div>

        <div>
          <span>🌇</span>
          <div>
            <p>Sunset</p>
            <strong>{sunset}</strong>
          </div>
        </div>
      </div>

    </section>
  );
}

export default CurrentWeather;

