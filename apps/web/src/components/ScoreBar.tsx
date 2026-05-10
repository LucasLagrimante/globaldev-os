interface ScoreBarProps {
  label: string;
  value: number;
}

export function ScoreBar({ label, value }: ScoreBarProps) {
  const boundedValue = Math.max(0, Math.min(100, value));

  return (
    <div className="score-bar">
      <div className="score-bar__label">
        <span>{label}</span>
        <strong>{boundedValue}</strong>
      </div>
      <div className="score-bar__track" aria-hidden="true">
        <span style={{ width: `${boundedValue}%` }} />
      </div>
    </div>
  );
}
