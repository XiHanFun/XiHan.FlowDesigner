/*
 * Copyright (c) 2021-Present XiHanFun and contributors.
 * Licensed under the MIT License. See LICENSE in the project root for license information.
 */

// 整页预览（/preview）里的设计器：打开一份费用审批流程，可以直接拖节点、连线、改属性。页面没有接后端，修改不保存。

import { xihanWorkflowZhCN } from '@xihan-flow/core/presets/xihan-workflow'
import { defineFlowDesigner } from '@xihan-flow/designer'
import { extensions, schema } from '../schemas/approval'
import '@xihan-ui/styles/index.css'
import '@xihan-ui/designer-shell/style.css'
import '@xihan-flow/runtime/style.css'
import '@xihan-flow/designer/style.css'

defineFlowDesigner()

export function mount(host: HTMLElement): () => void {
  const designer = document.createElement('xh-flow-designer')
  designer.extensions = extensions
  designer.paletteGroupOrder = ['human', 'control']
  designer.paletteGroupLabels = xihanWorkflowZhCN.categories
  designer.propertyGroupOrder = ['basic', 'participants', 'form', 'execution']
  designer.propertyGroupLabels = xihanWorkflowZhCN.groups
  designer.schema = schema
  // 设置不存盘，每次打开都是第一次：新手引导从「帮助」菜单开始
  designer.autoTour = false
  // 与文档页上的设计器各用一个草稿键，打开自动保存时草稿不串
  designer.draftKey = 'docs-preview'

  // slot="menubar-center" 的标题在菜单栏正中，slot="status-end" 的说明在状态栏右端
  const title = document.createElement('span')
  title.slot = 'menubar-center'
  title.textContent = '费用审批'
  const status = document.createElement('span')
  status.slot = 'status-end'
  status.textContent = '在线预览，修改不会保存'
  designer.append(title, status)

  host.append(designer)
  // 打开就看得到整张流程图
  designer.zoomToFit()
  return () => host.replaceChildren()
}
