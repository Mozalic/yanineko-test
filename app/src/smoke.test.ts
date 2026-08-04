import { createElement } from 'react'
import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

import App from './App'

describe('application smoke test', () => {
  it('renders the quiz heading', () => {
    render(createElement(App))

    expect(
      screen.getByRole('heading', { name: '夜猫测验' }),
    ).toBeInTheDocument()
  })
})
