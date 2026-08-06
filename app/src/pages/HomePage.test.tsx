import { fireEvent, render, screen, within } from '@testing-library/react';
import { beforeEach, expect, it } from 'vitest';

import App from '../App';
import { useQuizStore } from '../store/quizStore';
import { UI_ASSETS } from '../uiAssets';
import { saveDraft } from '../utils/storage';

beforeEach(() => {
  localStorage.clear();
  useQuizStore.setState({
    answers: Array<number | null>(12).fill(null),
    index: 0,
    outcome: null,
  });
  window.history.replaceState({}, '', '/zh-CN/');
});

it('presents the localized apartment dossier with artwork, facts and visible notices', async () => {
  const { container } = render(<App />);

  expect(await screen.findByRole('img', { name: '廉价公寓走廊里的全员群像' }))
    .toHaveAttribute('src', '/generated/artwork/home-ensemble.webp');
  expect(screen.getByText('12 题')).toBeInTheDocument();
  expect(screen.getByText('6 维')).toBeInTheDocument();
  expect(screen.getByText('11 结局')).toBeInTheDocument();
  expect(screen.getByRole('link', { name: '开始测试' })).toBeVisible();

  const languageNavigation = screen.getByRole('navigation', { name: '语言选择' });
  expect(within(languageNavigation).getAllByRole('link')).toHaveLength(4);

  const notices = screen.getByRole('contentinfo');
  expect(within(notices).getByText(/建议年满 18 岁再游玩/)).toBeVisible();
  expect(within(notices).getByText(/吸烟、过量饮酒和滥用药物有害健康/)).toBeVisible();
  expect(within(notices).getByText(/非官方同人娱乐测试/)).toBeVisible();

  const decoration = container.querySelector(`img[src="${UI_ASSETS.decor.home}"]`);
  expect(decoration).toHaveAttribute('aria-hidden', 'true');
  fireEvent.error(decoration!);
  expect(container.querySelector(`img[src="${UI_ASSETS.decor.home}"]`)).toBeNull();
  expect(screen.getByRole('heading', { name: '今天也在摆烂' })).toBeVisible();
  expect(screen.getByRole('link', { name: '开始测试' })).toBeVisible();
});

it('keeps the saved-draft continuation as the primary home action', async () => {
  saveDraft({
    schemaVersion: 1,
    answers: [0, 1, null, null, null, null, null, null, null, null, null, null],
    index: 2,
    updatedAt: '2026-08-05T00:00:00.000Z',
  });

  render(<App />);

  const actions = await screen.findByRole('group', { name: '测试操作' });
  expect(within(actions).getByRole('link', { name: '继续上次' }))
    .toHaveAttribute('data-action', 'primary');
  expect(within(actions).getByRole('link', { name: '开始测试' }))
    .toHaveAttribute('data-action', 'secondary');
});

it('marks only the active locale link as the current page', async () => {
  render(<App />);

  const navigation = await screen.findByRole('navigation', { name: '语言选择' });
  const links = within(navigation).getAllByRole('link');

  expect(links.find((link) => link.textContent === 'zh-CN')).toHaveAttribute(
    'aria-current',
    'page',
  );
  expect(links.filter((link) => link.getAttribute('aria-current') === 'page')).toHaveLength(1);
});

it.each([
  ['/zh-CN/', '语言选择'],
  ['/zh-TW/', '語言選擇'],
  ['/ja-JP/', '言語選択'],
  ['/en/', 'Language selection'],
])('localizes the language navigation name at %s', async (path, accessibleName) => {
  window.history.replaceState({}, '', path);

  render(<App />);

  expect(await screen.findByRole('navigation', { name: accessibleName })).toBeInTheDocument();
});

it('preserves the complete debug query in locale and Quiz links', async () => {
  window.history.replaceState(
    {},
    '',
    '/zh-CN/?debug=1&ending=rentPaid&inv=yani&ref=keep',
  );

  render(<App />);

  const localeLinks = within(await screen.findByRole('navigation', { name: '语言选择' }))
    .getAllByRole('link');
  expect(localeLinks.map((link) => link.getAttribute('href'))).toEqual([
    '/zh-CN/?debug=1&ending=rentPaid&inv=yani&ref=keep',
    '/zh-TW/?debug=1&ending=rentPaid&inv=yani&ref=keep',
    '/ja-JP/?debug=1&ending=rentPaid&inv=yani&ref=keep',
    '/en/?debug=1&ending=rentPaid&inv=yani&ref=keep',
  ]);
  expect(screen.getByRole('link', { name: '开始测试' }))
    .toHaveAttribute(
      'href',
      '/zh-CN/quiz?debug=1&ending=rentPaid&inv=yani&ref=keep',
    );
});
