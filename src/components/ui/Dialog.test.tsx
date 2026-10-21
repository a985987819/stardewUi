import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { act, render, screen, fireEvent, waitFor } from '@testing-library/react'
import Dialog from './Dialog'
import { OVERLAY_ENTER_TOTAL_MS, OVERLAY_EXIT_TOTAL_MS } from './overlayMotion'
import styles from './Dialog.module.scss'

// Imported, not retyped: the exit deadline now includes the stylesheet's close
// delay, and a local copy of that number is exactly how the two drift apart.
const DIALOG_ENTER_MS = OVERLAY_ENTER_TOTAL_MS
const DIALOG_EXIT_MS = OVERLAY_EXIT_TOTAL_MS

describe('Dialog', () => {
  beforeEach(() => {
    vi.useFakeTimers({ shouldAdvanceTime: true })
  })

  afterEach(() => {
    // `Dialog.confirm` mounts its own root and removes it after the exit
    // animation. Switching back to real timers first would strand that timer,
    // so flush it here and drop anything still attached — otherwise the next
    // case finds two dialogs.
    try {
      act(() => {
        vi.advanceTimersByTime(DIALOG_EXIT_MS + 400)
      })
    } finally {
      document.querySelectorAll('#star-dialog-confirm-root').forEach((node) => node.remove())
      vi.useRealTimers()
    }
  })

  describe('基础渲染', () => {
    it('当open为false时不应该渲染', () => {
      render(<Dialog open={false} content="内容" typewriter={false} />)
      expect(screen.queryByText('内容')).not.toBeInTheDocument()
    })

    it('当open为true时应该渲染', async () => {
      render(<Dialog open={true} content="内容" typewriter={false} />)
      await waitFor(() => {
        expect(screen.getByText('内容')).toBeInTheDocument()
      })
    })

    it('应该渲染标题', async () => {
      render(<Dialog open={true} title="弹窗标题" content="内容" typewriter={false} />)
      await waitFor(() => {
        expect(screen.getByText('弹窗标题')).toBeInTheDocument()
      })
    })

    it('应该渲染内容', async () => {
      render(<Dialog open={true} content="弹窗内容" typewriter={false} />)
      await waitFor(() => {
        expect(screen.getByText('弹窗内容')).toBeInTheDocument()
      })
    })
  })

  describe('角色信息', () => {
    it('应该渲染角色名称', async () => {
      render(<Dialog open={true} content="内容" name="角色名" typewriter={false} />)
      await waitFor(() => {
        expect(screen.getByText('角色名')).toBeInTheDocument()
      })
    })

    it('应该渲染角色图片', async () => {
      render(
        <Dialog
          open={true}
          content="内容"
          name="角色名"
          image="/avatar.png"
          typewriter={false}
        />
      )
      await waitFor(() => {
        const img = screen.getByAltText('角色名')
        expect(img).toBeInTheDocument()
        expect(img).toHaveAttribute('src', '/avatar.png')
      })
    })
  })

  describe('操作按钮', () => {
    it('应该渲染默认的确认和取消按钮', async () => {
      render(<Dialog open={true} content="内容" typewriter={false} />)
      await waitFor(() => {
        expect(screen.getByText('确认')).toBeInTheDocument()
        expect(screen.getByText('取消')).toBeInTheDocument()
      })
    })

    it('当actions为null时不应该渲染按钮', async () => {
      render(<Dialog open={true} content="内容" actions={null} typewriter={false} />)
      await waitFor(() => {
        expect(screen.queryByText('确认')).not.toBeInTheDocument()
        expect(screen.queryByText('取消')).not.toBeInTheDocument()
      })
    })

    it('应该渲染自定义按钮', async () => {
      const customActions = [
        { label: '自定义1', onClick: vi.fn() },
        { label: '自定义2', variant: 'danger' as const, onClick: vi.fn() },
      ]
      render(<Dialog open={true} content="内容" actions={customActions} typewriter={false} />)
      await waitFor(() => {
        expect(screen.getByText('自定义1')).toBeInTheDocument()
        expect(screen.getByText('自定义2')).toBeInTheDocument()
      })
    })

    it('点击确认按钮应该触发onClose', async () => {
      const handleClose = vi.fn()
      render(<Dialog open={true} content="内容" onClose={handleClose} typewriter={false} />)

      await waitFor(() => {
        expect(screen.getByText('确认')).toBeInTheDocument()
      })

      fireEvent.click(screen.getByText('确认'))
      expect(handleClose).toHaveBeenCalledTimes(1)
    })

    it('点击取消按钮应该触发onClose', async () => {
      const handleClose = vi.fn()
      render(<Dialog open={true} content="内容" onClose={handleClose} typewriter={false} />)

      await waitFor(() => {
        expect(screen.getByText('取消')).toBeInTheDocument()
      })

      fireEvent.click(screen.getByText('取消'))
      expect(handleClose).toHaveBeenCalledTimes(1)
    })
  })

  describe('页脚', () => {
    it('omitting footer keeps the built-in actions and pager', async () => {
      render(<Dialog open content={['第一页', '第二页']} typewriter={false} />)

      await waitFor(() => {
        expect(document.querySelector(`.${styles['stardew-dialog__footer']}`)).toBeInTheDocument()
        expect(screen.getByText('1 / 2')).toBeInTheDocument()
      })

      fireEvent.keyDown(window, { key: 'ArrowRight' })
      await waitFor(() => {
        expect(screen.getByText('确认')).toBeInTheDocument()
        expect(screen.getByText('2 / 2')).toBeInTheDocument()
      })
    })

    it('removes the entire footer when footer is null', async () => {
      render(<Dialog open content="没有页脚的便笺" footer={null} typewriter={false} />)

      await waitFor(() => {
        expect(screen.getByText('没有页脚的便笺')).toBeInTheDocument()
      })

      expect(document.querySelector(`.${styles['stardew-dialog__footer']}`)).not.toBeInTheDocument()
      expect(screen.queryByText('确认')).not.toBeInTheDocument()
    })

    it('replaces the built-in footer with a caller-provided node', async () => {
      render(
        <Dialog
          open
          content={['第一页', '第二页']}
          footer={<button type="button">把钥匙放进背包</button>}
          typewriter={false}
        />
      )

      await waitFor(() => {
        expect(screen.getByRole('button', { name: '把钥匙放进背包' })).toBeInTheDocument()
      })

      expect(screen.queryByText('确认')).not.toBeInTheDocument()
      expect(screen.queryByText('1 / 2')).not.toBeInTheDocument()
      expect(document.querySelector(`.${styles['stardew-dialog__footer--custom']}`)).toBeInTheDocument()
    })
  })

  describe('出现与消失动效', () => {
    it('keeps the dialog mounted through its opening and closing states', async () => {
      const { rerender } = render(<Dialog open content="矿洞的门缓缓打开" typewriter={false} />)
      const dialog = document.querySelector(`.${styles['stardew-dialog']}`)

      expect(dialog).toHaveAttribute('data-state', 'opening')

      await act(async () => {
        vi.advanceTimersByTime(DIALOG_ENTER_MS + 24)
      })
      expect(dialog).toHaveAttribute('data-state', 'open')

      rerender(<Dialog open={false} content="矿洞的门缓缓打开" typewriter={false} />)
      await act(async () => {
        vi.advanceTimersByTime(24)
      })

      expect(dialog).toHaveAttribute('data-state', 'closing')
      expect(screen.getByText('矿洞的门缓缓打开')).toBeInTheDocument()

      await act(async () => {
        vi.advanceTimersByTime(DIALOG_EXIT_MS)
      })
      expect(screen.queryByText('矿洞的门缓缓打开')).not.toBeInTheDocument()
    })

    it('can disable the transition with motion={false}', async () => {
      const { rerender } = render(<Dialog open content="路过的公告" motion={false} typewriter={false} />)
      const dialog = document.querySelector(`.${styles['stardew-dialog']}`)

      expect(dialog).toHaveAttribute('data-state', 'open')

      rerender(<Dialog open={false} content="路过的公告" motion={false} typewriter={false} />)
      await waitFor(() => {
        expect(screen.queryByText('路过的公告')).not.toBeInTheDocument()
      })
    })
  })

  describe('分页功能', () => {
    it('应该显示分页指示器', async () => {
      const content = ['第一页', '第二页', '第三页']
      render(<Dialog open={true} content={content} typewriter={false} />)

      await waitFor(() => {
        expect(screen.getByText('1 / 3')).toBeInTheDocument()
      })
    })

    it('单页时默认不渲染分页', async () => {
      render(<Dialog open={true} content="只有一页" typewriter={false} />)

      await waitFor(() => {
        expect(screen.getByText('只有一页')).toBeInTheDocument()
      })
      expect(screen.queryByText('1 / 1')).not.toBeInTheDocument()
    })

    it('单页可以传 showPagination 强制显示分页', async () => {
      render(<Dialog open={true} content="只有一页" typewriter={false} showPagination />)

      await waitFor(() => {
        expect(screen.getByText('1 / 1')).toBeInTheDocument()
      })
    })

    it('多页可以传 showPagination={false} 关掉分页，键盘仍能翻页', async () => {
      render(<Dialog open={true} content={['第一页', '第二页']} typewriter={false} showPagination={false} />)

      await waitFor(() => {
        expect(screen.getByText('第一页')).toBeInTheDocument()
      })
      expect(screen.queryByText('1 / 2')).not.toBeInTheDocument()

      fireEvent.keyDown(window, { key: 'ArrowRight' })

      await waitFor(() => {
        expect(screen.getByText('第二页')).toBeInTheDocument()
      })
    })

    it('点击下一页应该切换到下一页内容', async () => {
      const content = ['第一页', '第二页']
      render(<Dialog open={true} content={content} typewriter={false} />)

      await waitFor(() => {
        expect(screen.getByText('第一页')).toBeInTheDocument()
      })

      const nextButton = screen.getAllByRole('button').find(
        btn => btn.getAttribute('title') === '下一页'
      )

      if (nextButton) {
        fireEvent.click(nextButton)
        await waitFor(() => {
          expect(screen.getByText('第二页')).toBeInTheDocument()
          expect(screen.getByText('2 / 2')).toBeInTheDocument()
        })
      }
    })

    it('在最后一页时下一页三角应该隐藏', async () => {
      const content = ['第一页', '第二页']
      render(<Dialog open={true} content={content} typewriter={false} />)

      await waitFor(() => {
        expect(screen.getByText('1 / 2')).toBeInTheDocument()
      })

      const nextButton = screen.getAllByRole('button').find(
        btn => btn.getAttribute('title') === '下一页'
      )

      if (nextButton) {
        fireEvent.click(nextButton)
        await waitFor(() => {
          expect(screen.queryByTitle('下一页')).not.toBeInTheDocument()
          expect(screen.getByText('2 / 2')).toBeInTheDocument()
        })
      }
    })

    it('在第一页时上一页三角应该隐藏', async () => {
      render(<Dialog open={true} content={['第一页', '第二页']} typewriter={false} />)

      await waitFor(() => {
        expect(screen.getByText('1 / 2')).toBeInTheDocument()
        expect(screen.queryByTitle('上一页')).not.toBeInTheDocument()
      })

      // 翻到第二页再翻回来，上一页三角重新出现
      fireEvent.keyDown(window, { key: 'ArrowRight' })
      await waitFor(() => {
        expect(screen.getByTitle('上一页')).toBeInTheDocument()
      })
    })
  })

  describe('遮罩层关闭', () => {
    it('defaults to focusing the app scene and can leave it unchanged on request', async () => {
      const appRoot = document.createElement('div')
      appRoot.dataset.starApp = 'true'
      document.body.append(appRoot)
      const { rerender, unmount } = render(<Dialog open content="内容" typewriter={false} />, { container: appRoot })

      await waitFor(() => {
        expect(appRoot).toHaveClass('stardew-dialog-page-focused')
      })

      rerender(<Dialog open content="内容" focusEffect={false} typewriter={false} />)
      expect(appRoot).not.toHaveClass('stardew-dialog-page-focused')

      unmount()
      appRoot.remove()
    })

    it('keeps the scene focused until every open dialog releases it', async () => {
      const appRoot = document.createElement('div')
      appRoot.dataset.starApp = 'true'
      document.body.append(appRoot)
      const { rerender, unmount } = render(
        <>
          <Dialog open content="第一封信" typewriter={false} />
          <Dialog open content="第二封信" typewriter={false} />
        </>,
        { container: appRoot }
      )

      await waitFor(() => {
        expect(appRoot).toHaveClass('stardew-dialog-page-focused')
      })

      rerender(<Dialog open content="第二封信" typewriter={false} />)
      expect(appRoot).toHaveClass('stardew-dialog-page-focused')

      unmount()
      expect(appRoot).not.toHaveClass('stardew-dialog-page-focused')
      appRoot.remove()
    })

    it('defaults to a viewport-centered dialog portal outside a transformed app root', async () => {
      const appRoot = document.createElement('div')
      appRoot.dataset.starApp = 'true'
      appRoot.style.transform = 'scale(0.965)'
      document.body.append(appRoot)

      const { unmount } = render(<Dialog open={true} content="内容" typewriter={false} />, { container: appRoot })

      await waitFor(() => {
        expect(screen.getByText('内容')).toBeInTheDocument()
      })

      const overlay = document.querySelector(`.${styles['stardew-dialog-overlay']}`)
      expect(overlay).toHaveClass(styles['stardew-dialog-overlay--center'])
      expect(overlay?.parentElement).toBe(document.body)

      unmount()
      appRoot.remove()
    })

    it('supports a full-width bottom-center placement', async () => {
      render(<Dialog open={true} placement="bottom" content="底部对话" typewriter={false} />)

      await waitFor(() => {
        expect(screen.getByText('底部对话')).toBeInTheDocument()
      })

      const overlay = document.querySelector(`.${styles['stardew-dialog-overlay']}`)
      const dialog = document.querySelector(`.${styles['stardew-dialog']}`)
      expect(overlay).toHaveClass(styles['stardew-dialog-overlay--bottom'])
      expect(dialog).toHaveClass(styles['stardew-dialog--bottom'])
    })

    it('defaults to a dark backdrop mask', async () => {
      render(<Dialog open={true} content="内容" typewriter={false} />)

      await waitFor(() => {
        expect(screen.getByText('内容')).toBeInTheDocument()
      })

      expect(document.querySelector(`.${styles['stardew-dialog-overlay--dark']}`)).toBeInTheDocument()
    })

    it('renders a light backdrop mask when requested', async () => {
      render(<Dialog open={true} content="内容" mask="light" typewriter={false} />)

      await waitFor(() => {
        expect(screen.getByText('内容')).toBeInTheDocument()
      })

      expect(document.querySelector(`.${styles['stardew-dialog-overlay--light']}`)).toBeInTheDocument()
    })

    it('点击遮罩层应该触发onClose', async () => {
      const handleClose = vi.fn()
      const { container } = render(
        <Dialog open={true} content="内容" onClose={handleClose} maskClosable={true} typewriter={false} />
      )

      await waitFor(() => {
        expect(screen.getByText('内容')).toBeInTheDocument()
      })

      const overlay = container.querySelector('.stardew-dialog-overlay')
      if (overlay) {
        fireEvent.click(overlay)
        expect(handleClose).toHaveBeenCalledTimes(1)
      }
    })

    it('当maskClosable为false时点击遮罩层不应该触发onClose', async () => {
      const handleClose = vi.fn()
      const { container } = render(
        <Dialog open={true} content="内容" onClose={handleClose} maskClosable={false} typewriter={false} />
      )

      await waitFor(() => {
        expect(screen.getByText('内容')).toBeInTheDocument()
      })

      const overlay = container.querySelector('.stardew-dialog-overlay')
      if (overlay) {
        fireEvent.click(overlay)
        expect(handleClose).not.toHaveBeenCalled()
      }
    })
  })

  describe('键盘事件', () => {
    it('按Escape键应该关闭弹窗', async () => {
      const handleClose = vi.fn()
      render(<Dialog open={true} content="内容" onClose={handleClose} maskClosable={true} typewriter={false} />)

      await waitFor(() => {
        expect(screen.getByText('内容')).toBeInTheDocument()
      })

      fireEvent.keyDown(window, { key: 'Escape' })
      expect(handleClose).toHaveBeenCalledTimes(1)
    })

    it('按右箭头键应该切换到下一页', async () => {
      render(<Dialog open={true} content={['第一页', '第二页']} typewriter={false} />)

      await waitFor(() => {
        expect(screen.getByText('第一页')).toBeInTheDocument()
      })

      fireEvent.keyDown(window, { key: 'ArrowRight' })

      await waitFor(() => {
        expect(screen.getByText('第二页')).toBeInTheDocument()
      })
    })

    it('按左箭头键应该切换到上一页', async () => {
      render(<Dialog open={true} content={['第一页', '第二页']} typewriter={false} />)

      await waitFor(() => {
        expect(screen.getByText('第一页')).toBeInTheDocument()
      })

      // 先切换到第二页
      fireEvent.keyDown(window, { key: 'ArrowRight' })
      await waitFor(() => {
        expect(screen.getByText('第二页')).toBeInTheDocument()
      })

      // 再切换回第一页
      fireEvent.keyDown(window, { key: 'ArrowLeft' })
      await waitFor(() => {
        expect(screen.getByText('第一页')).toBeInTheDocument()
      })
    })

    it('按Enter键应该切换到下一页', async () => {
      render(<Dialog open={true} content={['第一页', '第二页']} typewriter={false} />)

      await waitFor(() => {
        expect(screen.getByText('第一页')).toBeInTheDocument()
      })

      fireEvent.keyDown(window, { key: 'Enter' })

      await waitFor(() => {
        expect(screen.getByText('第二页')).toBeInTheDocument()
      })
    })
  })

  describe('打开状态变化', () => {
    it('重新打开时应该重置到第一页', async () => {
      const { rerender } = render(
        <Dialog open={true} content={['第一页', '第二页']} typewriter={false} />
      )

      await waitFor(() => {
        expect(screen.getByText('第一页')).toBeInTheDocument()
      })

      // 切换到第二页
      fireEvent.keyDown(window, { key: 'ArrowRight' })
      await waitFor(() => {
        expect(screen.getByText('第二页')).toBeInTheDocument()
      })

      // 关闭弹窗
      rerender(<Dialog open={false} content={['第一页', '第二页']} typewriter={false} />)

      // 重新打开
      rerender(<Dialog open={true} content={['第一页', '第二页']} typewriter={false} />)

      await waitFor(() => {
        expect(screen.getByText('第一页')).toBeInTheDocument()
      })
    })
  })

  /**
   * `content` used to be `string | string[]`. Everything the component does with
   * it — typewriter, paging — only makes sense for text, so a node was simply
   * not representable, and a dialog could not hold a form or a list.
   */
  describe('node content', () => {
    it('renders arbitrary nodes in the body without typing them out', async () => {
      render(
        <Dialog
          open={true}
          title="新建委托"
          content={
            <form aria-label="委托表单">
              <input aria-label="委托人" />
              <button type="submit">提交</button>
            </form>
          }
        />
      )

      await waitFor(() => {
        expect(screen.getByRole('form', { name: '委托表单' })).toBeInTheDocument()
      })
      expect(screen.getByLabelText('委托人')).toBeInTheDocument()
      // A node has no characters to reveal; treating it as "still typing" would
      // leave the footer behind an animation that never finishes.
      expect(screen.queryByText('等待标题完成...')).not.toBeInTheDocument()
    })

    it('still pages through an array of nodes', async () => {
      render(
        <Dialog
          open={true}
          content={[<p key="a">第一页节点</p>, <p key="b">第二页节点</p>]}
        />
      )

      await waitFor(() => {
        expect(screen.getByText('第一页节点')).toBeInTheDocument()
      })

      fireEvent.keyDown(window, { key: 'ArrowRight' })

      await waitFor(() => {
        expect(screen.getByText('第二页节点')).toBeInTheDocument()
      })
    })

    it('describes the dialog with its body', async () => {
      render(<Dialog open={true} title="提示" content="一句话说明" typewriter={false} />)

      const dialog = await screen.findByRole('dialog')
      const describedBy = dialog.getAttribute('aria-describedby')

      expect(describedBy).toBeTruthy()
      expect(document.getElementById(describedBy!)).toHaveTextContent('一句话说明')
    })
  })
});
