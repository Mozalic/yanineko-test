import { DIMS, type Scores } from '../core/types';

const CENTER_X = 120;
const CENTER_Y = 110;
const RADIUS = 76;
const VIEW_BOX = '0 0 240 220';

function clampScore(value: number): number {
  return Math.max(-2, Math.min(2, value));
}

function formatCoordinate(value: number): string {
  return Number.isInteger(value) ? String(value) : Number(value.toFixed(2)).toString();
}

function pointFor(dimensionIndex: number, score: number): string {
  const angle = (-90 + dimensionIndex * 60) * (Math.PI / 180);
  const distance = RADIUS * ((clampScore(score) + 2) / 4);
  const x = CENTER_X + Math.cos(angle) * distance;
  const y = CENTER_Y + Math.sin(angle) * distance;
  return `${formatCoordinate(x)},${formatCoordinate(y)}`;
}

function outerPointFor(dimensionIndex: number): string {
  return pointFor(dimensionIndex, 2);
}

export function ProfileRadar({ label, scores }: { label: string; scores: Scores }) {
  const points = DIMS.map((dimension, index) => pointFor(index, scores[dimension]));
  const outerPoints = DIMS.map((_, index) => outerPointFor(index)).join(' ');

  return (
    <div className="profile-radar">
      <svg viewBox={VIEW_BOX} role="img" aria-label={label}>
        <polygon className="profile-radar-grid" points={outerPoints} />
        {DIMS.map((dimension, index) => {
          const value = clampScore(scores[dimension]);
          const point = points[index];
          return (
            <g key={dimension} data-axis={dimension} data-value={value} data-point={point}>
              <line
                className="profile-radar-axis"
                x1={CENTER_X}
                y1={CENTER_Y}
                x2={outerPointFor(index).split(',')[0]}
                y2={outerPointFor(index).split(',')[1]}
              />
              <text
                className="profile-radar-label"
                x={outerPointFor(index).split(',')[0]}
                y={outerPointFor(index).split(',')[1]}
              >
                {dimension}
              </text>
            </g>
          );
        })}
        <polygon className="profile-radar-shape" points={points.join(' ')} />
      </svg>
    </div>
  );
}
