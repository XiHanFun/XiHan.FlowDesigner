# @xihan-flow/runtime

## 1.3.0

### Minor Changes

- c471803: **调整** `@xihan-ui/*` 的 peer 依赖范围升到 `^6.4.0`，宿主要把 XiHan.UI 一起升到 6.4.0 及以上。设计器的确认框直接显示图标，不再垫圆底。

### Patch Changes

- Updated dependencies [c471803]
  - @xihan-flow/core@1.3.0

## 1.2.2

### Patch Changes

- @xihan-flow/core@1.2.2

## 1.2.1

### Patch Changes

- 14a89ab: **调整** `@xihan-ui/*` 的 peer 依赖范围升到 `^6.3.1`，宿主要把 XiHan.UI 一起升到 6.3.1 及以上。撤销撤到底、重做到头时，焦点留在工具栏的按钮上，接着按快捷键照常起作用。
- Updated dependencies [14a89ab]
  - @xihan-flow/core@1.2.1

## 1.2.0

### Minor Changes

- 3aad98f: **新增** 节点面板带搜索框，按名称过滤节点类型。语言包新增 `paletteSearch`、`paletteNoMatches`。
- 0dde1d4: **调整** `@xihan-ui/*` 的 peer 依赖范围升到 `^6.3.0`，宿主要把 XiHan.UI 一起升到 6.3.0 及以上。设计器的左、右、下三栏随之改成一栏一个面板，栏里的内容用选项卡翻页，选项卡可以拖到别的栏、调先后或浮出；属性面板的标题排在控件左边，数字、开关与颜色两条并排。以前存下的面板布局照样读入，同一栏里各面板的高度不再起作用。

### Patch Changes

- Updated dependencies [0dde1d4]
  - @xihan-flow/core@1.2.0

## 1.1.0

### Minor Changes

- 9087bf5: **调整** `@xihan-ui/*` 的 peer 范围提到 `^6.0.1`：宿主要装 XiHan.UI 6.0 及以上。宿主自己用到 UI 的代码按 UI 的 6.0 升级须知迁移，`npx -y @xihan-ui/cli migrate 5 6` 能改写其中大部分。设计器自身的属性、事件与模板结构不变，外观随 UI 5.5 到 6.0 有几处变化：树的展开收起、列表增删与换位有了过渡，多选的树与列表改为行首勾选框，弹层从贴着锚点的那条边放大，面板关闭钮的叉收到 12px。

### Patch Changes

- Updated dependencies [9087bf5]
  - @xihan-flow/core@1.1.0

## 1.0.0

### Major Changes

- 232daca: **新增** 首次发布，以原生 Web Components 交付，不绑定前端框架。

  - `@xihan-flow/core`：流程定义的结构（节点、连线、业务数据与扩展数据）、读入检查、校验与问题码、编辑操作（每一步都能求出逆操作）、连线几何、节点类型登记与扩展合并。纯 TypeScript，不依赖 DOM。`@xihan-flow/core/presets/xihan-workflow` 是 XiHan 工作流引擎的节点预设，节点与引擎的活动类型一一对应，流程定义与引擎定义能互相转换。
  - `@xihan-flow/runtime`：`<xh-flow-viewer>` 按节点类型画出流程，标出运行状态与高亮，缩放、平移、定位节点，导出图片；直角连线路由；与 XiHan.UI 内建语言一一对应的界面语言包（`@xihan-flow/runtime/locale`），查看器与设计器共用。
  - `@xihan-flow/designer`：`<xh-flow-designer>` 可视化设计器，包括物料拖放、连线与改连、对齐吸附、拖动画布、选中工具条、自动布局、属性面板、问题列表、流程结构面板、小地图、撤销重做（每一步带说明，另有历史记录面板）、剪贴板与导出图片。最上一条是菜单栏（文件、编辑、视图、帮助，F10 进入），下面是可以定制的工具栏，最下一条是状态栏；宿主的模板标题可以放在菜单栏正中，保存状态放在状态栏右端。设置对话框分基础（主题与主题色、状态栏、自动保存本机草稿、开发者模式与调试日志）、语言、布局、工具栏、画布，以及帮助、快捷键、关于三页，主题与语言只作用于设计器；另有新手引导与开发者模式下整份定义的 JSON 编辑。面板能换栏、收成标题条与浮出，布局随设置保存。节点类型、属性、编辑方式、校验规则、节点渲染、属性编辑器、命令、面板、物料来源、设置分区、引导步骤与导入导出都能经 `extensions` 登记；宿主与扩展可以按 id 执行命令、把剪贴板内容粘贴到指定位置。

### Patch Changes

- 4899ad5: **调整** `@xihan-ui/*` 的 peer 范围提到 `^5.4.0`：宿主要装 XiHan.UI 5.4.0 及以上。设计器的外观随 UI 变化：缺省品牌色换成偏紫的靛蓝，要保留原来的蓝色，在主题根上写 `data-brand="indigo"`；圆角、聚焦环与面板分组的箭头位置都有调整；问题面板的筛选和属性面板、设置里的按钮组，选中项改为实心主色、字反白。工具栏钮的提示压在下拉或菜单上面时，按空白处会一并收起；按下带提示的钮后，提示不再重新弹出。
- Updated dependencies [232daca]
- Updated dependencies [4899ad5]
  - @xihan-flow/core@1.0.0

## 1.0.0-rc.2

### Patch Changes

- 6167311: **调整** `@xihan-ui/*` 的 peer 范围提到 `^5.1.0`：宿主要装 XiHan.UI 5.1.0 及以上，设计器的关闭钮与外壳的流畅度改进都在这一版里。
- Updated dependencies [6167311]
  - @xihan-flow/core@1.0.0-rc.2

## 1.0.0-rc.1

### Major Changes

- a15f650: **新增** 首次发布，以原生 Web Components 交付，不绑定前端框架。

  - `@xihan-flow/core`：流程定义的结构（节点、连线、业务数据与扩展数据）、读入检查、校验与问题码、编辑操作（每一步都能求出逆操作）、连线几何、节点类型登记与扩展合并。纯 TypeScript，不依赖 DOM。`@xihan-flow/core/presets/xihan-workflow` 是 XiHan 工作流引擎的节点预设，节点与引擎的活动类型一一对应，流程定义与引擎定义能互相转换。
  - `@xihan-flow/runtime`：`<xh-flow-viewer>` 按节点类型画出流程，标出运行状态与高亮，缩放、平移、定位节点，导出图片；直角连线路由；与 XiHan.UI 内建语言一一对应的界面语言包（`@xihan-flow/runtime/locale`），查看器与设计器共用。
  - `@xihan-flow/designer`：`<xh-flow-designer>` 可视化设计器，包括物料拖放、连线与改连、对齐吸附、拖动画布、选中工具条、自动布局、属性面板、问题列表、流程结构面板、小地图、撤销重做（每一步带说明，另有历史记录面板）、剪贴板与导出图片。最上一条是菜单栏（文件、编辑、视图、帮助，F10 进入），下面是可以定制的工具栏，最下一条是状态栏；宿主的模板标题可以放在菜单栏正中，保存状态放在状态栏右端。设置对话框分基础（主题与主题色、状态栏、自动保存本机草稿、开发者模式与调试日志）、语言、布局、工具栏、画布，以及帮助、快捷键、关于三页，主题与语言只作用于设计器；另有新手引导与开发者模式下整份定义的 JSON 编辑。面板能换栏、收成标题条与浮出，布局随设置保存。节点类型、属性、编辑方式、校验规则、节点渲染、属性编辑器、命令、面板、物料来源、设置分区、引导步骤与导入导出都能经 `extensions` 登记；宿主与扩展可以按 id 执行命令、把剪贴板内容粘贴到指定位置。

### Patch Changes

- Updated dependencies [a15f650]
  - @xihan-flow/core@1.0.0-rc.1
