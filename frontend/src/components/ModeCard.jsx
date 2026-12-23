
function ModeCard({ mode, onSelect, isSelected }) {
  return (
    <article
      className={`mode-card ${mode.color} ${
        isSelected ? "selected" : ""
      }`}
    >
      <div className="mode-top">
        <span className="mode-icon">{mode.icon}</span>
        <span className="mode-number">{mode.number}</span>
      </div>

      <div className="mode-content">
        <span className="mode-subtitle">{mode.subtitle}</span>
        <h3>{mode.title}</h3>
        <p>{mode.description}</p>
      </div>

      <div className="feature-list">
        {mode.features.map((feature) => (
          <span key={feature}>
            <span className="check">✓</span> {feature}
          </span>
        ))}
      </div>

      <button
        className="mode-button"
        onClick={() => onSelect(mode.id)}
      >
        Explore Mode <span>→</span>
      </button>
    </article>
  );
}

export default ModeCard;
