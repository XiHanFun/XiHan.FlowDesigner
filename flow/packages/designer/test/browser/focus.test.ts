/*
 * Copyright (c) 2021-Present XiHanFun and contributors.
 * Licensed under the MIT License. See LICENSE in the project root for license information.
 */

// 焦点与快捷键（真实 Chromium）：鼠标按下时焦点跟着走，按钮变得不可用时浏览器要不要把焦点收走，jsdom 都演不出来。

import type { XhFlowDesigner } from '../../src'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { userEvent } from 'vitest/browser'
import { defineFlowDesigner } from '../../src'
import { mount, nodes, part, unmountAll } from '../helpers'
import '@xihan-ui/styles/index.css'
import '@xihan-ui/designer-shell/style.css'
import '@xihan-flow/runtime/style.css'
import '../../style.css'

defineFlowDesigner()

beforeEach(() => {
  window.document.body.style.cssText = 'margin:0;block-size:100vh'
})

afterEach(unmountAll)

/** 挂上设计器，等外框排好、画布有了大小。 */
async function open(setup?: (designer: XhFlowDesigner) => void): Promise<XhFlowDesigner> {
  const designer = await mount((element) => {
    element.style.blockSize = '100%'
    setup?.(element)
  })
  await vi.waitFor(() => expect(part(designer, 'viewport')[0]!.clientWidth).toBeGreaterThan(300))
  return designer
}

/** 画布：能停焦点的那一层。 */
function canvas(designer: XhFlowDesigner): HTMLElement {
  return part(designer, 'viewport')[0]!
}

/** 物料面板里的一条。 */
function item(designer: XhFlowDesigner, id: string): HTMLElement {
  return designer.querySelector<HTMLElement>(`[data-part="palette"] button[data-part="item"][data-id="${id}"]`)!
}

/** 工具栏上的一条命令。 */
function command(designer: XhFlowDesigner, id: string): HTMLButtonElement {
  return designer.querySelector<HTMLButtonElement>(`[data-part="command-bar"] button[value="${id}"]`)!
}

/** 用真实的鼠标把一条物料拖到画布的空白处。 */
async function dragIn(designer: XhFlowDesigner, source: HTMLElement): Promise<void> {
  await userEvent.dragAndDrop(source, canvas(designer), { targetPosition: { x: 260, y: 420 } })
  await designer.updateComplete
}

/** 记下设计器派发 save 的次数。 */
function saves(designer: XhFlowDesigner): () => number {
  let count = 0
  designer.addEventListener('save', () => {
    count += 1
  })
  return () => count
}

/** 新建几个节点，等工具栏读到撤销、重做的可用状态。 */
async function addTasks(designer: XhFlowDesigner, count: number): Promise<void> {
  for (let index = 0; index < count; index++)
    designer.addNode('task')
  await settle(designer)
}

/** 设计器更新后再等两帧：按钮刚变得可用时，工具栏下一轮才认它是焦点位，真人的手没有这么快。 */
async function settle(designer: XhFlowDesigner): Promise<void> {
  await designer.updateComplete
  for (let frame = 0; frame < 2; frame++)
    await new Promise(resolve => window.requestAnimationFrame(resolve))
}

describe('画布的焦点', () => {
  it('从物料面板拖进节点后焦点交给画布，Ctrl+Z 直接撤销，不用先点一下画布', async () => {
    const designer = await open()
    await dragIn(designer, item(designer, 'task'))
    expect(designer.schema!.nodes).toHaveLength(4)
    expect(window.document.activeElement).toBe(canvas(designer))

    await userEvent.keyboard('{Control>}z{/Control}')
    expect(designer.schema!.nodes).toHaveLength(3)
  })

  it('物料来源的条目放下后焦点也交给画布', async () => {
    const insert = vi.fn()
    const designer = await open((element) => {
      element.extensions = [nodes, { id: 'stock', paletteSources: [{ id: 'mine', groups: () => [{ id: 'mine', label: '我的物料', items: [{ id: 'approval', label: '审批模板' }] }], insert }] }]
    })
    await dragIn(designer, await vi.waitFor(() => {
      const found = item(designer, 'approval')
      expect(found).not.toBeNull()
      return found
    }))
    expect(insert).toHaveBeenCalledOnce()
    expect(window.document.activeElement).toBe(canvas(designer))
  })

  it('点选节点、选中工具条出现后焦点还在画布上，方向键微移，Delete 删除', async () => {
    const designer = await open()
    await userEvent.click(designer.querySelector('[data-node-id="t"]')!)
    await vi.waitFor(() => expect(part(designer, 'toolbar')[0]!.hidden).toBe(false))
    await settle(designer)
    expect(window.document.activeElement).toBe(canvas(designer))

    await userEvent.keyboard('{ArrowRight}')
    expect(designer.schema!.nodes.find(node => node.id === 't')!.x).toBeGreaterThan(200)
    await userEvent.keyboard('{Delete}')
    expect(designer.schema!.nodes.map(node => node.id)).toEqual(['s', 'e'])
  })
})

describe('焦点停在工具栏时的快捷键', () => {
  it('点过撤销、重做之后，Ctrl+S 照样保存', async () => {
    const designer = await open()
    const saved = saves(designer)
    await addTasks(designer, 3)

    await userEvent.click(command(designer, 'undo'))
    await userEvent.keyboard('{Control>}s{/Control}')
    expect(saved()).toBe(1)

    await userEvent.click(command(designer, 'undo'))
    await userEvent.click(command(designer, 'redo'))
    await userEvent.keyboard('{Control>}s{/Control}')
    expect(saved()).toBe(2)
  })

  it('键盘操作工具栏时焦点不被抢走，方向键接着走', async () => {
    const designer = await open()
    const saved = saves(designer)
    await addTasks(designer, 2)

    command(designer, 'undo').focus()
    await userEvent.keyboard('{Enter}')
    expect(designer.schema!.nodes).toHaveLength(4)
    expect(window.document.activeElement).toBe(command(designer, 'undo'))

    await userEvent.keyboard('{Control>}s{/Control}')
    expect(saved()).toBe(1)
    expect(window.document.activeElement).toBe(command(designer, 'undo'))

    await settle(designer)
    await userEvent.keyboard('{ArrowRight}')
    expect(window.document.activeElement).toBe(command(designer, 'redo'))
  })

  it('不带 Ctrl 的键留给工具栏，画布上选中的节点不动', async () => {
    const designer = await open()
    designer.select({ nodes: ['t'] })
    await settle(designer)
    command(designer, 'zoom-in').focus()
    await userEvent.keyboard('{Delete}{Backspace}')
    expect(designer.schema!.nodes).toHaveLength(3)
  })

  it('在输入框里按 Ctrl+Z 是输入框自己的撤销，流程不动', async () => {
    const designer = await open()
    await addTasks(designer, 1)
    const search = designer.querySelector<HTMLInputElement>('[data-part="palette"] input')!
    await userEvent.click(search)
    await userEvent.keyboard('a')
    expect(search.value).toBe('a')
    await userEvent.keyboard('{Control>}z{/Control}')
    expect(search.value).toBe('')
    expect(designer.schema!.nodes).toHaveLength(4)
  })
})
