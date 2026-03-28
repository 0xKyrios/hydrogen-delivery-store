import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import { ClientOnly } from './ClientOnly'

describe('ClientOnly', () => {
  it('renders fallback when not hydrated', () => {
    render(
      <ClientOnly fallback={<div>Loading...</div>} hydratedOverride={false}>
        <div>Content</div>
      </ClientOnly>
    )

    expect(screen.getByText('Loading...')).toBeInTheDocument()
    expect(screen.queryByText('Content')).not.toBeInTheDocument()
  })

  it('renders children when hydrated', () => {
    render(
      <ClientOnly fallback={<div>Loading...</div>} hydratedOverride={true}>
        <div>Content</div>
      </ClientOnly>
    )

    expect(screen.getByText('Content')).toBeInTheDocument()
    expect(screen.queryByText('Loading...')).not.toBeInTheDocument()
  })

  it('renders null when no fallback and not hydrated', () => {
    const { container } = render(
      <ClientOnly hydratedOverride={false}>
        <div>Content</div>
      </ClientOnly>
    )

    expect(container.textContent).toBe('')
  })
})
