import '@testing-library/jest-dom/vitest'
import { createRef } from 'react'
import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import Statistic from './Statistic'
import styles from './Statistic.module.scss'

describe('Statistic', () => {
  it('groups thousands by default and names the plate after the title', () => {
    render(<Statistic value={1234567} title="Balance" />)

    const plate = screen.getByRole('group', { name: 'Balance' })
    expect(plate).toBeInTheDocument()
    expect(screen.getByText('1,234,567')).toBeInTheDocument()
  })

  it('pads to precision and can drop the separator', () => {
    const { rerender } = render(<Statistic value={9876.5} precision={2} separator={false} />)
    expect(screen.getByText('9876.50')).toBeInTheDocument()

    rerender(<Statistic value={1234567.891} precision={2} />)
    expect(screen.getByText('1,234,567.89')).toBeInTheDocument()
  })

  it('leaves precision off by default instead of rounding away decimals', () => {
    render(<Statistic value={1234.5678} />)
    expect(screen.getByText('1,234.5678')).toBeInTheDocument()
  })

  it('renders prefix and suffix beside the digits', () => {
    render(<Statistic value={22044} prefix="♦" suffix="G" />)

    expect(screen.getByText('♦')).toBeInTheDocument()
    expect(screen.getByText('22,044')).toBeInTheDocument()
    expect(screen.getByText('G')).toBeInTheDocument()
  })

  it('passes raw strings straight through, separator or not', () => {
    const { rerender } = render(<Statistic value="∞" />)
    expect(screen.getByText('∞')).toBeInTheDocument()

    rerender(<Statistic value="N/A" separator={false} />)
    expect(screen.getByText('N/A')).toBeInTheDocument()
  })

  it('marks the tone on the plate', () => {
    const { container } = render(<Statistic value={891} tone="gold" />)
    expect(container.firstChild).toHaveClass(styles['star-statistic--gold'])

    render(<Statistic value={4200} tone="danger" />)
    const plates = screen.getAllByRole('group')
    expect(plates[1]).toHaveClass(styles['star-statistic--danger'])
  })

  it('shows a skeleton while loading and the digits once loaded', () => {
    const { container, rerender } = render(<Statistic value={22044} loading />)

    // The plate keeps its frame; only the digits are propped up by a skeleton.
    expect(
      container.querySelector(`.${styles['star-statistic__skeleton']}`),
    ).toBeInTheDocument()
    expect(screen.queryByText('22,044')).toBeNull()

    rerender(<Statistic value={22044} />)
    expect(
      container.querySelector(`.${styles['star-statistic__skeleton']}`),
    ).toBeNull()
    expect(screen.getByText('22,044')).toBeInTheDocument()
  })

  it('flips to skeleton mode when loading arrives late', () => {
    const { container, rerender } = render(<Statistic value={5} title="Sheep" />)

    expect(container.querySelector('[aria-busy="true"]')).toBeNull()
    rerender(<Statistic value={5} title="Sheep" loading />)
    expect(container.querySelector('[aria-busy="true"]')).not.toBeNull()
  })

  it('lets an explicit aria-label override the derived title name', () => {
    render(<Statistic value={12} title="Balance" aria-label="Ledger balance" />)

    expect(screen.getByRole('group', { name: 'Ledger balance' })).toBeInTheDocument()
  })

  it('forwards the ref to the plate root', () => {
    const ref = createRef<HTMLDivElement>()
    render(<Statistic ref={ref} value={1} />)

    expect(ref.current).toBeInstanceOf(HTMLDivElement)
    expect(ref.current).toHaveClass(styles['star-statistic'])
  })
})
