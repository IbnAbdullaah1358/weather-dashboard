function AirConditions({ weather }) {
  const conditions = [
    {
      title: "Real Feel",
      value: `${Math.round(weather.main.feels_like)}°C`,
      icon: "🌡️",
    },
    {
      title: "Wind Speed",
      value: `${(weather.wind.speed * 3.6).toFixed(1)} km/h`,
      icon: "💨",
    },
    {
      title: "Humidity",
      value: `${weather.main.humidity}%`,
      icon: "💧",
    },
    {
      title: "Visibility",
      value: `${(weather.visibility / 1000).toFixed(1)} km`,
      icon: "👁️",
    },
  ];

  return (
    <section className="panel air-panel">
      <div className="section-heading">
        <h2>Air Conditions</h2>
      </div>

      <div className="conditions-grid">
        {conditions.map((condition) => (
          <div className="condition-item" key={condition.title}>
            <span className="condition-icon">{condition.icon}</span>

            <div>
              <p>{condition.title}</p>
              <strong>{condition.value}</strong>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

export default AirConditions;
