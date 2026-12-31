function getLocalDate(timestamp, timezone) {
  return new Date((timestamp + timezone) * 1000)
    .toISOString()
    .slice(0, 10);
}

function WeeklyForecast({ forecast, timezone }) {
  const dailyForecast = {};

  forecast.forEach((item) => {
    const date = getLocalDate(item.dt, timezone);

    if (!dailyForecast[date]) {
      dailyForecast[date] = {
        timestamp: item.dt,
        temperatures: [],
        weather: item.weather[0],
      };
    }

    dailyForecast[date].temperatures.push(item.main.temp);
  });

  const days = Object.values(dailyForecast).slice(0, 5);

  return (
    <section className="panel weekly-panel">
      <div className="section-heading">
        <h2>5-Day Forecast</h2>
      </div>

      <div className="weekly-list">
        {days.map((day) => {
          const date = new Date(
            (day.timestamp + timezone) * 1000
          );

          const dayName = date.toLocaleDateString("en-US", {
            weekday: "short",
            timeZone: "UTC",
          });

          const icon = day.weather.icon;
          const minTemp = Math.round(Math.min(...day.temperatures));
          const maxTemp = Math.round(Math.max(...day.temperatures));

          return (
            <div className="day-item" key={day.timestamp}>
              <p className="day-name">{dayName}</p>

              <div className="day-condition">
                <img
                  src={`https://openweathermap.org/img/wn/${icon}.png`}
                  alt={day.weather.description}
                />
                <span>{day.weather.main}</span>
              </div>

              <p className="day-temperatures">
                <strong>{maxTemp}°</strong>
                <span>{minTemp}°</span>
              </p>
            </div>
          );
        })}
      </div>
    </section>
  );
}

export default WeeklyForecast;
