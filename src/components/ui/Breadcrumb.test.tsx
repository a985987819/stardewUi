import '@testing-library/jest-dom/vitest'
import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import Breadcrumb from './Breadcrumb'
import styles from './Breadcrumb.module.scss'

const TRAIL = [
  { title: 'Farm', href: '#farm' },
  { title: 'Bus Stop', onClick: () => {} },
  { title: 'Mountain', href: '#mountain' },
  { title: 'Forest', onClick: () => {} },
  { title: "Pierre's Shop" },
]

describe('Breadcrumb', () => {
  it('renders one entry per item with a wooden knot between each pair', () => {
    const { container } = render(<Breadcrumb items={TRAIL} aria-label="Farm trail" />)

    expect(screen.getByRole('navigation', { name: 'Farm trail' })).toBeInTheDocument()

    // role="none" pulls the knots out of the list semantics, so the list
    // announces exactly one item per crumb.
    const crumbs = screen.getAllByRole('listitem')
    expect(crumbs).toHaveLength(5)
    expect(crumbs[0]).toHaveTextContent('Farm')
    expect(crumbs[4]).toHaveTextContent("Pierre's Shop")

    const knots = [...container.querySelectorAll(`.${styles['star-breadcrumb__separator']}`)]
    expect(knots).toHaveLength(4)
    // The default separator is the 12px pixel chevron.
    knots.forEach((knot) => expect(knot.querySelector('svg')).toBeTruthy())
  })

  it('announces the last crumb as the current page and never renders it as a link', () => {
    // Even a href on the last item stays a link to nowhere: the current page
    // is bold ink, not a link back to itself.
    render(
      <Breadcrumb
        items={[
          { title: 'Farm', href: '#farm' },
          { title: 'Shop', href: '#shop' },
        ]}
      />,
    )

    const crumbs = screen.getAllByRole('listitem')
    expect(crumbs[1]).toHaveAttribute('aria-current', 'page')
    expect(crumbs[0]).not.toHaveAttribute('aria-current')
    expect(crumbs[1].querySelector('a')).toBeNull()
    expect(crumbs[1]).toHaveTextContent('Shop')
  })

  it('renders href crumbs as anchors, onClick crumbs as buttons, bare crumbs as text', () => {
    const { container } = render(
      <Breadcrumb
        items={[
          { title: 'Farm', href: '#farm' },
          { title: 'Bus Stop', onClick: () => {} },
          { title: 'Meadow' },
          { title: "Pierre's Shop" },
        ]}
      />,
    )

    const links = [...container.querySelectorAll('a')]
    expect(links.map((link) => link.textContent)).toEqual(['Farm'])
    links.forEach((link) => expect(link).toHaveAttribute('href'))

    const buttons = [...container.querySelectorAll('button')]
    expect(buttons.map((button) => button.textContent)).toEqual(['Bus Stop'])
    buttons.forEach((button) => expect(button).toHaveAttribute('type', 'button'))

    const plain = container.querySelectorAll(`span.${styles['star-breadcrumb__crumb']}`)
    expect(plain).toHaveLength(1)
    expect(plain[0]).toHaveTextContent('Meadow')
  })

  it('fires the callbacks of button and anchor crumbs', () => {
    const visitBusStop = vi.fn()
    const onClick = vi.fn()
    render(
      <Breadcrumb
        items={[
          { title: 'Farm', href: '#farm', onClick },
          { title: 'Bus Stop', onClick: visitBusStop },
          { title: "Pierre's Shop" },
        ]}
      />,
    )

    fireEvent.click(screen.getByText('Bus Stop'))
    expect(visitBusStop).toHaveBeenCalledTimes(1)

    fireEvent.click(screen.getByText('Farm'))
    expect(onClick).toHaveBeenCalledTimes(1)
  })

  it('folds the middle crumbs behind an ellipsis and expands on click', () => {
    render(<Breadcrumb items={TRAIL} maxItems={3} />)

    // maxItems 3 keeps the first crumb, the ellipsis, and the current page;
    // the middle three are gone from the DOM, not merely hidden.
    const crumbs = screen.getAllByRole('listitem')
    expect(crumbs).toHaveLength(3)
    expect(crumbs[0]).toHaveTextContent('Farm')
    expect(crumbs[2]).toHaveTextContent("Pierre's Shop")
    expect(screen.queryByText('Bus Stop')).not.toBeInTheDocument()
    expect(screen.queryByText('Forest')).not.toBeInTheDocument()

    fireEvent.click(screen.getByText('…'))

    // The full trail unfolds and the fold button retires for good.
    expect(screen.getAllByRole('listitem')).toHaveLength(5)
    expect(screen.getByText('Forest')).toBeInTheDocument()
    expect(screen.queryByText('…')).not.toBeInTheDocument()
  })

  it('leaves a trail alone when it already fits maxItems', () => {
    render(<Breadcrumb items={TRAIL} maxItems={5} />)

    expect(screen.queryByText('…')).not.toBeInTheDocument()
    expect(screen.getAllByRole('listitem')).toHaveLength(5)
  })

  it('never folds below maxItems 3 — head, ellipsis, and tail fill three slots', () => {
    render(<Breadcrumb items={TRAIL} maxItems={2} />)

    expect(screen.queryByText('…')).not.toBeInTheDocument()
    expect(screen.getAllByRole('listitem')).toHaveLength(5)
  })

  it('parks disabled crumbs: anchors drop their href, buttons go natively inert', () => {
    const onBridge = vi.fn()
    const onMine = vi.fn()
    render(
      <Breadcrumb
        items={[
          { title: 'Bridge', href: '#bridge', disabled: true, onClick: onBridge },
          { title: 'Mine', onClick: onMine, disabled: true },
          { title: 'Town' },
        ]}
      />,
    )

    const anchor = screen.getByText('Bridge').closest('a')!
    expect(anchor).not.toHaveAttribute('href')
    expect(anchor).toHaveAttribute('aria-disabled', 'true')
    fireEvent.click(anchor)
    expect(onBridge).not.toHaveBeenCalled()

    const button = screen.getByText('Mine').closest('button')!
    expect(button).toBeDisabled()
    fireEvent.click(button)
    expect(onMine).not.toHaveBeenCalled()
  })

  it('accepts a custom separator node', () => {
    const { container } = render(
      <Breadcrumb items={TRAIL.slice(0, 3)} separator={<span>✦</span>} />,
    )

    const knots = [...container.querySelectorAll(`.${styles['star-breadcrumb__separator']}`)]
    expect(knots).toHaveLength(2)
    knots.forEach((knot) => expect(knot).toHaveTextContent('✦'))
    expect(container.querySelectorAll('svg')).toHaveLength(0)
  })
})
