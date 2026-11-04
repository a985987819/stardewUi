import '@testing-library/jest-dom/vitest'
import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import Steps from './Steps'
import styles from './Steps.module.scss'

const BUNDLE_ITEMS = [
  { title: 'Collect', description: 'Gather the forage.' },
  { title: 'Donate', description: 'Fill the bundle.' },
  { title: 'Repair', description: 'Fix the room.' },
  { title: 'Celebrate' },
]

describe('Steps', () => {
  it('splits the trail into finish, process, and wait around current', () => {
    render(<Steps items={BUNDLE_ITEMS} defaultCurrent={1} aria-label="Community center" />)

    expect(screen.getByRole('list', { name: 'Community center' })).toBeInTheDocument()

    const items = screen.getAllByRole('listitem')
    expect(items).toHaveLength(4)
    expect(items[0]).toHaveClass(styles['star-steps__item--finish'])
    expect(items[1]).toHaveClass(styles['star-steps__item--process'])
    expect(items[2]).toHaveClass(styles['star-steps__item--wait'])
    expect(items[3]).toHaveClass(styles['star-steps__item--wait'])

    // The step the trail points at is the one announced as current.
    expect(items[1]).toHaveAttribute('aria-current', 'step')
    expect(items[0]).not.toHaveAttribute('aria-current')
  })

  it('carves a check into finished nodes and numbers the road ahead', () => {
    const { container } = render(<Steps items={BUNDLE_ITEMS} defaultCurrent={1} />)

    const glyphs = [...container.querySelectorAll(`.${styles['star-steps__node-glyph']}`)]

    // Finish nodes render the lucide check; process/wait nodes keep numbers.
    expect(glyphs[0].querySelector('svg')).toBeTruthy()
    expect(glyphs[1]).toHaveTextContent('2')
    expect(glyphs[2]).toHaveTextContent('3')
    expect(glyphs[3]).toHaveTextContent('4')

    // The path is one stretch per non-final post, and the first stretch is
    // the finished post's own tail, paved by the `--finish` descendant rule.
    const tails = [...container.querySelectorAll(`.${styles['star-steps__tail']}`)]
    expect(tails).toHaveLength(3)
    expect(tails[0].parentElement).toHaveClass(styles['star-steps__item--finish'])
    expect(tails[1].parentElement).toHaveClass(styles['star-steps__item--process'])
  })

  it('is a pure display without onChange and navigable with it', () => {
    const onChange = vi.fn()
    const { rerender } = render(<Steps items={BUNDLE_ITEMS} defaultCurrent={1} />)

    // Display-only: no buttons anywhere on the trail.
    expect(screen.queryByRole('button')).not.toBeInTheDocument()
    fireEvent.click(screen.getByText('Repair'))
    expect(onChange).not.toHaveBeenCalled()

    rerender(<Steps items={BUNDLE_ITEMS} defaultCurrent={1} onChange={onChange} />)

    fireEvent.click(screen.getByText('Repair'))
    expect(onChange).toHaveBeenCalledTimes(1)
    expect(onChange).toHaveBeenCalledWith(2)

    // A click on the post that is current now (the trail owns its state, and
    // it just moved to Repair) is not a move.
    fireEvent.click(screen.getByText('Repair'))
    expect(onChange).toHaveBeenCalledTimes(1)
  })

  it('keeps the rendered positions in controlled mode while reporting clicks', () => {
    const onChange = vi.fn()
    render(<Steps items={BUNDLE_ITEMS} current={1} onChange={onChange} />)

    fireEvent.click(screen.getByText('Celebrate'))

    expect(onChange).toHaveBeenCalledWith(3)
    // The parent never re-rendered, so the trail still points at Donate.
    const items = screen.getAllByRole('listitem')
    expect(items[1]).toHaveAttribute('aria-current', 'step')
  })

  it('marks an out-of-range current onto a real post', () => {
    render(<Steps items={BUNDLE_ITEMS} current={9} />)

    const items = screen.getAllByRole('listitem')
    expect(items[3]).toHaveAttribute('aria-current', 'step')
    expect(items[3]).toHaveClass(styles['star-steps__item--process'])
  })

  it('renders the vertical direction as a stacked trail', () => {
    render(<Steps items={BUNDLE_ITEMS} direction="vertical" defaultCurrent={0} />)

    expect(screen.getByRole('list')).toHaveClass(styles['star-steps--vertical'])
  })

  it('paints the current step red when the trail is in the error mood', () => {
    const { container } = render(<Steps items={BUNDLE_ITEMS} defaultCurrent={2} status="error" />)

    const items = screen.getAllByRole('listitem')
    expect(items[2]).toHaveClass(styles['star-steps__item--error'])
    expect(items[0]).toHaveClass(styles['star-steps__item--finish'])

    // The error mood carves a cross, not a check, into the current node.
    const glyphs = [...container.querySelectorAll(`.${styles['star-steps__node-glyph']}`)]
    expect(glyphs[2].querySelector('svg')).toBeTruthy()
    expect(glyphs[0].querySelector('svg')).toBeTruthy()
  })

  it('lets an item pin its own status over the position-derived one', () => {
    render(
      <Steps
        items={[{ title: 'Collect' }, { title: 'Donate', status: 'error' }, { title: 'Repair' }]}
        defaultCurrent={0}
      />,
    )

    const items = screen.getAllByRole('listitem')
    expect(items[0]).toHaveClass(styles['star-steps__item--process'])
    expect(items[1]).toHaveClass(styles['star-steps__item--error'])
    expect(items[2]).toHaveClass(styles['star-steps__item--wait'])
  })
})
