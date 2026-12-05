# 参与 CNGPU Infra / Contributing

星图上每张卡的亮灭，都由 [`data/cards.json`](data/cards.json) 决定。所有改动走 Pull Request，**由维护者审核通过后才会合入**；合入后网站自动更新。

## 一张卡，多个项目

同一张卡可以挂多个 infra 项目，每个项目写清自己**负责什么**。比如 MTT S5000 上，`s5000-infra` 负责推理加速、融合算子、KV Cache、RL 和诊断工具；如果你做的是另一个方向（比如训练框架适配、某个模型的部署方案），直接在同一张卡下加一个项目就行，不用和已有项目合并。

卡的状态由它的项目自动算出：

| 卡的状态 | 条件 |
|---|---|
| 🔥 已点亮 | 至少一个项目是 `verified`（审核通过） |
| 🛠 适配中 | 没有 `verified`，但有 `wip` 项目 |
| 🌑 待点亮 | 还没有项目 |

### 官方 / 上游项目

卡片里还可以有一个 `upstream` 列表，放厂商官方或上游维护的项目（比如摩尔线程的 `torch_musa`、`vllm-musa`），方便新人找到底座。它们只作参考：**不参与点亮，也不走社区审核标准**。格式：

```json
"upstream": [
  { "name": "torch_musa", "repo": "https://github.com/MooreThreads/torch_musa", "summary": "一两句话说明它是什么。", "scope": ["PyTorch 后端"] }
]
```

## 提交一个项目

1. Fork 本仓库，在 `data/cards.json` 里找到你的卡（没有就先[新增一张卡](#新增一张卡)），在它的 `projects` 里加一项：

```json
{
  "name": "your-infra",
  "repo": "https://github.com/you/your-infra",
  "maintainers": ["you"],
  "status": "wip",
  "summary": "一两句话：这个项目在这张卡上解决什么问题。",
  "scope": ["推理加速", "融合算子"],
  "frameworks": ["vLLM"],
  "highlights": ["一条关键实测数据，带上条件（模型、卡数、精度）"],
  "links": [{ "label": "技术文档", "url": "https://..." }]
}
```

| 字段 | 必填 | 说明 |
|---|---|---|
| `name` | ✓ | 项目名 |
| `repo` | ✓ | 公开仓库地址（GitHub / Gitee / GitCode） |
| `maintainers` | ✓ | 维护者的 GitHub 用户名，不带 `@` |
| `status` | ✓ | `wip`（适配中）或 `verified`（申请点亮） |
| `verifiedAt` | `verified` 时必填 | 审核日期 `YYYY-MM-DD` |
| `summary` | ✓ | 10–160 字，说清负责什么 |
| `scope` | ✓ | 负责的方向，1–10 个标签 |
| `frameworks` |  | 支持的框架 |
| `highlights` |  | 关键实测数据，最多 8 条 |
| `links` |  | 文档、博客等额外链接 |

2. 本地校验：

```bash
python3 scripts/validate_cards.py
```

3. 提 PR，按模板填好自查清单。CI 会再跑一遍校验，维护者审核后合入。

还在做的项目可以先以 `wip` 提交，星图上这张卡会显示「适配中」；做完再提一个 PR 把它改成 `verified`。

## 点亮的标准

把项目改成 `verified` 时，维护者会看这几点：

1. **开源**：仓库公开，带开源许可证。
2. **能跑**：README 写清环境（卡型号、卡数、驱动 / SDK、框架版本）和上手步骤，照着做能在真卡上跑起来。
3. **有实测**：至少一项真机实测数据，附复现命令或脚本。
4. **定位清楚**：`summary` 和 `scope` 说清负责什么；同一张卡已经有别的项目时，说明是互补还是替代。

## 新增一张卡

星图上没有你的卡？在 `cards` 里加一项（`projects` 先写 `[]`），或者先开一个[「提议新增」issue](https://github.com/cngpu/cngpu.github.io/issues/new?template=add-card.yml)：

```json
{ "id": "vendor-model", "vendor": "厂商", "vendorEn": "Vendor", "model": "型号", "arch": "软件栈 · 备注", "projects": [] }
```

`id` 只用小写字母、数字和连字符，它也是卡片的分享链接：`https://cngpu.github.io/#vendor-model`。

## 本地预览

```bash
python3 -m http.server 8000   # 打开 http://localhost:8000
```
