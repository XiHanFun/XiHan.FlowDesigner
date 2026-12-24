# AGENTS.md

本文件约束在 XiHan.FlowDesigner 仓库内工作的 AI Agent。回答和提交说明使用中文；代码标识、公开 API 与标准术语保持英文。

## 仓库概览

XiHan.FlowDesigner 是框架无关的可视化流程设计器，以原生 Web Components 交付，任何前端项目都能使用。本仓库是开源版（MIT），必须能独立安装、构建和使用，不接收依赖私有包的代码。

### 技术栈

| 技术 | 用途 |
| --- | --- |
| Node.js | 脚本、构建与测试 |
| pnpm | 工作区包管理 |
| TypeScript | 类型与源码 |
| tsdown | 库打包（ESM only） |
| Vitest | 单元测试（jsdom）与浏览器测试（Playwright 的 Chromium） |
| Web Components（Light DOM） | 对外交付形态 |
| ESLint + oxlint（@antfu/eslint-config） | Lint |

Node.js 与 pnpm 的最低版本见 `flow/package.json` 的 `engines`，其余依赖的版本见 `flow/pnpm-workspace.yaml` 的 catalog。

## 开始前必须做

按任务读取 `.agents/skills/` 下对应的技能（`.claude/skills` 链接到这里），只加载用得上的：

| 技能 | 用途 |
| --- | --- |
| `designer-development` | 实现、修复流程定义、查看器、设计器与扩展点：分层、对外契约、复用 XiHan.UI、门禁 |
| `workflow-preset` | 让 XiHan 工作流引擎预设跟上 XiHan.Framework 工作流的活动与定义，跑一致性用例 |
| `docs-site` | 文档站的正文、示例、参考页、导航、更新日志与机读资产 |
| `test-review` | 审查测试是否有效、重复或锁定实现细节 |
| `version-release` | 定版本、rc 预发布、打标签发 npm、发完核对 dist-tags |
| `commit-msg` · `create-pr` · `changelog-collect` · `issue-reply` | 提交信息、PR、更新日志与 Issue 回复 |

## 目录结构

```text
/
├─ AGENTS.md
├─ CLAUDE.md -> AGENTS.md         # Claude Code 仓库指令入口
├─ .agents/skills/                # 按任务划分的仓库技能
├─ .claude/skills -> ../.agents/skills  # Claude Code 技能入口
├─ .github/ .gitee/ .gitcode/     # 三平台 Issue / PR 模板，GitHub 另有 CI 与发版工作流
├─ docs/                            # 产品文档站（VitePress，独立的 pnpm 项目）
└─ flow/                           # pnpm monorepo 根
   ├─ .changeset/                 # changesets 配置与待发布的变更集
   ├─ scripts/test.mjs            # 测试运行器：本机一次只跑一个包
   ├─ scripts/release/            # 发版脚本：VersionUpgrade、锁步与标签核对、产物契约、预发布版跟上 latest、冒烟（smoke/ 是冒烟用的宿主项目模板）
   └─ packages/
      ├─ core/                    # @xihan-flow/core：模型层，纯 TS，不碰 DOM
      ├─ runtime/                 # @xihan-flow/runtime：业务页面用的运行时元素
      └─ designer/                # @xihan-flow/designer：设计器元素
```

仓库根没有 package.json，库命令在 `flow/` 执行，文档站命令在 `docs/` 执行。

## 常用命令（`flow/`）

| 任务 | 命令 |
| --- | --- |
| 安装 | `pnpm install --frozen-lockfile` |
| 开发预览 | 构建后在 `docs/` 跑 `pnpm dev`，打开 `/preview` |
| 构建 | `pnpm build` |
| 类型检查 | `pnpm typecheck` |
| 单测（一次一个包，没有全量入口） | `pnpm test <包>`，如 `pnpm test core`（`--list` 列出包；会先构建它的上游包） |
| 单测里的某几份用例 | `pnpm --filter @xihan-flow/<包> exec vitest run <用例名>` |
| 浏览器测试（一次一个包；真实 Chromium，首次先 `pnpm exec playwright install chromium`） | `pnpm test:browser designer` |
| Lint | `pnpm lint` |
| 产物契约（publint + attw，先 build） | `pnpm gate:publish` |
| 冒烟（在临时空项目里装包、类型检查与打包） | `pnpm smoke --pack`（要连同同级 XiHan.UI 未发版的改动一起验时加 `--ui ../../XiHan.UI/ui`） |
| 写变更集 | `pnpm changeset` |

`pnpm build` 按依赖拓扑依次构建 core、runtime、designer。runtime 与 designer 经包的 `exports` 读取上游 dist，改了上游先重建再验证下游。

界面改动在文档站的整页预览里看：先在 `flow/` 构建（只改了一个包就只构建它，如 `pnpm --filter @xihan-flow/designer build`），再在 `docs/` 跑 `pnpm dev`，打开 `/preview`。根仓 `.claude/launch.json` 登记为 `xihan-docs-flow`，地址是 http://localhost:5188/preview。文档站经 `link:` 读各包的 dist，改了源码要重新构建才看得到。

## 测试

### 分包跑，禁止全量

本机跑测试必须分包，一次只跑一个包，跑完一个再跑下一个；绝对禁止全量单测。几个包一起跑会同时起多组测试进程，把开发机占满。

- 单测用 `pnpm test <包>`，浏览器测试用 `pnpm test:browser <包>`。不写包名或写几个包，脚本直接拒绝；不改脚本、不设 `GITHUB_ACTIONS` 去绕开它。
- 不用别的写法凑出全量：不跑 `pnpm -r test`、不带用例名的 `pnpm -r exec vitest`，不写循环把所有包依次跑完，不同时开几个测试命令。
- 只跑改动影响到的包：先跑被改处的那几份用例，再跑所在的包；改了上游包的公开面，再逐个跑受影响的下游包。没跑的包如实写明。
- 先测试，后门禁：等受影响包的测试跑完、结果出来并通过，再跑 Lint、构建、类型检查与其余门禁；测试运行时不同时跑它们，测试红了先修。
- worker 数用脚本的缺省值，不往上调；中途停掉测试后，确认它起的子进程也退出了。
- 全部包都过一遍只由 CI 做。

## 文档站（`docs/`）

产品文档站用 VitePress 加组织统一主题 `@xihanfun/vitepress-theme`，做法与打印设计器的文档站一致。

| 任务 | 命令（在 `docs/`） |
| --- | --- |
| 安装 | `pnpm install --frozen-lockfile` |
| 开发 | `pnpm dev`（根仓 `.claude/launch.json` 登记为 `xihan-docs-flow`，端口 5188） |
| 构建 | `pnpm build`（站内死链会让构建失败） |
| 重新生成参考页 | `pnpm gen`；`pnpm gate:gen` 只比对、不写文件 |
| 示例类型检查 | `pnpm typecheck` |
| 示例流程定义读入并校验，核对正文引用的示例 | `pnpm check:examples` |
| Lint | `pnpm lint` |

- 流程三个包经 `link:` 读 `flow/packages/*` 的产物，先在 `flow/` 构建；`@xihan-ui/*` 用 npm 上的正式包，版本范围与 `flow/` 的 catalog 一致。站点是宿主，装流程各包的全部 `@xihan-ui/*` peer，`.vitepress/config.ts` 用 `resolve.dedupe` 让 `link:` 进来的流程包也从站点根目录解析，页面上只有一份 UI（两份时全局语言等配置只落在一份上）；流程包加了 peer 而站点没装，构建直接报错。
- `docs/reference/` 由 `scripts/gen-reference.mjs` 从源码生成（TypeScript 源码注释、`DEFAULT_ISSUE_SEVERITY` 与 `flowZhCN` 的问题说明；扩展从 XiHan.UI 继承的字段取已安装的 `@xihan-ui` 包的类型声明），不手改。改了流程定义类型、问题码、公开 API 或这些注释，在 `docs/` 跑 `pnpm gen` 并随改动一起提交；UI 那几个类型的注释变了也要重新生成。参考页的说明不对，就改源码注释。
- 正文里的 TypeScript 示例都放在 `examples/`，用 `<<< @/examples/…#片段` 引入，不在 Markdown 里另写一份：`schemas/` 下导出 `schema` 与 `extensions` 的流程定义由 `check:examples` 读入并校验，装了 XiHan 工作流引擎预设的还核对换成引擎定义再读回不变，`demos/` 下的 `.ts` 导出 `mount(host)`，页面上写 `<FlowDemo name="…" />` 真实运行，`snippets/` 只做类型检查；正文引用的示例文件、片段与示例名也由 `check:examples` 核对存在。
- 正文里含 `{{` 的行内代码写成 `<code v-pre>…</code>`，否则会被 Vue 当成插值吃掉，构建也不报错。
- 站点自己的导航、侧栏与示例组件放在 `docs/.vitepress/`，不复制或改写主题已提供的样式。
- 文档只写已经做完的能力；不写组件数、节点类型数与依赖的具体版本号，不写预发布阶段的铺垫。
- 站点地址是 https://flow.docs.xihanfun.com：`docs/public/CNAME`、`docs/public/.nojekyll` 与 `.github/workflows/deploy-docs.yml`（main 上 `docs/` 或 `flow/` 有变更时先装好并构建 `flow/`，再构建文档站，部署到 gh-pages）属于站点契约，不因清理构建配置而删除；主题配置的 `llms.site` 与 `docs/package.json` 的 `homepage` 写同一个地址。

## 分层与依赖

- 依赖方向固定为 `designer → runtime → core`，不得反向引用。
- core 只做模型：schema 类型、校验、编辑命令与算法。tsconfig 不含 DOM 类型库，不得触碰 DOM。
- runtime 是业务页面使用的元素，体积敏感；设计器专用的代码不进 runtime。
- 所有包源码不得 import 任何前端框架（ESLint 已拦截）。
- 运行时依赖只允许 `@xihan-flow/*` 与 `@xihan-ui/*`；引入任何其他依赖之前先征得维护者同意。
- 三个公开包之间写 `dependencies`（`workspace:^`，锁步同版）；`@xihan-ui/*` 写 `peerDependencies`（范围与 catalog 相同），由宿主装唯一的一份，开发与测试另写一份 `devDependencies`（`catalog:`）。用到新的 UI 包时 peer 与 dev 两处一起加；UI 升大版本时改 `flow/pnpm-workspace.yaml` 的 catalog 与各包的 peer 范围。
- 用的是 npm 上已经发布的 UI。要用 UI 还没发布的改动，等 UI 发版后再升；本地临时验证可以在 `pnpm-workspace.yaml` 里用 `overrides` 指向同级 `XiHan.UI/ui/packages/<分组>/<包>`（读的是它的 dist，先在 `XiHan.UI/ui` 构建），验完删掉、恢复锁文件，不提交。

## 硬性约定

- **模板即数据**：模板是纯 JSON，禁止 `eval`、`new Function`、动态插入脚本和把用户内容拼进 `innerHTML`。需要计算的地方用受限的表达式解析，不执行字符串代码。
- **无全局状态**：不往 `window` 上挂对象，不读写固定键名的 localStorage，不在模块顶层产生副作用；同一页面放多个实例互不影响。
- **数据由使用方提供**：组件不发网络请求，数据、存储与权限都经回调或属性交给使用方。
- **对外契约**：复杂数据走 property 不走 attribute；事件用 `CustomEvent`；公开方法、事件和属性都要有类型声明。
- **命名（四款设计器统一）**：元素名一律 `xh-flow-*`，查看器是 `<xh-flow-viewer>`、设计器是 `<xh-flow-designer>`；流程定义的属性叫 `schema`，变化事件叫 `schema-change`；表达式引擎叫 `expressionEngine`，格式化叫 `formatter`；事件名照 XiHan.UI 的写法，不带前缀、用短横线，如 `value-change`。内建文案按产品出一份语言包 `flowZhCN`（`@xihan-flow/runtime/locale`，查看器与设计器共用），宿主用 `mergeXhConfig` 与 UI 的语言包合并，类型经 `XhTranslationOverrides` 的模块扩充补进去。
- **与 XiHan.UI 的边界**：UI 已有的组件、算法与工具直接用，不在本仓另写；常用能力即使眼下只有流程用到，也先封装进 UI 再调用；只有流程专属语义（端口位置、节点类型、带业务语义的编辑操作）留在本仓。
- **样式**：Light DOM，样式只消费 `@xihan-ui` 设计令牌，不写颜色、间距、圆角等散值。
- **注释**：只写代码做什么，不写为什么这样设计、也不写任何参考项目名称；设计理由需要留档时写进 PR 描述或文档，不写进提交信息。
- **源码文件头**：

```ts
/*
 * Copyright (c) 2021-Present XiHanFun and contributors.
 * Licensed under the MIT License. See LICENSE in the project root for license information.
 */
```

## 发版

做法照 XiHan.UI：changesets 记变更，发布分支上的 `v<版本>` 标签触发 `.github/workflows/release.yml` 发 npm。说明见 `flow/.changeset/README.md`。

- 发布分支：预览版（带 `-rc.N` 这类预发布后缀的版本）从 `preview` 发，正式版从 `main` 发，都由 `dev` 快进，只接收发版。预览版沿用已发过的 `rc` 通道：按 semver `preview` 排在 `rc` 之前，换名字版本号会倒退。
- `deploy-docs.yml` 只认 main 上的版本：预览版发布时跳过部署文档站，不算失败。
- 三个公开包经 changesets 的 `fixed` 组锁步同版；`scripts/release/check-version-lock.mjs` 核对。
- 使用者能感知的改动附一份变更集（`pnpm changeset`），中文、官方口径；CI、测试、文档站、脚本、README 不写。
- 定版本用 `flow/scripts/release/VersionUpgrade.bat`（或 `pwsh scripts/release/VersionUpgrade.ps1`）：消费变更集、写各包 CHANGELOG，可进出预发布通道；不提交、不打标签、不推送，`-DryRun` 只打印计划。同一笔在 `docs/changelog.md` 补这一版的一节，导航上的版本号取 core 的版本。
- release.yml 先核对标签（带预发布后缀的在 preview 的历史里，不带的在 main 的历史里；标签号等于包版本且与 `.changeset/pre.json` 一致，`check-release-tag.mjs`），再构建、`gate:publish`、`changeset publish`（带 provenance），接着 `scripts/release/promote-latest.mjs`：预发布模式、且 npm 上这个包还没有任何正式版时，等 npm 取得到这一版再把 `latest` 也指过来（正式版发出前每个候选版都让 `latest` 跟着走，有了正式版后自动不做，本地可 `--dry-run`），然后 `scripts/release/smoke.mjs --version` 冒烟，最后调 `deploy-docs.yml` 部署文档站。deploy-docs 只部署已经发布的版本：当前版本有标签、main 上的包与标签一致、这个版本已在 npm 上。
- 每个 `v<版本>` 标签有一个同名的 GitHub Release：发完 npm 后由 release.yml 建好，说明取 `docs/changelog.md` 这一版的一节（`scripts/release/release-notes.mjs`），预发布版标成 Pre-release。这一节缺了，「核对标签」就拦下，不会发包。
- main 只接收发版；两次发版之间挑进 main 的纯文档修正，进了 main 以后立刻把 main 合回 dev。
- 合并 main 或 preview、打标签、发布都只在用户明确要求时执行。

发一个版本照这六步，每一步都在用户要求发版之后才做：

1. 在 `flow/` 跑 VersionUpgrade：定版本、消费变更集、写各包 CHANGELOG。
2. 在 `docs/changelog.md` 补这一版的一节。
3. 先逐个跑这一版改到的包（`pnpm test <包>`、`pnpm test:browser designer`），通过后再跑门禁，全过才提交 `build: v<版本>`：`flow/` 的 lint、build、typecheck、`gate:publish`、`smoke --pack`，`docs/` 的 gate:gen、check:examples、lint、typecheck、build，`git diff --check`。
4. 推 dev，等 CI 全绿。
5. 发布分支从 dev 快进（预览版 `git fetch . dev:preview`，正式版 `git fetch . dev:main`，不是快进就停下查），推发布分支，等上面的 CI 全绿。
6. 在发布分支的版本提交上打 `v<版本>` 标签并推送；Release 发完后用 `npm view @xihan-flow/designer dist-tags` 核对（正式版发出前 `rc` 与 `latest` 都指这一版），GitHub 上这个标签的 Release 也已建好。

## 分支与 worktree

- 主检出上的日常改动直接提交到 `dev`；`main` 与 `preview` 只接收发版。
- 开 worktree 时分支按用途分组：`feat/<名>`、`fix/<名>`、`issue/<编号>`、`pr/<编号>-review`；工具生成的 `claude/<名>` 等分支在首次提交前改名。
- worktree 分支的合并、推送、PR 以及删除，只在用户明确要求时执行。

## Git 与提交

- 保留用户已有和无关改动；不要 reset、checkout 或清理它们。
- 使用 Conventional Commits：`<type>(<scope>): <中文说明>`，scope 取 `core`、`runtime`、`designer`、`docs`、`repo`。
- 提交信息只写一行标题，不写正文。说明一句话讲这次改动的结果，不超过 40 个字（汉字、字母、数字、标点各算一个，末尾的 `（ADR-NNNN）` 不计）；不再用「：」「；」往下展开，不罗列文件、成员、取值与改前改后，不写测试数量与门禁结果，这些细节写进 变更集、更新日志或 PR 描述。细则见 `commit-msg` 技能。
- 一项完整功能一个提交；改 `flow/` 的提交前先逐个跑受影响的包（`pnpm test <包>`，焦点、布局与拖放再跑 `pnpm test:browser designer`），结果出来并通过后再跑 `pnpm lint`、`pnpm build`、`pnpm typecheck`，改 `docs/` 的在 `docs/` 跑 `pnpm gate:gen`、`pnpm check:examples`、`pnpm lint`、`pnpm typecheck`、`pnpm build`，都要过 `git diff --check`。
- 不推送、不发布、不创建远程 PR，除非用户明确要求。

## 禁止事项

- 不在本机跑全量测试，也不绕开测试脚本的分包限制。
- 不凭记忆猜 `@xihan-ui` 的 API、部件、事件或令牌，先查 XiHan.UI 源码或文档。
- 不复制其他项目的源码；参考他人设计只学思路。
- 不添加静默兜底和推测性兼容。
- 不通过放宽 Lint 或类型检查掩盖实现问题。
