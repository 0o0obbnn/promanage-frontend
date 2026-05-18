import { mount, flushPromises } from '@vue/test-utils'
import { describe, it, expect, beforeEach } from 'vitest'
import { createPinia, setActivePinia } from 'pinia'
import { createRouter, createMemoryHistory } from 'vue-router'
import CommandPalette from '../CommandPalette.vue'

const routes = [
  { path: '/', component: { template: '<div/>' } },
  { path: '/dashboard', component: { template: '<div/>' } },
  { path: '/tasks', component: { template: '<div/>' } },
]

function makeRouter() {
  return createRouter({ history: createMemoryHistory(), routes })
}

async function mountPalette() {
  setActivePinia(createPinia())
  const router = makeRouter()
  await router.push('/tasks')
  await router.isReady()
  const wrapper = mount(CommandPalette, {
    global: {
      plugins: [router],
      stubs: { Teleport: true, Transition: false },
    },
  })
  return { wrapper, router }
}

describe('CommandPalette', () => {
  beforeEach(() => {
    document.body.innerHTML = ''
  })

  it('is hidden by default', async () => {
    const { wrapper } = await mountPalette()
    expect(wrapper.find('.command-palette').exists()).toBe(false)
  })

  it('opens via exposed open() and renders both Bento zones', async () => {
    const { wrapper } = await mountPalette()
    ;(wrapper.vm as any).open()
    await flushPromises()
    expect(wrapper.find('.command-palette').exists()).toBe(true)
    expect(wrapper.find('.bento-main').exists()).toBe(true)
    expect(wrapper.find('.bento-side').exists()).toBe(true)
    expect(wrapper.find('.bento-footer').exists()).toBe(true)
  })

  it('toggles mode via Tab key', async () => {
    const { wrapper } = await mountPalette()
    ;(wrapper.vm as any).open()
    await flushPromises()
    expect(wrapper.find('.command-palette').classes()).toContain('mode-command')
    const evt = new KeyboardEvent('keydown', { key: 'Tab', bubbles: true })
    document.dispatchEvent(evt)
    await flushPromises()
    expect(wrapper.find('.command-palette').classes()).toContain('mode-agent')
  })

  it('shows ⌘K hint in header strip', async () => {
    const { wrapper } = await mountPalette()
    ;(wrapper.vm as any).open()
    await flushPromises()
    expect(wrapper.text()).toMatch(/⌘K|Cmd \+ K|⌘ K/)
  })

  it('renders all six command rows with monodot shortcut format', async () => {
    const { wrapper } = await mountPalette()
    ;(wrapper.vm as any).open()
    await flushPromises()
    const rows = wrapper.findAll('.command-row')
    expect(rows.length).toBe(6)
    expect(wrapper.text()).toContain('G·D')
  })

  it('closes on Escape', async () => {
    const { wrapper } = await mountPalette()
    ;(wrapper.vm as any).open()
    await flushPromises()
    const evt = new KeyboardEvent('keydown', { key: 'Escape', bubbles: true })
    document.dispatchEvent(evt)
    await flushPromises()
    expect(wrapper.find('.command-palette').exists()).toBe(false)
  })
})
