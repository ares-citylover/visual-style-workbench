# 瑞视觉风格工作台 · Visual Style Workbench

**从看图选风格，到写融合提示词、留下实际作品，再复用和交付。**

一个可离线使用的网页工作台，以及可安装到 AI 助手的 Agent Skill。包含原有 **594 条视觉词条**、永久编号和参考素材；支持卡片复制、2～6 项自由融合、同主题试画、系列方案、成图搜索与比较、审核、备份和离线交付。

界面品牌为“瑞视觉风格工作台”，原技能名 `$visual-style-workbench` 与仓库地址保持兼容。页脚提供 [海外 AI 产品订阅服务](https://bjrfxt.com/) 外部入口，工作台本地功能无需使用该服务。

**2.3.0 更新**：一键打包档案原图、每图提示词与审核意见，支持仅打包可交付图片；当前场景已有图、缺图统计和缺图场景稿复制，帮助继续完成系列。详见[更新记录](CHANGELOG.md)和[实用性复核](docs/实用性复核.md)。

![自由融合界面：上方为原库参考，下方是可编辑提示词与已有样片导入演示](docs/images/fusion.png)

## 两份说明

1. [定位、区别、优势与特别能力](docs/01-定位区别与优势.md)
2. [使用方法与完整说明](docs/02-使用方法与说明.md)

## 立即使用

下载仓库 ZIP 并解压，直接打开 [工作台入口](skills/visual-style-workbench/assets/workbench/index.html)。GitHub 的文件预览页不执行应用，需要在本机打开文件。

有 Node.js 22+ 时，在仓库根目录运行：

```sh
npm start
```

打开终端显示的 `http://127.0.0.1:8788`。没有 npm 依赖，无需 `npm install`。纯网页与外部成图导入不需要 API Key；可选直接生图使用自己的账户计费。

## 安装技能

可从 [最新发行版](https://github.com/ares-citylover/visual-style-workbench/releases/latest) 下载 `visual-style-workbench.skill`；它是包含完整图库的 ZIP 包，解压后得到技能文件夹。首次下载体积较大，安装后查词与核心工作台功能可离线使用。

将整个 [skills/visual-style-workbench](skills/visual-style-workbench) 文件夹复制到 `~/.codex/skills/`，或复制到 Claude Code 的 `~/.claude/skills/`。其他兼容 `SKILL.md` 的工具按其目录约定安装。刷新技能发现后调用：

```text
使用 $visual-style-workbench，为“夜晚咖啡店核对账本”找两个风格方向，
写融合提示词，并生成可以导入工作台的系列方案。
```

技能带有完整网页资源，拷贝后无需依赖维护者原来的磁盘路径。离线脚本需要 Python 3.10+，只用标准库：

```sh
python skills/visual-style-workbench/scripts/workbench.py stats
python skills/visual-style-workbench/scripts/workbench.py search --role 主风格 --term 纪实
python skills/visual-style-workbench/scripts/workbench.py fuse --ids 4-3 17-8 --theme "窗边的咖啡店" --ratio 16:9
```

## 有哪些区别

| 常见需求 | 工作台如何衔接 |
|---|---|
| 看了参考，不知道下一步做什么 | 卡片复制词条与描述，按主题编写融合稿 |
| 想把两个主风格放在一起 | 独立自由融合篮支持 2～6 项，不替换已有项目槽位 |
| 想比较同一主题的不同方向 | 固定其他条件编写 2～3 份试画稿，生成后两张对照 |
| 过段时间找不到满意的方案 | 按主题、品牌或永久编号查找，关联成图可继续复用 |
| 图片、提示词与修改意见分散 | 一起归档，按审核状态筛选交付，并导出备份 |
| 返修时重复抄写意见，找不到对应方案 | 按审核状态筛图，复制返修任务，并从原图直接打开最新方案 |
| 两张图的提示词很长，不容易找出变化 | 在图片对照窗口展开逐行文字差异，保留原文与来源说明 |

这些优势来自流程衔接与本地可积累记录，不代表拥有独有生图模型或已证明优于所有同类产品。

![两图提示词差异：已有样片与功能演示文字，不是本次新生成或样片真实原始参数](docs/images/review-workflow-desktop.png)

![ZIP 交付入口：已有样片与功能演示元数据，非真实客户案例](docs/images/zip-delivery-desktop.png)

## 效果与验证边界

- 594 是词条数，包含构图、光线等，**不是 594 套已验证出图配方**。
- 原库参考、文字融合稿、已有样片和实际生成结果分别标注；不会用参考拼图冒充融合效果。
- 截图使用明确标注的演示项目与已有 AI 样片，不代表客户案例或此次新生成作品。
- 核心交互、导入、归档、CLI 生成方案和技能格式经过本地验证；生成 API 使用模拟响应检查，没有真实付费出图验证。
- 这是个人本地应用；没有多人云同步、会员、收款或在线社区。浏览器数据需自行备份。
- 不承诺特定模型永久可用、精确人脸/商品一致性、节时数或商业收入。

## 开源与反馈

按 [MIT](LICENSE) 开放，可使用、修改和再分发；素材来源与第三方权利见 [NOTICE.md](NOTICE.md)。没有打包用户浏览器数据、本机密钥、维护日志或历史备份。

欢迎用 Issue 提交复现步骤、功能需求或真实使用反馈。请先移除客户信息、密钥及私有图片。

## 验证与打包

标准库测试和 Node 语法检查：

```sh
python -m unittest discover -s tests -v
```

可选的浏览器冒烟检查需要 Playwright，只使用隔离浏览器和已有演示图，不调用付费接口：

```sh
npm install --no-save --package-lock=false playwright
npx playwright install chromium
node tests/browser-smoke.cjs
node tests/review-workflow.cjs
node tests/delivery-zip.cjs
python tests/verify_delivery_zip.py
```

打包为可下载的独立技能文件：

```sh
python scripts/package_skill.py
```

产物为 `dist/visual-style-workbench.skill`。该文件是 ZIP 格式，解压后将完整技能文件夹放入宿主技能目录。浏览器检查会更新演示截图和 `tests/validation.json`；修改或重新验证后，旧 SHA256 清单不再代表当前文件。
