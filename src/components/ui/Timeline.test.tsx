import '@testing-library/jest-dom/vitest'
import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { Sword } from 'lucide-react'
import Timeline from './Timeline'
import styles from './Timeline.module.scss'

const YEAR = [
  { title: 'Spring', content: 'Till the field.', meta: 'Spring 1' },
  { title: 'Summer', content: 'Water the blueberries.', meta: 'Summer 1', tone: 'success' as const },
  { title: 'Fall', content: 'Harvest the pumpkins.', meta: 'Fall 16', tone: 'warning' as const },
  { title: 'Winter', content: 'Fix the coop.', meta: 'Winter 1', tone: 'muted' as const },
]

describe('Timeline', () => {
  it('renders one post per event with its title, meta, and content', () => {
    render(<Timeline items={YEAR} aria-label="Farm year" />)

    expect(screen.getByRole('list', { name: 'Farm year' })).toBeInTheDocument()

    const posts = screen.getAllByRole('listitem')
    expect(posts).toHaveLength(4)
    expect(screen.getByText('Spring')).toBeInTheDocument()
    expect(screen.getByText('Till the field.')).toBeInTheDocument()
    expect(screen.getByText('Fall 16')).toBeInTheDocument()
    expect(posts[3]).toHaveTextContent('Winter')
  })

  it('paints each post with its tone class, defaulting to primary', () => {
    const { container } = render(<Timeline items={YEAR} />)

    const posts = [...container.querySelectorAll(`.${styles['star-timeline__item']}`)]
    expect(posts[0]).toHaveClass(styles['star-timeline__item--primary'])
    expect(posts[0]).toHaveAttribute('data-tone', 'primary')
    expect(posts[1]).toHaveClass(styles['star-timeline__item--success'])
    expect(posts[2]).toHaveClass(styles['star-timeline__item--warning'])
    expect(posts[3]).toHaveClass(styles['star-timeline__item--muted'])
  })

  it('annotates every node with its ordinal, plus the tone when one is painted', () => {
    const { container } = render(<Timeline items={YEAR} />)

    const nodes = [...container.querySelectorAll(`.${styles['star-timeline__node']}`)]
    expect(nodes).toHaveLength(4)
    // The dot is the only marker the rail has, so it speaks for itself.
    expect(nodes[0]).toHaveAttribute('aria-label', '1')
    expect(nodes[1]).toHaveAttribute('aria-label', '2 success')
    expect(nodes[3]).toHaveAttribute('aria-label', '4 muted')
    expect(nodes[0]).toHaveAttribute('role', 'img')
  })

  it('lets an icon carve over the blank node face', () => {
    const { container, rerender } = render(
      <Timeline items={[{ title: 'Slime patrol' }, { title: 'Ghost ambush', icon: <Sword size={11} /> }]} />,
    )

    const glyphs = [...container.querySelectorAll(`.${styles['star-timeline__node-glyph']}`)]
    // Blank posts have no glyph slot at all; only the marked post carves one.
    expect(glyphs).toHaveLength(1)
    expect(glyphs[0].querySelector('svg')).toBeTruthy()
    expect(glyphs[0].closest('li')).toHaveClass(styles['star-timeline__item--primary'])

    rerender(<Timeline items={[{ title: 'Ghost ambush', icon: '★' }]} />)
    const textGlyph = container.querySelector(`.${styles['star-timeline__node-glyph']}`)
    expect(textGlyph).toHaveTextContent('★')
  })

  it('pays out one solid rail per gap and leaves the last post bare', () => {
    const { container } = render(<Timeline items={YEAR} />)

    const tails = [...container.querySelectorAll(`.${styles['star-timeline__tail']}`)]
    expect(tails).toHaveLength(3)
    tails.forEach((tail) => expect(tail).not.toHaveClass(styles['star-timeline__tail--dashed']))
  })

  it('hangs a dashed pending post at the end and dashes the rail into it', () => {
    const { container } = render(
      <Timeline items={YEAR} pending="Robin is still scheduling…" aria-label="Barn repair" />,
    )

    const posts = screen.getAllByRole('listitem')
    expect(posts).toHaveLength(5)
    expect(posts[4]).toHaveClass(styles['star-timeline__item--pending'])
    expect(posts[4]).toHaveTextContent('Robin is still scheduling…')

    // The rail into the pending post is the one dashed stretch; the pending
    // post itself owns no rail — the fence ends there.
    const tails = [...container.querySelectorAll(`.${styles['star-timeline__tail']}`)]
    expect(tails).toHaveLength(4)
    expect(tails[0]).not.toHaveClass(styles['star-timeline__tail--dashed'])
    expect(tails[3]).toHaveClass(styles['star-timeline__tail--dashed'])

    const pendingNode = posts[4].querySelector(`.${styles['star-timeline__node']}`)
    expect(pendingNode).not.toHaveAttribute('aria-label')
  })

  it('stagger entries along the rail in alternate mode', () => {
    const { container } = render(<Timeline items={YEAR} mode="alternate" />)

    expect(screen.getByRole('list')).toHaveClass(styles['star-timeline--alternate'])
    expect(container.querySelectorAll(`.${styles['star-timeline--alternate']}`)).toHaveLength(1)

    // Plain mode keeps the list free of the stagger class.
    const { container: plain } = render(<Timeline items={YEAR} />)
    expect(plain.querySelector('ol')).not.toHaveClass(styles['star-timeline--alternate'])
  })

  it('renders nothing extra when pending is absent, null, or undefined', () => {
    const { rerender } = render(<Timeline items={YEAR} pending={null} />)
    expect(screen.getAllByRole('listitem')).toHaveLength(4)

    rerender(<Timeline items={YEAR} pending={undefined} />)
    expect(screen.getAllByRole('listitem')).toHaveLength(4)
  })
})
