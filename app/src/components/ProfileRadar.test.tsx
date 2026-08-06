import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { ProfileRadar } from './ProfileRadar';

describe('ProfileRadar', () => {
  it('renders D/F/E/C/B/O axes with deterministic clamped score points', () => {
    const { container } = render(
      <ProfileRadar
        label="Six-part profile"
        scores={{ D: -2, F: -1, E: 0, C: 1, B: 2, O: 9 }}
      />,
    );

    const chart = screen.getByRole('img', { name: 'Six-part profile' });
    expect(chart).toHaveAttribute('viewBox', '0 0 240 220');
    expect(Array.from(container.querySelectorAll('[data-axis]')).map((axis) => axis.getAttribute('data-axis')))
      .toEqual(['D', 'F', 'E', 'C', 'B', 'O']);
    expect(Array.from(container.querySelectorAll('[data-axis]')).map((axis) => ({
      axis: axis.getAttribute('data-axis'),
      value: axis.getAttribute('data-value'),
      point: axis.getAttribute('data-point'),
    }))).toEqual([
      { axis: 'D', value: '-2', point: '120,110' },
      { axis: 'F', value: '-1', point: '136.45,100.5' },
      { axis: 'E', value: '0', point: '152.91,129' },
      { axis: 'C', value: '1', point: '120,167' },
      { axis: 'B', value: '2', point: '54.18,148' },
      { axis: 'O', value: '2', point: '54.18,72' },
    ]);
  });
});
