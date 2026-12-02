
export default function StatCard({
  label,
  value,
  hint,
  tone = 'default',
  icon,
}) {
  return (
    <div className={`stat-card tone-${tone}`}>
      {/* Bagian ikon */}
      <div className="stat-icon-wrapper">
        <div className="stat-icon">
          {icon}
        </div>
      </div>

      {/* Bagian informasi */}
      <div className="stat-content">
        <div className="stat-label">
          {label}
        </div>

        <div className="stat-value">
          {value}
        </div>

        {hint && (
          <div className="stat-hint">
            {hint}
          </div>
        )}
      </div>
    </div>
  );
}
