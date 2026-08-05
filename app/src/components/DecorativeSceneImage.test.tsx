import { fireEvent, render, screen } from '@testing-library/react';
import { expect, it } from 'vitest';

import { UI_ASSETS } from '../uiAssets';
import { DecorativeSceneImage } from './DecorativeSceneImage';

it('renders the registered decoration as accessibility-hidden', () => {
  const { container } = render(
    <DecorativeSceneImage scene="result" className="result-decor" />,
  );
  const image = container.querySelector('img');
  expect(image).toHaveAttribute('src', UI_ASSETS.decor.result);
  expect(image).toHaveAttribute('alt', '');
  expect(image).toHaveAttribute('aria-hidden', 'true');
  expect(image).toHaveClass('scene-decor', 'result-decor');
});

it('removes only the failed decoration', () => {
  const { container } = render(
    <div><span>resident copy</span><DecorativeSceneImage scene="home" className="home-decor" /></div>,
  );
  fireEvent.error(container.querySelector('img')!);
  expect(container.querySelector('img')).toBeNull();
  expect(screen.getByText('resident copy')).toBeVisible();
});
