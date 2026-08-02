import {
  normalizeApiModelListUrls,
  API_SPE_TYPES,
  DEFAULT_API_LIST,
  OPENAI_COMPATIBLE_TRANS_TYPES,
  OPT_TRANS_CLOUDFLAREAI,
  OPT_TRANS_DEEPSEEK,
  OPT_TRANS_OPENAI,
  OPT_TRANS_QWEN,
  PROMPT_SLUG_QWEN_BATCH,
  PROMPT_SLUG_QWEN_NOBATCH,
} from "./api";

describe("Qwen 特化：内置接口注册", () => {
  test("OPT_TRANS_QWEN 已登记为 AI/聚合/流式/上下文/多密钥类型", () => {
    expect(API_SPE_TYPES.ai.has(OPT_TRANS_QWEN)).toBe(true);
    expect(API_SPE_TYPES.batch.has(OPT_TRANS_QWEN)).toBe(true);
    expect(API_SPE_TYPES.stream.has(OPT_TRANS_QWEN)).toBe(true);
    expect(API_SPE_TYPES.context.has(OPT_TRANS_QWEN)).toBe(true);
    expect(API_SPE_TYPES.mulkeys.has(OPT_TRANS_QWEN)).toBe(true);
  });

  test("Qwen 默认配置指向本地 qwen3.6-35b-a3b，模型名默认留空", () => {
    const qwen = DEFAULT_API_LIST.find((api) => api.apiType === OPT_TRANS_QWEN);
    expect(qwen).toBeDefined();
    expect(qwen.url).toBe("http://localhost:8080/v1/chat/completions");
    expect(qwen.modelListUrl).toBe("http://localhost:8080/v1/models");
    expect(qwen.model).toBe("");
    expect(qwen.thinkingMode).toBe("disabled");
    expect(qwen.useStream).toBe(true);
    expect(qwen.useBatchFetch).toBe(true);
    expect(qwen.batchConcurrency).toBe(4);
  });

  test("Qwen 默认使用专用提示词 Slug", () => {
    const qwen = DEFAULT_API_LIST.find((api) => api.apiType === OPT_TRANS_QWEN);
    expect(qwen.batchPromptSlug).toBe(PROMPT_SLUG_QWEN_BATCH);
    expect(qwen.nobatchPromptSlug).toBe(PROMPT_SLUG_QWEN_NOBATCH);
  });

  test("OPENAI_COMPATIBLE_TRANS_TYPES 白名单仅包含 Qwen 与 OpenAI", () => {
    expect(OPENAI_COMPATIBLE_TRANS_TYPES.has(OPT_TRANS_QWEN)).toBe(true);
    expect(OPENAI_COMPATIBLE_TRANS_TYPES.has(OPT_TRANS_OPENAI)).toBe(true);
    // 其它服务（含非 OpenAI 格式与曾暴露的兼容服务）均不应在白名单内
    expect(OPENAI_COMPATIBLE_TRANS_TYPES.has(OPT_TRANS_DEEPSEEK)).toBe(false);
    expect(OPENAI_COMPATIBLE_TRANS_TYPES.size).toBe(2);
  });
});

describe("normalizeApiModelListUrls", () => {
  test("旧数据缺少 modelListUrl 时按接口类型补充默认模型列表 URL", () => {
    const transApis = [
      {
        apiSlug: "DeepSeek",
        apiType: OPT_TRANS_DEEPSEEK,
      },
    ];

    const nextApis = normalizeApiModelListUrls(transApis);

    expect(nextApis).not.toBe(transApis);
    expect(nextApis[0]).toEqual({
      apiSlug: "DeepSeek",
      apiType: OPT_TRANS_DEEPSEEK,
      modelListUrl: "https://api.deepseek.com/models",
    });
  });

  test("用户已明确保存为空字符串时不覆盖 modelListUrl", () => {
    const transApis = [
      {
        apiSlug: "OpenAI",
        apiType: OPT_TRANS_OPENAI,
        modelListUrl: "",
      },
    ];

    const nextApis = normalizeApiModelListUrls(transApis);

    expect(nextApis).toBe(transApis);
    expect(nextApis[0].modelListUrl).toBe("");
  });

  test("没有官方默认模型列表接口的旧数据补为空字符串", () => {
    const transApis = [
      {
        apiSlug: "CloudflareAI",
        apiType: OPT_TRANS_CLOUDFLAREAI,
      },
    ];

    const nextApis = normalizeApiModelListUrls(transApis);

    expect(nextApis).not.toBe(transApis);
    expect(nextApis[0].modelListUrl).toBe("");
  });

  test("没有需要补充的字段时保持原数组引用", () => {
    const transApis = [
      {
        apiSlug: "DeepSeek",
        apiType: OPT_TRANS_DEEPSEEK,
        modelListUrl: "https://custom.example.com/models",
      },
    ];

    expect(normalizeApiModelListUrls(transApis)).toBe(transApis);
  });
});
