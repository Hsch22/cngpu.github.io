# CNGPU Infra · 国产卡开源 Infra 社区

> 让每一张国产卡，都有好用的开源 Infra。
> Chinese GPUs have the compute. What's missing is software that just works — we fix that, one card at a time.

🌐 **网站 / Website：https://cngpu.github.io/**

国产卡不缺算力，缺的是开箱就能用的软件生态。这个社区一张卡一张卡地补算子、修框架、写工具、做真机实测，
把踩过的坑变成任何人都能 `pip install` 的开源代码。

## 国产卡星图

| 状态 | 卡 | 项目 |
|---|---|---|
| 🔥 已点亮 | 摩尔线程 MTT S5000 | [s5000-infra](https://github.com/cngpu/s5000-infra)：推理加速、融合算子、KV Cache、RL、训练算子、诊断工具 |
| 🔥 已点亮 | 华为昇腾 Ascend 950 | DeepSeek 开源的 [DeepInfer](https://github.com/deepseek-ai/DeepInfer)、[FlashMLA](https://github.com/deepseek-ai/FlashMLA)、[DeepGEMM-Ascend](https://github.com/deepseek-ai/DeepGEMM-Ascend)、[TileKernels](https://github.com/deepseek-ai/TileKernels)、[DeepSelect](https://github.com/deepseek-ai/DeepSelect)，以及 vllm-ascend、triton-ascend、LMCache-Ascend |
| 🔥 已点亮 | 华为昇腾 910B / 910C、Atlas 300I Duo | [vllm-ascend](https://github.com/vllm-project/vllm-ascend)、[triton-ascend](https://github.com/triton-lang/triton-ascend)、[tilelang-ascend](https://github.com/tile-ai/tilelang-ascend)、[LMCache-Ascend](https://github.com/LMCache/LMCache-Ascend) |
| 🔥 已点亮 | 平头哥 真武 810E / M890 | [vllm-sail](https://github.com/vllm-project/vllm-sail)；平头哥官方开源的 [T-Head SAIL](https://github.com/t-head) 软件栈（PyTorch、SGLang、Triton、TileLang、Sailify、ACTLIZE、PCCL、QLean 等）列在卡片的上游区 |
| 🌑 待点亮 | 摩尔线程 S4000 / S80、寒武纪 MLU590 / MLU370、海光 DCU、沐曦、壁仞、天数智芯、燧原、昆仑芯、平头哥…… | 等你来点亮 |

完整名录在 [`data/cards.json`](data/cards.json)。同一张卡可以有多个项目，各自负责不同方向；在网站上点开一张卡就能看到它的全部项目。

## 点亮下一张卡

1. **认领**：开一个[「认领适配」issue](https://github.com/cngpu/cngpu.github.io/issues/new?template=claim-card.yml)。
2. **适配**：参考 [s5000-infra](https://github.com/cngpu/s5000-infra) 的结构：环境体检 → 补缺失算子 → 框架补丁 → 真机基准。
3. **提交 PR**：在 `data/cards.json` 里为这张卡加上你的项目（简介、负责方向、框架、维护者），CI 自动校验格式。
4. **审核点亮**：维护者审核通过后合入，星图上这张卡就会亮起来。

字段说明和点亮标准见 [CONTRIBUTING.md](CONTRIBUTING.md)。星图上没有你的卡？[提议新增](https://github.com/cngpu/cngpu.github.io/issues/new?template=add-card.yml)。

## 本地预览

纯静态页面，无需构建：

```bash
python3 -m http.server 8000   # 打开 http://localhost:8000
python3 scripts/validate_cards.py   # 校验 data/cards.json
```

---

各厂商名称与型号仅用于标识，商标归各自所有者所有。本社区为独立开源项目，与任何厂商无隶属关系。
