import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { waitFor, act, fireEvent } from '@testing-library/react'
import { message } from './Message'
import { MESSAGE_THEME_MAP } from './messageConfig'

describe('Message', () => {
  beforeEach(() => {
    vi.useFakeTimers({ shouldAdvanceTime: true })
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  const findMessageContent = (text: string): Element | null => {
    const allElements = Array.from(document.querySelectorAll('*'))
    return allElements.find((el) => el.textContent === text && el.children.length === 0) ?? null
  }

  const waitForMessage = async (text: string) => {
    await waitFor(() => {
      expect(findMessageContent(text)).not.toBeNull()
    })
  }

  const queryMessageContent = (text: string): Element | null => {
    const allElements = Array.from(document.querySelectorAll('*'))
    return allElements.find((el) => el.textContent === text && el.children.length === 0) ?? null
  }

  it('mounts the fixed message layer on document.body rather than a transformed app root', async () => {    const appRoot = document.createElement('div')
    appRoot.className = 'starApp'
    appRoot.style.transform = 'scale(0.965)'
    document.body.appendChild(appRoot)

    await act(async () => {
      message.info('视口定位消息', { duration: 0, position: 'top-left' })
    })

    await waitForMessage('视口定位消息')

    expect(document.getElementById('star-message-root')?.parentElement).toBe(document.body)
  })

  /**
   * `message.destroy()` is the "route changed" button: a toast fired by the page
   * you just left should not follow you to the next one.
   */
  describe('destroy', () => {
    it('clears every visible message at once', async () => {
      await act(async () => {
        message.info('第一条', { duration: 0 })
        message.error('第二条', { duration: 0 })
      })

      await waitForMessage('第一条')
      await waitForMessage('第二条')

      await act(async () => {
        message.destroy()
      })

      await waitFor(() => {
        expect(queryMessageContent('第一条')).toBeNull()
        expect(queryMessageContent('第二条')).toBeNull()
      })
    })

    it('keeps the host reusable after a destroy', async () => {
      await act(async () => {
        message.info('清理前', { duration: 0 })
      })
      await waitForMessage('清理前')

      await act(async () => {
        message.destroy()
      })

      await act(async () => {
        message.success('清理后', { duration: 0 })
      })

      await waitForMessage('清理后')
      expect(document.querySelectorAll('#star-message-root')).toHaveLength(1)
    })
  })

  describe('basic rendering', () => {
    it('renders a normal message', async () => {
      await act(async () => {
        message.normal('普通消息')
      })

      await waitForMessage('普通消息')
    })

    it('renders messages for all message types', async () => {
      await act(async () => {
        message.success('操作成功')
        message.info('信息提示')
        message.warning('警告提示')
        message.error('错误提示')
      })

      await waitFor(() => {
        expect(findMessageContent('操作成功')).not.toBeNull()
        expect(findMessageContent('信息提示')).not.toBeNull()
        expect(findMessageContent('警告提示')).not.toBeNull()
        expect(findMessageContent('错误提示')).not.toBeNull()
      })
    })

    it.each(['info', 'success', 'warning', 'error'] as const)(
      'uses the %s theme for the message surface and pixel frame',
      async (type) => {
        const content = `${type} 色消息`

        await act(async () => {
          message({ content, type, duration: 0 })
        })

        await waitForMessage(content)

        const contentNode = findMessageContent(content)
        let card = contentNode?.parentElement ?? null

        while (card && !card.style.getPropertyValue('--card-bg')) {
          card = card.parentElement
        }

        expect(card).not.toBeNull()
        expect(card?.style.getPropertyValue('--card-bg')).toBe(MESSAGE_THEME_MAP[type].fill.toLowerCase())
        expect(card?.style.getPropertyValue('--card-border-dark')).not.toBe(
          MESSAGE_THEME_MAP[type].fill.toLowerCase()
        )
      }
    )
  })

  describe('config invocation', () => {
    it('supports object-style calls', async () => {
      await act(async () => {
        message({ content: '配置对象消息', type: 'success' })
      })

      await waitForMessage('配置对象消息')
    })

    it('supports string shorthand calls', async () => {
      await act(async () => {
        message('字符串消息')
      })

      await waitForMessage('字符串消息')
    })

    it('applies position options passed to helper methods', async () => {
      await act(async () => {
        message.success('左下角消息', { position: 'bottom-left', duration: 0 })
        message.success('右下角消息', { position: 'bottom-right', duration: 0 })
      })

      await waitFor(() => {
        expect(findMessageContent('左下角消息')).not.toBeNull()
        expect(findMessageContent('右下角消息')).not.toBeNull()
      })

      const container = document.getElementById('star-message-root')
      expect(container?.querySelector('[class*="stardew-message-container--bottom-left"]')).toBeTruthy()
      expect(container?.querySelector('[class*="stardew-message-container--bottom-right"]')).toBeTruthy()
    })

    it.each([
      'top-left',
      'top',
      'top-right',
      'left',
      'center',
      'right',
      'bottom-left',
      'bottom',
      'bottom-right',
    ] as const)('renders a message in the %s position', async (position) => {
      const content = `${position} 位置消息`

      await act(async () => {
        message.info(content, { position, duration: 0 })
      })

      await waitForMessage(content)

      const container = document.getElementById('star-message-root')
      expect(container?.querySelector(`[class*="stardew-message-container--${position}"]`)).toBeTruthy()
    })

    it('supports position in the config object', async () => {
      await act(async () => {
        message({
          content: '配置位置消息',
          type: 'info',
          position: 'bottom-right',
          duration: 0,
        })
      })

      await waitForMessage('配置位置消息')

      const container = document.getElementById('star-message-root')
      expect(container?.querySelector('[class*="stardew-message-container--bottom-right"]')).toBeTruthy()
    })

    it('keeps supporting the legacy bottom alias', async () => {
      await act(async () => {
        message.success('兼容底部位置', { bottom: 'left', duration: 0 })
      })

      await waitForMessage('兼容底部位置')

      const container = document.getElementById('star-message-root')
      expect(container?.querySelector('[class*="stardew-message-container--bottom-left"]')).toBeTruthy()
    })
  })

  describe('duration', () => {
    it('closes automatically after the default duration', async () => {
      await act(async () => {
        message.success('自动关闭', 3000)
      })

      await waitForMessage('自动关闭')

      await act(async () => {
        vi.advanceTimersByTime(3500)
      })

      await waitFor(() => {
        expect(queryMessageContent('自动关闭')).toBeNull()
      })
    })

    it('supports a custom duration', async () => {
      await act(async () => {
        message.success('自定义关闭', 1000)
      })

      await waitForMessage('自定义关闭')

      await act(async () => {
        vi.advanceTimersByTime(1500)
      })

      await waitFor(() => {
        expect(queryMessageContent('自定义关闭')).toBeNull()
      })
    })

    it('does not auto-close when duration is 0', async () => {
      await act(async () => {
        message.info('不自动关闭', 0)
      })

      await waitForMessage('不自动关闭')

      await act(async () => {
        vi.advanceTimersByTime(10000)
      })

      expect(queryMessageContent('不自动关闭')).not.toBeNull()
    })
  })

  describe('manual close', () => {
    it('closes and calls onClose when calling the returned close method', async () => {
      let instance: { close: () => void }
      const onClose = vi.fn()

      await act(async () => {
        instance = message.success('通过方法关闭', { duration: 0, onClose })
      })

      await waitForMessage('通过方法关闭')

      await act(async () => {
        instance.close()
      })

      await waitFor(() => {
        expect(queryMessageContent('通过方法关闭')).toBeNull()
      })

      expect(onClose).toHaveBeenCalledTimes(1)
    })
  })

  describe('callbacks and layout', () => {
    it('calls onClose after auto closing', async () => {
      const onClose = vi.fn()

      await act(async () => {
        message({ content: '带回调的消息', duration: 1000, onClose })
      })

      await act(async () => {
        vi.advanceTimersByTime(1500)
      })

      await waitFor(() => {
        expect(onClose).toHaveBeenCalledTimes(1)
      })
    })

    it('renders the emoji icon area', async () => {
      await act(async () => {
        message.success('带 emoji 图标', 0)
      })

      await waitForMessage('带 emoji 图标')

      const allElements = Array.from(document.querySelectorAll('*'))
      const emojiElements = allElements.filter(
        (el) => el.textContent === '✅' && el.children.length === 0
      )
      expect(emojiElements.length).toBeGreaterThan(0)
    })

    it('calls onClick when the message surface is clicked', async () => {
      const onClick = vi.fn()

      await act(async () => {
        message.info('点击消息主体', { duration: 0, onClick })
      })

      await waitForMessage('点击消息主体')

      await act(async () => {
        fireEvent.click(findMessageContent('点击消息主体') as Element)
      })

      expect(onClick).toHaveBeenCalledTimes(1)
    })

    it('renders an action button and keeps its click separate from onClick', async () => {
      const onClick = vi.fn()
      const onActionClick = vi.fn()

      await act(async () => {
        message.info('收到南瓜', {
          duration: 0,
          onClick,
          action: { label: '接受', onClick: onActionClick },
        })
      })

      await waitForMessage('收到南瓜')
      const action = Array.from(document.querySelectorAll('button')).find(
        (button) => button.textContent === '接受'
      )

      expect(action).toBeTruthy()

      await act(async () => {
        fireEvent.click(action as HTMLButtonElement)
      })

      expect(onActionClick).toHaveBeenCalledTimes(1)
      expect(onClick).not.toHaveBeenCalled()
    })
  })

  describe('multiple messages', () => {
    it('renders multiple messages at once', async () => {
      await act(async () => {
        message('消息1', 0)
        message('消息2', 0)
        message('消息3', 0)
      })

      await waitFor(() => {
        expect(findMessageContent('消息1')).not.toBeNull()
        expect(findMessageContent('消息2')).not.toBeNull()
        expect(findMessageContent('消息3')).not.toBeNull()
      })
    })
  })
})
