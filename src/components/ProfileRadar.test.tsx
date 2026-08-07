import { render } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { ProfileRadar } from './ProfileRadar';

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('ProfileRadar', () => {
  it('renders localized axis names and signed clamped values around the chart', () => {
    vi.stubGlobal('matchMedia', vi.fn().mockReturnValue({
      matches: true,
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
    }));

    const { container } = render(
      <ProfileRadar
        scores={{ D: -2, F: -1, E: 0, C: 1, B: 2, O: 9 }}
        axisLabels={{
          D: 'Life upkeep',
          F: 'Fixation',
          E: 'Expression',
          C: 'Care instinct',
          B: 'Boundaries',
          O: 'Planning',
        }}
      />,
    );

    const chart = container.querySelector('.recharts-surface');
    expect(chart?.closest('.profile-radar')).toHaveAttribute('aria-hidden', 'true');
    expect(chart).not.toHaveAttribute('tabindex');

    expect(
      Array.from(container.querySelectorAll('.profile-radar-tick')).map((tick) =>
        tick.textContent,
      ),
    ).toEqual([
      'Life upkeep-2',
      'Fixation-1',
      'Expression0',
      'Care instinct+1',
      'Boundaries+2',
      'Planning+2',
    ]);

    const radii = Array.from(
      container.querySelectorAll<SVGCircleElement>('.profile-radar-dot'),
    ).map((dot) => Math.hypot(
      Number(dot.getAttribute('cx')) - 180,
      Number(dot.getAttribute('cy')) - 160,
    ));
    expect(radii).toHaveLength(6);
    [0, 23, 46, 69, 92, 92].forEach((expectedRadius, index) => {
      expect(radii[index]).toBeCloseTo(expectedRadius, 4);
    });
  });
});
