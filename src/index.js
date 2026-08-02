// 本文件为 CRA 入口占位。本特化版本仅构建 Chrome 扩展，
// 实际扩展入口由 config-overrides.js 定义（popup/options/content 等）。
// 此文件满足 Create React App 的入口文件校验，不参与 Chrome 构建。
import React from "react";
import ReactDOM from "react-dom/client";

const App = () => (
  <div style={{ padding: 40, fontFamily: "sans-serif" }}>
    <h2>KISS Translator · Qwen 特化版</h2>
    <p>这是一个 Chrome 扩展项目，请通过扩展管理页加载使用。</p>
    <p>
      详见{" "}
      <a href="https://github.com/addmoretee/kiss-translator-qwen3.6-special">
        GitHub 仓库
      </a>
    </p>
  </div>
);

const root = ReactDOM.createRoot(document.getElementById("root"));
root.render(<App />);
