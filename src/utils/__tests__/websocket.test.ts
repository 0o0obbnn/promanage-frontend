import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { WebSocketClient, WebSocketMessageType } from '../websocket-client'

// Mock WebSocket
class MockWebSocket {
  static CONNECTING = 0
  static OPEN = 1
  static CLOSING = 2
  static CLOSED = 3

  readyState = MockWebSocket.CONNECTING
  onopen: ((event: Event) => void) | null = null
  onmessage: ((event: MessageEvent) => void) | null = null
  onerror: ((event: Event) => void) | null = null
  onclose: ((event: CloseEvent) => void) | null = null

  constructor(public url: string) {
    // 模拟异步连接
    setTimeout(() => {
      this.readyState = MockWebSocket.OPEN
      if (this.onopen) {
        this.onopen(new Event('open'))
      }
    }, 10)
  }

  send(data: string) {
    // Mock send
  }

  close() {
    this.readyState = MockWebSocket.CLOSED
    if (this.onclose) {
      this.onclose(new CloseEvent('close'))
    }
  }
}

// 替换全局WebSocket
global.WebSocket = MockWebSocket as any


// ============================================================
// WebSocketManager security tests (src/utils/websocket.ts)
// ============================================================
import { WebSocketManager } from '../websocket'

const mgr_instances: any[] = []
const MgrMockWS = vi.fn((url: string) => {
  const inst = {
    url,
    readyState: 0,
    onopen: null as any,
    onclose: null as any,
    onerror: null as any,
    onmessage: null as any,
    send: vi.fn(),
    close: vi.fn(),
    triggerOpen() {
      this.readyState = 1
      this.onopen?.(new Event('open'))
    }
  }
  mgr_instances.push(inst)
  return inst
})

describe('WebSocketManager - token security', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    mgr_instances.length = 0
    global.WebSocket = MgrMockWS as any
  })

  afterEach(() => {
    global.WebSocket = MockWebSocket as any
  })

  it('does NOT include token in the WebSocket URL', () => {
    const mgr = new WebSocketManager({
      url: 'ws://localhost:8080/ws',
      token: 'super-secret-token',
      onMessage: () => {}
    })
    mgr.connect()
    const ws = mgr_instances[0]
    expect(ws.url).not.toContain('super-secret-token')
    expect(ws.url).not.toContain('token=')
    mgr.disconnect()
  })

  it('sends an auth frame as the first message after onopen fires', () => {
    const mgr = new WebSocketManager({
      url: 'ws://localhost:8080/ws',
      token: 'super-secret-token',
      onMessage: () => {}
    })
    mgr.connect()
    const ws = mgr_instances[0]
    ws.triggerOpen()

    expect(ws.send).toHaveBeenCalledTimes(1)
    const frame = JSON.parse(ws.send.mock.calls[0][0])
    expect(frame.type).toBe('auth')
    expect(frame.token).toBe('super-secret-token')
    mgr.disconnect()
  })
})
