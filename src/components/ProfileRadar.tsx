import { useId } from 'react';
import {
  type BaseTickContentProps,
  PolarAngleAxis,
  PolarGrid,
  PolarRadiusAxis,
  Radar,
  RadarChart,
} from 'recharts';

import { DIMS, type DimId, type Scores } from '../core/types';

const CHART_WIDTH = 360;
const CHART_HEIGHT = 320;

type AxisLabels = Record<DimId, string>;

type PolarTickProps = BaseTickContentProps & {
  cx?: number;
  cy?: number;
};

function clampScore(value: number): number {
  return Math.max(-2, Math.min(2, value));
}

function signedValue(value: number): string {
  return value > 0 ? `+${value}` : String(value);
}

export function ProfileRadar({
  scores,
  axisLabels,
}: {
  scores: Scores;
  axisLabels: AxisLabels;
}) {
  const gradientId = `profile-radar-fill-${useId().replaceAll(':', '')}`;
  const data = DIMS.map((dimension) => {
    const score = clampScore(scores[dimension]);
    return {
      dimension,
      label: axisLabels[dimension],
      plotValue: score + 2,
      score,
    };
  });

  const renderTick = ({ cx = 0, cy = 0, payload, x, y }: PolarTickProps) => {
    const dimension = payload.value;
    if (typeof dimension !== 'string' || !DIMS.includes(dimension as DimId)) return <g />;

    const item = data.find((candidate) => candidate.dimension === dimension as DimId);
    if (item === undefined) return <g />;

    const tickX = Number(x);
    const tickY = Number(y);
    const horizontalDistance = tickX - cx;
    const verticalDistance = tickY - cy;
    const textAnchor = Math.abs(horizontalDistance) < 8
      ? 'middle'
      : horizontalDistance > 0 ? 'start' : 'end';
    const labelOffset = verticalDistance > 18 ? 14 : verticalDistance < -18 ? -12 : 4;
    const valueOffset = verticalDistance < -18 ? -15 : 15;

    return (
      <g className="profile-radar-tick" transform={`translate(${tickX} ${tickY})`}>
        <text textAnchor={textAnchor}>
          <tspan className="profile-radar-axis-name" x="0" dy={labelOffset}>
            {item.label}
          </tspan>
          <tspan className="profile-radar-axis-value" x="0" dy={valueOffset}>
            {signedValue(item.score)}
          </tspan>
        </text>
      </g>
    );
  };

  return (
    <div aria-hidden="true" className="profile-radar">
      <RadarChart
        accessibilityLayer={false}
        className="profile-radar-chart"
        cx="50%"
        cy="50%"
        data={data}
        height={CHART_HEIGHT}
        margin={{ top: 40, right: 62, bottom: 42, left: 62 }}
        outerRadius={92}
        width={CHART_WIDTH}
      >
        <defs>
          <linearGradient id={gradientId} x1="0" x2="1" y1="0" y2="1">
            <stop className="profile-radar-gradient-start" offset="0%" />
            <stop className="profile-radar-gradient-end" offset="100%" />
          </linearGradient>
        </defs>
        <PolarGrid
          className="profile-radar-grid"
          gridType="polygon"
          radialLines
          strokeDasharray="4 5"
        />
        <PolarAngleAxis
          axisLine={false}
          dataKey="dimension"
          tick={renderTick}
          tickLine={false}
        />
        <PolarRadiusAxis
          axisLine={false}
          domain={[0, 4]}
          tick={false}
          tickCount={5}
        />
        <Radar
          animationDuration={650}
          className="profile-radar-shape"
          dataKey="plotValue"
          dot={{ className: 'profile-radar-dot', r: 4 }}
          fill={`url(#${gradientId})`}
          fillOpacity={1}
          isAnimationActive="auto"
          stroke="var(--warn)"
          strokeWidth={4}
        />
      </RadarChart>
    </div>
  );
}
