function getLocalDate(timestamp, timezone) {
  return new Date((timestamp + timezone) * 1000)
    .toISOString()
    .slice(0, 10);
}

function getLocalTime(timestamp, timezone) {
  return new Date((timestamp + timezone) * 1000)
    .toISOString()
    .slice(11, 16);
}

function TodayForecast({ forecast, timezone }) {
  const today = getLocalDate(Date.now() / 1000, timezone);

  const todayForecast = forecast
    .filter((item) => getLocalDate(item.dt, timezone) === today)
    .slice(0, 5);

  return (
    <section className="panel forecast-panel">
      <div className="section-heading">
        <h2>Today's Forecast</h2>
        <span>3-hour intervals</span>
      </div>

      <div className="hourly-list">
        {todayForecast.map((item) => {
          const icon = item.weather[0].icon;
          const description = item.weather[0].description;

          return (
            <div className="hour-item" key={item.dt}>
              <p className="hour-time">{getLocalTime(item.dt, timezone)}</p>

              <img
                src={`https://openweathermap.org/img/wn/${icon}@2x.png`}
                alt={description}
              />

              <strong>{Math.round(item.main.temp)}°</strong>
              <p className="hour-description">{description}</p>
            </div>
          );
        })}
      </div>

      {todayForecast.length === 0 && (
        <p className="muted">No more forecast entries available today.</p>
      )}
    </section>
  );
}

export default TodayForecast;
