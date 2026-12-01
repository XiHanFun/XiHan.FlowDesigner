---
'@xihan-flow/core': minor
'@xihan-flow/runtime': minor
'@xihan-flow/designer': minor
---

**调整** `@xihan-ui/*` 的 peer 范围提到 `^6.0.1`：宿主要装 XiHan.UI 6.0 及以上。宿主自己用到 UI 的代码按 UI 的 6.0 升级须知迁移，`npx -y @xihan-ui/cli migrate 5 6` 能改写其中大部分。设计器自身的属性、事件与模板结构不变，外观随 UI 5.5 到 6.0 有几处变化：树的展开收起、列表增删与换位有了过渡，多选的树与列表改为行首勾选框，弹层从贴着锚点的那条边放大，面板关闭钮的叉收到 12px。
