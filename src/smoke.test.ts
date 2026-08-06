import { createElement } from 'react'
import { render, screen } from '@testing-library/react'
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
})
