/*
 * Copyright (c) 2021-Present XiHanFun and contributors.
 * Licensed under the MIT License. See LICENSE in the project root for license information.
 */

// @vitest-environment jsdom

import type { FlowDesignerContext, FlowDesignerExtension, XhFlowDesigner } from '../src'
import { DesignerExtensionError } from '@xihan-ui/designer-kit'
import { DESIGNER_SETTING_KEYS } from '@xihan-ui/designer-shell'
import { afterEach, describe, expect, it } from 'vitest'
import { defineFlowDesigner, FLOW_SETTING_KEYS, FLOW_SETTINGS_SECTION } from '../src'
import { mount, nodes, unmountAll } from './helpers'

defineFlowDesigner()

afterEach(() => {
  unmountAll()
  localStorage.clear()
})

async function settle(designer: XhFlowDesigner): Promise<void> {
  for (let round = 0; round < 3; round++) {
    await designer.updateComplete
    await designer.querySelector<HTMLElement & { updateComplete: Promise<unknown> }>('xh-designer-settings')!.updateComplete
    await Promise.resolve()
  }
}

function row(key: string): HTMLElement | null {
  return document.querySelector<HTMLElement>(`[data-setting="${key}"]`)
}

function pages(): string[] {
  return Array.from(document.querySelectorAll('xh-tabs [data-xh-part="list"] > button'), button => button.getAttribute('value')!)
}

function minimapRegion(designer: Element): HTMLElement {
  return designer.querySelector<HTMLElement>('[data-region="minimap"]')!
}

function panelSwitch(name: string): HTMLElement {
  return document.querySelector<HTMLElement>(`[data-part="panel-row"][data-panel="${name}"] [data-part="panel-visible"]`)!
}

describe('设置', () => {
  // 头一条要冷启动七页的设置对话框，机器忙时超过缺省的 5 秒
  it('openSettings 打开设置对话框：基础、语言、布局、工具栏在前，画布在后，帮助、快捷键、关于在最后；画布分区列出自动布局与吸附，基础里有主题色与状态栏', { timeout: 15_000 }, async () => {
    const designer = await mount()
    designer.openSettings('flow')
    await settle(designer)
    expect(pages()).toEqual(['general', 'language', 'layout', 'toolbar', 'flow', 'help', 'shortcuts', 'about'])
    expect([row('general.brand') !== null, row('language.locale') !== null]).toEqual([true, true])
    expect(['layoutDirection', 'nodeGap', 'layerGap', 'snap'].map(id => row(`flow.${id}`) !== null)).toEqual([true, true, true, true])
    expect(row('flow.minimap')).toBeNull()
    expect([row('general.theme') !== null, row('general.statusBar') !== null]).toEqual([true, true])
    expect(row('flow.layoutDirection')!.querySelector('xh-toggle-group')).not.toBeNull()
  })

  it('settingsPolicy 隐藏条目或整个分区，锁定的只读', async () => {
    const designer = await mount((element) => {
      element.settingsPolicy = { 'general': 'hidden', 'flow.snap': 'locked' }
    })
    designer.openSettings()
    await settle(designer)
    expect(pages()).toEqual(['language', 'layout', 'toolbar', 'flow', 'help', 'shortcuts', 'about'])
    expect(row('flow.snap')!.querySelector('xh-field')!.hasAttribute('read-only')).toBe(true)
  })

  it('在「布局」页关掉小地图：布局写进设置的 layout.panels、派发 settings-change，小地图收起；赋回 settings 打开它', async () => {
    const designer = await mount()
    designer.openSettings('layout')
    await settle(designer)
    expect(minimapRegion(designer).hidden).toBe(false)
    const changes: { key: string, value: unknown, settings: unknown }[] = []
    designer.addEventListener('settings-change', event => changes.push((event as CustomEvent).detail))
    panelSwitch('minimap').dispatchEvent(new CustomEvent('checked-change', { detail: { checked: false }, bubbles: true }))
    await settle(designer)
    expect(changes.map(change => change.key)).toEqual(['layout.panels'])
    expect(changes[0]!.value).toMatchObject({ hidden: ['history', 'minimap'] })
    expect(designer.settings).toEqual({ 'layout.panels': changes[0]!.value })
    expect(minimapRegion(designer).hidden).toBe(true)
    designer.settings = {}
    await settle(designer)
    expect(minimapRegion(designer).hidden).toBe(false)
  })

  it('自动布局没给的方向与间距取设置；命令与扩展从上下文的 settings 读到缺省值与写了的值', async () => {
    const seen: FlowDesignerContext['settings'][] = []
    const probe: FlowDesignerExtension = { id: 'probe', commands: [{ id: 'probe.read', label: 'Read', placement: ['toolbar'], run: context => void seen.push(context.settings) }] }
    const designer = await mount((element) => {
      element.extensions = [nodes, probe]
      // 宿主经包入口的常量给设置，不手写键
      element.settings = { [FLOW_SETTING_KEYS.layoutDirection]: 'LR', [FLOW_SETTING_KEYS.layerGap]: 100 }
    })
    const at = (id: string): { x: number, y: number, width: number, height: number } => designer.schema.nodes.find(node => node.id === id)!
    designer.autoLayout()
    expect([at('t').x - at('s').x - at('s').width, at('t').y]).toEqual([100, at('s').y])
    designer.autoLayout({ direction: 'TB' })
    expect(at('t').y - at('s').y - at('s').height).toBe(100)
    await designer.updateComplete
    designer.querySelector<HTMLButtonElement>('[data-part="command-bar"] button[value="probe.read"]')!.click()
    expect(seen[0]).toMatchObject({ 'flow.layoutDirection': 'LR', 'flow.nodeGap': 24, 'flow.layerGap': 100, 'flow.snap': true })
    expect([FLOW_SETTINGS_SECTION, Object.values(FLOW_SETTING_KEYS).every(key => key.startsWith(`${FLOW_SETTINGS_SECTION}.`))]).toEqual(['flow', true])
  })

  it('主题与主题色落在设计器元素上：亮暗写 data-theme，预设主题色写 data-brand（主题色内置，宿主不传预设），跟随页面时去掉', async () => {
    const designer = await mount((element) => {
      element.settings = { 'general.theme': 'dark' }
    })
    expect(['brands', 'registerBrand'].some(name => name in designer)).toBe(false)
    expect(designer.getAttribute('data-theme')).toBe('dark')
    designer.settings = { 'general.brand': 'green' }
    await designer.updateComplete
    expect([designer.getAttribute('data-theme'), designer.getAttribute('data-brand')]).toEqual(['light', 'green'])
    designer.settings = {}
    await designer.updateComplete
    expect([designer.hasAttribute('data-theme'), designer.hasAttribute('data-brand')]).toEqual([false, false])
  })

  it('设置里选了语言：设计器根交出这一语言的配置，设计器自己、外壳零件与 UI 元素的文案都换，页面别处照旧；跟随页面换回来', async () => {
    const designer = await mount()
    const label = (): string | null => designer.querySelector('[data-part="command-bar"] xh-toolbar [data-xh-part="root"]')!.getAttribute('aria-label')
    const name = (id: string): string | null => designer.querySelector(`[data-part="command-bar"] button[value="${id}"]`)!.getAttribute('aria-label')
    expect([label(), name('undo'), name('auto-layout')]).toEqual(['Designer actions', 'Undo', 'Auto layout'])
    designer.settings = { [DESIGNER_SETTING_KEYS.language]: 'zh-CN' }
    for (let round = 0; round < 300 && designer.xhConfig.locale !== 'zh-CN'; round++)
      await new Promise(resolve => setTimeout(resolve, 10))
    await designer.updateComplete
    await designer.updateComplete
    expect([designer.xhConfig.locale, label(), name('undo'), name('auto-layout')]).toEqual(['zh-CN', '设计器操作', '撤销', '自动布局'])
    expect(designer.xhConfig.translations).toHaveProperty(['xh-flow-designer'])
    designer.settings = {}
    await designer.updateComplete
    await designer.updateComplete
    expect([designer.xhConfig, label()]).toEqual([{}, 'Designer actions'])
  })

  it('给了 settingsStorageKey：没赋 settings 时从存储读，对话框里改了就写回；读出的不是对象时派发 settings-storage-error', async () => {
    localStorage.setItem('flow-settings', JSON.stringify({ 'flow.snap': false }))
    const designer = await mount(element => (element.settingsStorageKey = 'flow-settings'))
    expect(designer.settings).toEqual({ 'flow.snap': false })
    designer.openSettings('layout')
    await settle(designer)
    panelSwitch('palette').dispatchEvent(new CustomEvent('checked-change', { detail: { checked: false }, bubbles: true }))
    expect(JSON.parse(localStorage.getItem('flow-settings')!)).toMatchObject({ 'flow.snap': false, 'layout.panels': { hidden: ['history', 'palette'] } })

    localStorage.setItem('broken', '[1]')
    const errors: unknown[] = []
    await mount((element) => {
      element.addEventListener('settings-storage-error', event => errors.push((event as CustomEvent).detail))
      element.settingsStorageKey = 'broken'
    })
    expect(errors).toEqual([expect.objectContaining({ operation: 'read', key: 'broken' })])
  })

  it('扩展登记的设置分区放进对话框；分区 id 与 flow 或内建的分区 id 重名时赋值即抛错', async () => {
    const section = { id: 'acme', label: 'Acme', order: 200, items: [{ path: ['token'], label: 'Token', control: { kind: 'text' as const, secret: true } }] }
    const designer = await mount(element => (element.extensions = [nodes, { id: 'acme', settings: [section] }]))
    designer.openSettings('acme')
    await settle(designer)
    expect(pages()).toEqual(['general', 'language', 'layout', 'toolbar', 'flow', 'acme', 'help', 'shortcuts', 'about'])
    expect(row('acme.token')!.querySelector('xh-password-input')).not.toBeNull()
    const before = designer.extensions
    for (const id of ['flow', 'general', 'layout', 'toolbar', 'help', 'shortcuts', 'about']) {
      const assign = (): unknown => (designer.extensions = [nodes, { id: 'acme', settings: [{ ...section, id }] }])
      expect(assign).toThrow(DesignerExtensionError)
    }
    expect(designer.extensions).toBe(before)
  })

  it('工具栏显示方式取设置里的 toolbar.display，缺省只显示图标', async () => {
    const designer = await mount()
    const shell = (): Element => designer.querySelector('xh-tooltip[data-scope="designer-commands"]')!
    expect(shell().getAttribute('data-display')).toBe('icon')
    designer.settings = { [DESIGNER_SETTING_KEYS.toolbarDisplay]: 'both' }
    await designer.updateComplete
    expect(shell().getAttribute('data-display')).toBe('both')
    designer.settings = { [DESIGNER_SETTING_KEYS.toolbarDisplay]: 'text' }
    await designer.updateComplete
    expect(shell().getAttribute('data-display')).toBe('text')
  })

  it('设置里关掉状态栏：外框不登记状态栏；这时关掉一块面板，布局与状态栏开关都留在设置里，再打开状态栏照样出现', async () => {
    const designer = await mount()
    const frame = designer.querySelector<HTMLElement & { showsPanel: (name: string) => boolean, updateComplete: Promise<unknown> }>('xh-designer-frame')!
    await frame.updateComplete
    expect(frame.showsPanel('status')).toBe(true)
    designer.settings = { 'general.statusBar': false }
    await designer.updateComplete
    await frame.updateComplete
    expect(frame.showsPanel('status')).toBe(false)
    frame.querySelector<HTMLButtonElement>('[data-region="palette"] [data-part="panel-close"]')!.click()
    await designer.updateComplete
    expect(designer.settings).toMatchObject({ 'general.statusBar': false, 'layout.panels': { hidden: ['history', 'palette'] } })
    designer.settings = {}
    await designer.updateComplete
    await frame.updateComplete
    expect(frame.showsPanel('status')).toBe(true)
  })

  it('吸附对齐按设置开关：关掉后拖动不吸附其它节点', async () => {
    const designer = await mount((element) => {
      element.settings = { 'flow.snap': false }
    })
    const transform = designer.querySelector<HTMLElement & { getSnap?: () => { targets?: readonly unknown[] } | undefined }>('xh-designer-transform')!
    expect(transform.getSnap!()?.targets ?? []).toEqual([])
    designer.settings = {}
    await designer.updateComplete
    expect((transform.getSnap!()?.targets ?? []).length).toBeGreaterThan(0)
  })
})
