/*
 * 国产卡名录 —— 想点亮一张新卡？在这里加一条 / 改 status，然后提 PR。
 *
 * status:
 *   "ready" —— 已点亮：有开源、真机实测过的 infra 仓库（url 必填）
 *   "wip"   —— 适配中：有人认领、正在做（url 可指向 issue / 分支）
 *   "dark"  —— 待点亮：还没人做，欢迎认领
 */
window.CNGPU_CARDS = [
  {
    vendor: "摩尔线程", vendorEn: "Moore Threads", model: "MTT S5000",
    arch: "MUSA · mp_31 · 80 GB", status: "ready",
    url: "https://github.com/spyzss/s5000-infra",
    note: "vLLM / SGLang / Mooncake 适配、FP8 融合算子、KV 卸载、RL sleep mode、doctor CLI",
  },
  { vendor: "摩尔线程", vendorEn: "Moore Threads", model: "MTT S4000", arch: "MUSA · 48 GB", status: "dark" },
  { vendor: "摩尔线程", vendorEn: "Moore Threads", model: "MTT S80", arch: "MUSA · 消费级", status: "dark" },
  { vendor: "华为昇腾", vendorEn: "Huawei Ascend", model: "Ascend 910B", arch: "CANN · 达芬奇", status: "dark" },
  { vendor: "华为昇腾", vendorEn: "Huawei Ascend", model: "Ascend 910C", arch: "CANN · 达芬奇", status: "dark" },
  { vendor: "华为昇腾", vendorEn: "Huawei Ascend", model: "Atlas 300I Duo", arch: "CANN · 推理卡", status: "dark" },
  { vendor: "寒武纪", vendorEn: "Cambricon", model: "MLU590", arch: "Neuware · MLUarch", status: "dark" },
  { vendor: "寒武纪", vendorEn: "Cambricon", model: "MLU370", arch: "Neuware · MLUarch03", status: "dark" },
  { vendor: "海光", vendorEn: "Hygon", model: "DCU K100", arch: "DTK · 类 ROCm", status: "dark" },
  { vendor: "海光", vendorEn: "Hygon", model: "DCU Z100", arch: "DTK · 类 ROCm", status: "dark" },
  { vendor: "沐曦", vendorEn: "MetaX", model: "曦云 C500", arch: "MXMACA", status: "dark" },
  { vendor: "沐曦", vendorEn: "MetaX", model: "曦思 N260", arch: "MXMACA · 推理卡", status: "dark" },
  { vendor: "壁仞", vendorEn: "Biren", model: "BR100", arch: "BIRENSUPA", status: "dark" },
  { vendor: "天数智芯", vendorEn: "Iluvatar CoreX", model: "天垓 150", arch: "CoreX SDK", status: "dark" },
  { vendor: "天数智芯", vendorEn: "Iluvatar CoreX", model: "智铠 100", arch: "CoreX SDK · 推理卡", status: "dark" },
  { vendor: "燧原", vendorEn: "Enflame", model: "云燧 T20", arch: "TopsRider · GCU", status: "dark" },
  { vendor: "燧原", vendorEn: "Enflame", model: "云燧 i20", arch: "TopsRider · 推理卡", status: "dark" },
  { vendor: "昆仑芯", vendorEn: "Kunlunxin", model: "P800", arch: "XPU-P", status: "dark" },
  { vendor: "昆仑芯", vendorEn: "Kunlunxin", model: "R200", arch: "XPU-R", status: "dark" },
  { vendor: "平头哥", vendorEn: "T-Head", model: "含光 800", arch: "NPU · 推理", status: "dark" },
];
