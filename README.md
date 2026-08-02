# KISS Translator · Qwen 特化版

> 专为本地部署的 **qwen3.6-35b-a3b**（OpenAI 兼容接口）优化的 Chrome 双语翻译扩展。
> Fork 自 [fishjar/kiss-translator](https://github.com/fishjar/kiss-translator)（GPLv3），由 [addmoretee](https://github.com/addmoretee) 特化维护。

本版本在原版基础上做了针对性裁剪与优化，**开箱即用**地连接你本地的 Qwen 模型，无需任何手动配置即可获得快速、流畅的外文→中文网页翻译体验。

## ✨ 特化要点

- **预配置 Qwen 接口**：默认指向 `http://localhost:8080`，模型名留空（使用服务端默认模型），加载即用
- **关闭思考链（thinking）**：通过 `chat_template_kwargs.enable_thinking=false` 正确关闭 Qwen3 的思考链，翻译速度提升约 10 倍
- **流式输出**：实时渲染译文，首字延迟约 1 秒
- **批处理并发 4**：同时执行 4 个聚合翻译批次，大幅提升网页翻译吞吐
- **专用的中文优化提示词**：强化格式遵循、避免翻译腔，输出自然地道的简体中文
- **精简界面**：接口设置仅保留 Qwen 与 OpenAI 两项，干净清爽
- **`max_tokens` 兼容**：针对 llama.cpp / vLLM 等 OpenAI 兼容后端优化请求字段

## 📥 安装

### 方式一：下载打包版（推荐）

1. 前往 [Releases](https://github.com/addmoretee/kiss-translator-qwen3.6-special/releases) 下载最新的 `kiss-translator-qwen-special-*.zip`
2. 解压得到 `chrome/` 目录
3. 打开 Chrome → 地址栏输入 `chrome://extensions/` → 打开右上角「开发者模式」
4. 点击「加载已解压的扩展程序」→ 选择解压出的 `chrome/` 目录
5. 完成。打开任意外文网页，按 `Alt+Q` 即可开启双语翻译

### 方式二：自行构建

```bash
# 需要 Node.js 18+ 和 pnpm 9+
pnpm install
pnpm build:chrome      # 产物在 build/chrome/
pnpm zip               # 打包为 zip
```

## 🚀 快速开始

本扩展假设你已用 **llama.cpp / vLLM / Ollama** 等部署好 qwen3.6-35b-a3b，并以 OpenAI 兼容接口暴露：

```bash
# 示例：llama-server 暴露 8080 端口
llama-server -m qwen3.6-35b-a3b.gguf --host 0.0.0.0 --port 8080 \
  --jinja --chat-template  # 关键：需启用 Jinja 模板以支持 enable_thinking 开关
```

模型就绪后：

1. 加载本扩展（见上文「安装」）
2. 打开任意外文网页
3. 按 `Alt+Q` 开启翻译（或点击工具栏图标 → 设置里开启「自动翻译」）
4. 译文会即时以双语对照形式出现在网页上

> 默认目标语言为简体中文。如需修改，进入扩展设置页 → 目标语言。

## ⚙️ 配置说明

默认配置已针对本地 Qwen 调优，通常无需修改。如需自定义，进入扩展设置页 → 「翻译接口」：

| 配置项 | 默认值 | 说明 |
|---|---|---|
| URL | `http://localhost:8080/v1/chat/completions` | 模型服务地址 |
| 模型名 | （留空） | 默认留空，使用服务端默认模型；如需指定可在此填写模型 ID |
| 思考模式 | 关闭 | 关闭思考链以提速（强烈建议保持关闭） |
| 流式传输 | 开启 | 实时返回译文 |
| 批处理并发 | 4 | 同时执行的翻译批次数 |
| 温度 | 0.2 | 兼顾稳定性与中文自然度 |

若你的模型部署地址不同，修改 URL 即可。例如部署在局域网其他机器：

```
http://192.168.x.x:8080/v1/chat/completions
```

## 🔧 功能一览（继承自原版）

- 网页双语对照翻译（整页 / 悬停）
- 划词翻译 + 英文词典
- 输入框即时翻译
- YouTube 字幕翻译（含 AI 断句）
- 自定义译文样式、专业术语
- WebDAV / KISS-Worker 数据同步

## 🙏 致谢

本项目 Fork 自开源项目 [kiss-translator](https://github.com/fishjar/kiss-translator)，感谢原作者 [Gabe](https://github.com/fishjar) 的杰出工作。

## 📄 许可证

[GNU General Public License v3.0](LICENSE)

本项目为 GPLv3 协议的衍生作品。原始版权归属 Gabe，特化改动版权归属 addmoretee。
