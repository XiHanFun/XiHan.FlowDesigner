/*
 * Copyright (c) 2021-Present XiHanFun and contributors.
 * Licensed under the MIT License. See LICENSE in the project root for license information.
 */

// 新手引导什么时候自动开始（真实 Chromium）：画布的尺寸由浏览器排版后经 ResizeObserver 告知，jsdom 没有布局。

import type { XhDesignerTourElement } from '@xihan-ui/designer-shell'
import type { XhFlowDesigner } from '../../src'
import { DESIGNER_TOUR_DONE_KEY } from '@xihan-ui/designer-shell'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { defineFlowDesigner } from '../../src'
import { mount, part, unmountAll } from '../helpers'
import '@xihan-ui/styles/index.css'
import '@xihan-ui/designer-shell/style.css'
import '@xihan-flow/runtime/style.css'
import '../../style.css'

defineFlowDesigner()

/** 装设计器的容器，像宿主的弹窗。 */
let host: HTMLElement

/** 用例里页面上冒出的错误，ResizeObserver 一帧内派发不完也算。 */
let errors: string[] = []

function onError(event: ErrorEvent): void {
  errors.push(event.message)
}

beforeEach(() => {
  errors = []
  window.addEventListener('error', onError)
  window.document.body.style.cssText = 'margin:0;block-size:100vh'
  host = window.document.createElement('div')
  window.document.body.append(host)
})

afterEach(() => {
  unmountAll()
  host.remove()
  window.removeEventListener('error', onError)
})

const EMPTY = 'inline-size:0;block-size:0;overflow:hidden'
const FULL = 'inline-size:100%;block-size:100%;overflow:hidden'

/** 把设计器挂进还没有尺寸的容器，等几帧，画布仍然没有尺寸。 */
async function mountUnsized(setup?: (designer: XhFlowDesigner) => void, style = EMPTY): Promise<XhFlowDesigner> {
  host.style.cssText = style
  const designer = await mount((element) => {
    element.style.blockSize = '100%'
    element.autoTour = undefined
    setup?.(element)
  }, host)
  await settle()
  expect(part(designer, 'viewport')[0]!.clientWidth).toBe(0)
  return designer
}

/** 让容器铺满，等画布有了尺寸；只改容器的样式，不碰设计器。 */
async function reveal(designer: XhFlowDesigner): Promise<void> {
  host.style.cssText = FULL
  await vi.waitFor(() => expect(part(designer, 'viewport')[0]!.clientWidth).toBeGreaterThan(300))
}

/** 等几帧，让 ResizeObserver 与它引起的更新都走完。 */
async function settle(): Promise<void> {
  for (let frame = 0; frame < 6; frame++)
    await new Promise(resolve => window.requestAnimationFrame(resolve))
}

function tour(designer: XhFlowDesigner): XhDesignerTourElement {
  return designer.querySelector('xh-designer-tour')!
}

/** 引导此刻停在第几步，从 0 数。 */
function step(designer: XhFlowDesigner): number | undefined {
  return tour(designer).querySelector<HTMLElement & { value?: number }>('xh-tour')!.value
}

describe('自动开始新手引导', () => {
  it.each([
    ['尺寸为 0', EMPTY],
    ['藏着', 'display:none'],
  ])('挂上时容器%s：不开始；容器有了尺寸后自动开始，不用先操作，页面上不报错', async (_, style) => {
    const designer = await mountUnsized(undefined, style)
    expect(tour(designer).running).toBe(false)

    await reveal(designer)
    await vi.waitFor(() => expect(tour(designer).running).toBe(true))
    expect(step(designer)).toBe(0)
    await settle()
    expect(errors).toEqual([])
  })

  it('每个元素只看一次：引导收起后，画布的尺寸再变也不重新开始', async () => {
    const designer = await mountUnsized()
    await reveal(designer)
    await vi.waitFor(() => expect(tour(designer).running).toBe(true))
    tour(designer).stop()
    designer.settings = {}

    host.style.cssText = EMPTY
    await settle()
    await reveal(designer)
    await settle()
    expect(tour(designer).running).toBe(false)
  })

  it.each<[string, (designer: XhFlowDesigner) => void]>([
    ['autoTour 为 false', designer => (designer.autoTour = false)],
    ['设置里记过 help.tourDone', designer => (designer.settings = { [DESIGNER_TOUR_DONE_KEY]: true })],
  ])('%s时，容器有了尺寸也不开始', async (_, setup) => {
    const designer = await mountUnsized(setup)
    await reveal(designer)
    await settle()
    expect(tour(designer).running).toBe(false)
  })

  it('画布有尺寸之前宿主已经用 startTour() 开始：接着走，不从头再来', async () => {
    const designer = await mountUnsized()
    expect(designer.startTour()).toBe(true)
    await settle()
    window.document.querySelector<HTMLElement>('[data-scope="tour"][data-part="next-trigger"]')!.click()
    await vi.waitFor(() => expect(step(designer)).toBe(1))

    await reveal(designer)
    await settle()
    expect([tour(designer).running, step(designer)]).toEqual([true, 1])
  })
})
