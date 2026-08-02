jest.mock("query-string", () => ({
  stringify: (obj) => new URLSearchParams(obj).toString(),
}));

jest.mock("../libs/fetch", () => ({
  fetchData: jest.fn(),
  fetchStream: jest.fn(),
  fnPolyfill: jest.fn(),
}));

jest.mock("@streamparser/json", () => ({
  JSONParser: jest.fn(),
}));

jest.mock("../libs/browser", () => ({
  isBuiltinAIAvailable: true,
  isBg: () => false,
}));

jest.mock("../libs/docInfo", () => ({
  getDocInfo: () => ({}),
}));

import { apiTranslate } from "./index";
import { fetchData } from "../libs/fetch";
import {
  DEFAULT_API_LIST,
  OPT_TRANS_OPENAI,
  OPT_TRANS_QWEN,
} from "../config";

// 构造一个预配置好的 Qwen 接口设置（指向局域网 qwen3.6-35b-a3b）
const getQwenApiSetting = (overrides = {}) => ({
  ...DEFAULT_API_LIST.find((api) => api.apiType === OPT_TRANS_QWEN),
  apiSlug: "qwen_test",
  key: "test-key",
  useBatchFetch: true,
  useStream: false, // 关闭流式以便通过 fetchData 捕获完整请求体
  batchInterval: 0,
  batchSize: 10,
  batchLength: 10000,
  fetchInterval: 0,
  fetchLimit: 1,
  httpTimeout: 1000,
  ...overrides,
});

describe("apiTranslate Qwen (qwen3.6-35b-a3b OpenAI-compatible)", () => {
  afterEach(() => {
    jest.clearAllMocks();
  });

  test("请求体使用 max_tokens 而非 max_completion_tokens，并附带 chat_template_kwargs 与默认留空的 model", async () => {
    fetchData.mockResolvedValueOnce({
      id: "qwen-1",
      object: "chat.completion",
      model: "",
      choices: [
        {
          index: 0,
          message: {
            role: "assistant",
            content:
              '{"translations":[{"id":1,"text":"敏捷的棕色狐狸跳过了懒狗。","sourceLanguage":"en"}]}',
          },
          finish_reason: "stop",
        },
      ],
    });

    const result = await apiTranslate({
      text: "The quick brown fox jumps over the lazy dog.",
      fromLang: "en",
      toLang: "zh-CN",
      apiSetting: getQwenApiSetting(),
      useCache: false,
      usePool: false,
    });

    // 响应应正确解析为中文译文
    expect(result).toMatchObject({
      trText: "敏捷的棕色狐狸跳过了懒狗。",
      srLang: "en",
    });

    expect(fetchData).toHaveBeenCalledTimes(1);
    const body = JSON.parse(fetchData.mock.calls[0][1].body);

    // Qwen 兼容性关键点：使用 max_tokens，且不包含 max_completion_tokens
    expect(body).toHaveProperty("max_tokens");
    expect(body).not.toHaveProperty("max_completion_tokens");

    // 思考链关闭：llama.cpp 后端需用 chat_template_kwargs.enable_thinking=false，
    // reasoning_effort 对 llama.cpp 无效
    expect(body.chat_template_kwargs).toEqual({ enable_thinking: false });
    expect(body).not.toHaveProperty("reasoning_effort");

    // 默认模型名留空（使用服务端默认模型），流式开关
    expect(body.model).toBe("");
    expect(body.stream).toBe(false);

    // OpenAI 标准消息结构
    expect(body.messages[0]).toEqual({
      role: "system",
      content: expect.any(String),
    });
    expect(body.messages[body.messages.length - 1].role).toBe("user");
  });

  test("对比：普通 OpenAI 接口仍使用 max_completion_tokens（验证 Qwen 专属分支生效）", async () => {
    fetchData.mockResolvedValueOnce({
      id: "openai-1",
      object: "chat.completion",
      model: "gpt-4",
      choices: [
        {
          index: 0,
          message: {
            role: "assistant",
            content:
              '{"translations":[{"id":1,"text":"你好","sourceLanguage":"en"}]}',
          },
          finish_reason: "stop",
        },
      ],
    });

    const openaiSetting = {
      ...DEFAULT_API_LIST.find((api) => api.apiType === OPT_TRANS_OPENAI),
      apiSlug: "openai_test",
      key: "test-key",
      useBatchFetch: true,
      useStream: false,
      batchInterval: 0,
      batchSize: 10,
      batchLength: 10000,
      fetchInterval: 0,
      fetchLimit: 1,
      httpTimeout: 1000,
    };

    await apiTranslate({
      text: "Hello.",
      fromLang: "en",
      toLang: "zh-CN",
      apiSetting: openaiSetting,
      useCache: false,
      usePool: false,
    });

    const body = JSON.parse(fetchData.mock.calls[0][1].body);
    // 普通 OpenAI 接口应保留 max_completion_tokens，而非 Qwen 的 max_tokens
    expect(body).toHaveProperty("max_completion_tokens");
    expect(body).not.toHaveProperty("max_tokens");
  });
});
