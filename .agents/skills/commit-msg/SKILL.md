---
name: xihan-flow-commit-msg
description: 根据 XiHan.FlowDesigner 当前暂存区生成一行提交信息时使用。适用于“提交信息”“commit msg”“msg”或提交前概括 staged changes；只生成消息，不负责暂存、解决冲突或执行提交。
---

# XiHan.FlowDesigner 提交信息

## 工作流

1. 运行 `git status --short --branch`，存在未解决冲突时停止并指出冲突，不生成假定已完成的提交信息。
2. 只读取 `git diff --cached --stat`、`git diff --cached` 和最近 20 条提交；未暂存内容不纳入，除非用户明确要求。
3. 暂存区为空时直接说明，不根据工作区或聊天内容猜消息。
4. 把全部暂存改动归纳为一个意图，写一行 Conventional Commit 标题，不写正文。

## 格式

`<type>(<scope>): <中文说明>`，type 取 `feat`、`fix`、`refactor`、`perf`、`docs`、`style`、`test`、`build`、`ci`、`chore`、`revert`。

- scope 取 `core`、`runtime`、`designer`、`docs`、`repo`，跨几层时组合，如 `feat(designer,docs)`；不逐文件罗列。
- 发版那一笔固定写 `build: v<版本>`；只改依赖、锁文件与工作区配置的写 `build(repo)`。
- 删除或改名公开 API、元素的属性 / 事件 / 方法 / 部件、流程定义结构或扩展点时用 `!`，并确认带了 major 变更集。
- 说明以中文开头，写使用者能感知的结果，不写「改了某文件」。

## 写短

- 只写一行标题，不写正文。
- 说明一句话讲这次改动的结果，不超过 40 个字：汉字、字母、数字、标点各算一个，末尾的 `（ADR-NNNN）` 不计。
- 说明里不再出现「：」「；」，除末尾的 ADR 注外不用括号或破折号补充；不罗列文件、成员、取值与改前改后，不写向量与测试的数量、门禁结果，这些写进 变更集、更新日志或 PR 描述。
- 40 个字写不下时，多半是暂存区混了几件事（先建议拆成几笔），或细节写多了（删到只剩结果），不要加长标题。

示例：

- `ci(repo): 每个版本按文档站更新日志建 GitHub Release`
- `docs: 站点公告改为生态设计器已发布正式版`

只要求消息时，最终只输出提交标题，不附解释、代码块或候选列表。
