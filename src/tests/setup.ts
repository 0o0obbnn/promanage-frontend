import { config } from '@vue/test-utils'
import { beforeEach, vi } from 'vitest'
import { defineComponent, h } from 'vue'
import { createPinia, setActivePinia } from 'pinia'

const routerMock = {
  push: vi.fn(),
  replace: vi.fn()
}

vi.mock('vue-router', async () => {
  const actual = await vi.importActual<typeof import('vue-router')>('vue-router')
  return {
    ...actual,
    useRouter: () => routerMock,
    useRoute: () => ({
      path: '/',
      query: {},
      params: {}
    })
  }
})

beforeEach(() => {
  setActivePinia(createPinia())
})

const createStorageMock = () => {
  let store: Record<string, string> = {}
  return {
    getItem: vi.fn((key: string) => store[key] ?? null),
    setItem: vi.fn((key: string, value: string) => {
      store[key] = String(value)
    }),
    removeItem: vi.fn((key: string) => {
      delete store[key]
    }),
    clear: vi.fn(() => {
      store = {}
    }),
    key: vi.fn((index: number) => Object.keys(store)[index] ?? null),
    get length() {
      return Object.keys(store).length
    }
  }
}

const renderSlot = (slots: Record<string, any>, name = 'default') => {
  return slots[name]?.()
}

const createAntStub = (tag = 'div') => defineComponent({
  setup(_, { slots, attrs }) {
    return () => h(tag, attrs, renderSlot(slots))
  }
})

config.global.renderStubDefaultSlot = true

// Mock Ant Design Vue message
config.global.mocks = {
  $message: {
    success: vi.fn(),
    error: vi.fn(),
    warning: vi.fn(),
    info: vi.fn()
  },
  $router: routerMock,
  $route: {
    path: '/',
    query: {},
    params: {}
  }
}

config.global.stubs = {
  'a-modal': defineComponent({
    props: ['open', 'visible', 'title'],
    emits: ['ok', 'cancel'],
    setup(props, { slots, emit }) {
      return () => h('div', { class: 'ant-modal' }, [
        h('div', { class: 'ant-modal-title' }, props.title),
        h('div', { class: 'ant-modal-body' }, renderSlot(slots)),
        h('div', { class: 'ant-modal-footer' }, [
          h('button', { onClick: () => emit('cancel') }, 'Cancel'),
          h('button', { onClick: () => emit('ok') }, 'OK')
        ])
      ])
    }
  }),
  'a-form': defineComponent({
    name: 'AForm',
    emits: ['submit'],
    setup(_, { slots, attrs, emit, expose }) {
      expose({
        validate: vi.fn(() => Promise.resolve()),
        resetFields: vi.fn(),
        clearValidate: vi.fn()
      })
      return () => h('form', {
        ...attrs,
        onSubmit: (event: Event) => {
          event.preventDefault()
          emit('submit', event)
        }
      }, renderSlot(slots))
    }
  }),
  'a-form-item': createAntStub('label'),
  'a-input': defineComponent({
    props: ['value', 'disabled', 'placeholder', 'name'],
    emits: ['update:value'],
    setup(props, { emit, attrs, expose }) {
      expose({ focus: vi.fn(), blur: vi.fn() })
      return () => h('input', {
        ...attrs,
        name: props.name,
        disabled: props.disabled,
        placeholder: props.placeholder,
        value: props.value,
        onInput: (event: Event) => emit('update:value', (event.target as HTMLInputElement).value)
      })
    }
  }),
  'a-textarea': defineComponent({
    props: ['value', 'placeholder'],
    emits: ['update:value'],
    setup(props, { emit, attrs }) {
      return () => h('textarea', {
        ...attrs,
        placeholder: props.placeholder,
        value: props.value,
        onInput: (event: Event) => emit('update:value', (event.target as HTMLTextAreaElement).value)
      })
    }
  }),
  'a-card': defineComponent({
    props: ['title'],
    setup(props, { slots, attrs }) {
      return () => h('section', attrs, [
        h('header', [
          h('span', props.title),
          renderSlot(slots, 'extra')
        ]),
        renderSlot(slots)
      ])
    }
  }),
  'a-spin': defineComponent({
    setup() {
      return () => h('div', { class: 'loading-spin' }, 'Loading...')
    }
  }),
  'a-empty': defineComponent({
    props: ['description'],
    setup(props) {
      return () => h('div', { class: 'empty-state' }, props.description || 'Empty')
    }
  }),
  'a-result': defineComponent({
    props: ['title', 'subTitle'],
    setup(props, { slots }) {
      return () => h('section', { class: 'ant-result' }, [
        h('h1', props.title),
        h('p', props.subTitle),
        renderSlot(slots, 'extra')
      ])
    }
  }),
  'a-space': createAntStub('div'),
  'a-button': createAntStub('button'),
  'a-collapse': createAntStub('div'),
  'a-collapse-panel': defineComponent({
    props: ['header'],
    setup(props, { slots }) {
      return () => h('section', [
        h('div', props.header),
        renderSlot(slots)
      ])
    }
  }),
  'a-drawer': defineComponent({
    props: ['open', 'visible', 'title'],
    emits: ['close'],
    setup(props, { slots, emit }) {
      return () => h('div', { class: 'ant-drawer' }, [
        h('div', { class: 'ant-drawer-title' }, props.title),
        h('div', { class: 'ant-drawer-body' }, renderSlot(slots)),
        h('button', { onClick: () => emit('close') }, 'Close')
      ])
    }
  }),
  'a-avatar': createAntStub('div'),
  'a-tooltip': createAntStub('div'),
  'a-badge': createAntStub('div'),
  'a-tag': createAntStub('span'),
  'a-divider': createAntStub('hr'),
  'a-dropdown': createAntStub('div'),
  'a-menu': createAntStub('ul'),
  'a-menu-item': createAntStub('li'),
  'a-tabs': createAntStub('div'),
  'a-tab-pane': createAntStub('div'),
  'a-select': createAntStub('div'),
  'a-select-option': createAntStub('div'),
  'a-checkbox': createAntStub('div'),
  'a-radio': createAntStub('div'),
  'a-radio-group': createAntStub('div'),
  'a-pagination': createAntStub('div'),
  'a-table': createAntStub('table'),
  'a-popconfirm': createAntStub('div'),
  'a-switch': createAntStub('div'),
  'a-input-number': createAntStub('div'),
  'a-breadcrumb': createAntStub('div'),
  'a-breadcrumb-item': createAntStub('div')
}

const localStorageMock = createStorageMock()
const sessionStorageMock = createStorageMock()

Object.defineProperty(window, 'localStorage', {
  configurable: true,
  value: localStorageMock
})

Object.defineProperty(window, 'sessionStorage', {
  configurable: true,
  value: sessionStorageMock
})

Object.defineProperty(globalThis, 'localStorage', {
  configurable: true,
  value: localStorageMock
})

Object.defineProperty(globalThis, 'sessionStorage', {
  configurable: true,
  value: sessionStorageMock
})

class MockNotification {
  static permission: NotificationPermission = 'default'
  static requestPermission = vi.fn(async () => MockNotification.permission)
  onclick: ((this: Notification, ev: Event) => any) | null = null

  constructor(
    public title: string,
    public options?: NotificationOptions
  ) {}

  close = vi.fn()
}

Object.defineProperty(window, 'Notification', {
  configurable: true,
  writable: true,
  value: MockNotification
})

Object.defineProperty(globalThis, 'Notification', {
  configurable: true,
  writable: true,
  value: MockNotification
})

class MockAudio {
  play = vi.fn(() => Promise.resolve())
  pause = vi.fn()
  currentTime = 0
}

Object.defineProperty(window, 'Audio', {
  configurable: true,
  writable: true,
  value: MockAudio
})

Object.defineProperty(globalThis, 'Audio', {
  configurable: true,
  writable: true,
  value: MockAudio
})

// Mock echarts to prevent canvas errors in jsdom
vi.mock('echarts', () => ({
  init: vi.fn(() => ({
    setOption: vi.fn(),
    resize: vi.fn(),
    dispose: vi.fn(),
    clear: vi.fn(),
    getDom: vi.fn(() => document.createElement('div')),
    getWidth: vi.fn(() => 0),
    getHeight: vi.fn(() => 0)
  })),
  use: vi.fn(),
  registerTheme: vi.fn(),
  registerMap: vi.fn()
}))

// Mock window.matchMedia
Object.defineProperty(window, 'matchMedia', {
  writable: true,
  value: vi.fn().mockImplementation(query => ({
    matches: false,
    media: query,
    onchange: null,
    addListener: vi.fn(),
    removeListener: vi.fn(),
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
    dispatchEvent: vi.fn()
  }))
})
