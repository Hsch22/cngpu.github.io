# CNGPU Infra · 国产卡开源 Infra 社区

> 让每一张国产卡，都有好用的开源 Infra。
> Chinese GPUs have the compute. What's missing is software that just works — we fix that, one card at a time.

🌐 **网站 / Website：https://spyzss.github.io/cngpu-infra/**

国产卡不缺算力，缺的是开箱就能用的软件生态。这个社区一张卡一张卡地补算子、修框架、写工具、做真机实测，
把踩过的坑变成任何人都能 `pip install` 的开源代码。

## 国产卡星图

| 状态 | 卡 | 仓库 |
|---|---|---|
| 🔥 已点亮 | 摩尔线程 MTT S5000 | [spyzss/s5000-infra](https://github.com/spyzss/s5000-infra) |
| 🌑 待点亮 | 摩尔线程 S4000 / S80、华为昇腾 910B / 910C、寒武纪 MLU590 / MLU370、海光 DCU、沐曦、壁仞、天数智芯、燧原、昆仑芯、平头哥…… | 等你来点亮 |

完整名录见 [`cards.js`](cards.js)。

## 点亮下一张卡

1. **认领**：开一个 [「认领适配」issue](https://github.com/spyzss/cngpu-infra/issues/new?template=claim-card.yml)。
2. **适配**：参考 [s5000-infra](https://github.com/spyzss/s5000-infra) 的结构：环境体检 → 补缺失算子 → 框架补丁 → 真机基准。
3. **点亮**：仓库开源、数据可复现后，在 [`cards.js`](cards.js) 里把 `status` 改成 `"ready"`、填上 `url`，提 PR。

星图上没有你的卡？[提议新增](https://github.com/spyzss/cngpu-infra/issues/new?template=add-card.yml)。

## 本地预览

纯静态页面，无需构建：

```bash
python3 -m http.server 8000   # 打开 http://localhost:8000
```

---

各厂商名称与型号仅用于标识，商标归各自所有者所有。本社区为独立开源项目，与任何厂商无隶属关系。
