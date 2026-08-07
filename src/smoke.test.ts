import { createElement } from 'react'
import { render, screen, within } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

import App from './App'

describe('application smoke test', () => {
  it('renders the routed zh-CN home heading', async () => {
    window.history.replaceState({}, '', '/zh-CN/')
    render(createElement(App))

    expect(
      await screen.findByRole('heading', { name: '今天也在摆烂' }),
    ).toBeInTheDocument()
  })

  it('renders the site banner with localized home and GitHub links', async () => {
    window.history.replaceState({}, '', '/en/quiz?inv=yani&ref=keep')
    render(createElement(App))

    const banner = await screen.findByRole('banner')
    const homeLink = within(banner).getByRole('link', {
      name: 'Still Trashy Today',
    })
    expect(homeLink).toHaveAttribute('href', '/en/?inv=yani&ref=keep')
    expect(homeLink.querySelector('img')).toHaveAttribute(
      'src',
      '/generated/ui/site-badge-cat-paw-v1.png',
    )
    expect(homeLink.querySelector('img')).toHaveAttribute('alt', '')

    const githubLink = within(banner).getByRole('link', { name: /GitHub/i })
    expect(githubLink).toHaveAttribute(
      'href',
      'https://github.com/Mozalic/yanineko-test',
    )
    expect(githubLink).toHaveAttribute('target', '_blank')
    expect(githubLink).toHaveAttribute('rel', 'noopener noreferrer')
  })
})
