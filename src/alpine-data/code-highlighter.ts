import Prism from "prismjs";

// 导入常用语言支持
import "prismjs/components/prism-javascript";
import "prismjs/components/prism-typescript";
import "prismjs/components/prism-jsx";
import "prismjs/components/prism-tsx";
import "prismjs/components/prism-css";
import "prismjs/components/prism-scss";
import "prismjs/components/prism-less";
import "prismjs/components/prism-java";
import "prismjs/components/prism-python";
import "prismjs/components/prism-php";
import "prismjs/components/prism-go";
import "prismjs/components/prism-rust";
import "prismjs/components/prism-c";
import "prismjs/components/prism-cpp";
import "prismjs/components/prism-csharp";
import "prismjs/components/prism-sql";
import "prismjs/components/prism-json";
import "prismjs/components/prism-yaml";
import "prismjs/components/prism-markdown";
import "prismjs/components/prism-bash";
import "prismjs/components/prism-powershell";
import "prismjs/components/prism-docker";
import "prismjs/components/prism-nginx";

// 扩展Window接口
declare global {
  interface Window {
    Prism: typeof Prism;
    codeHighlighter: CodeHighlighter;
  }
}

export class CodeHighlighter {
  private initialized = false;

  constructor() {
    this.init();
    // 确保在DOM加载完成后也初始化
    if (document.readyState === "loading") {
      document.addEventListener("DOMContentLoaded", () => {
        setTimeout(() => this.autoDetectAndHighlight(), 100);
      });
    } else {
      setTimeout(() => this.autoDetectAndHighlight(), 100);
    }
  }

  private init() {
    if (this.initialized) return;

    // 配置Prism.js
    (window as any).Prism = (window as any).Prism || {};
    (window as any).Prism.manual = true;

    this.initialized = true;
  }

  public highlightAll() {
    if (!this.initialized) {
      this.init();
    }

    // 高亮所有代码块
    Prism.highlightAll();

    // 为代码块添加额外的功能
    this.enhanceCodeBlocks();
  }

  public highlightElement(element: Element) {
    if (!this.initialized) {
      this.init();
    }

    Prism.highlightElement(element);
    this.enhanceCodeBlock(element.closest("pre") as HTMLElement);
  }

  private enhanceCodeBlocks() {
    document.querySelectorAll('pre[class*="language-"]').forEach((pre) => {
      this.enhanceCodeBlock(pre as HTMLElement);
    });
  }

  private enhanceCodeBlock(pre: HTMLElement) {
    if (!pre) return;

    // 检查主题配置
    const config = (window as any).themeConfig?.post || {};
    const enableLineNumbers = config.enable_code_line_numbers !== false;
    const enableCopyButton = config.enable_code_copy_button !== false;

    // 添加工具栏容器
    if (!pre.parentElement?.classList.contains("code-toolbar")) {
      const toolbar = document.createElement("div");
      toolbar.className = "code-toolbar";
      pre.parentNode?.insertBefore(toolbar, pre);
      toolbar.appendChild(pre);
    }

    // 添加行号功能
    if (enableLineNumbers) {
      this.addLineNumbers(pre);
    }

    // 获取语言类型
    const languageMatch = pre.className.match(/language-(\w+)/);
    const language = languageMatch ? languageMatch[1] : "text";

    // 添加语言标签
    if (!pre.querySelector(".code-language")) {
      const languageLabel = document.createElement("div");
      languageLabel.className = "code-language";
      languageLabel.textContent = language.toUpperCase();
      pre.appendChild(languageLabel);
    }

    // 添加复制按钮
    if (enableCopyButton && !pre.querySelector(".copy-button")) {
      const copyButton = document.createElement("button");
      copyButton.className = "copy-button";
      copyButton.innerHTML = `
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <rect x="9" y="9" width="13" height="13" rx="2" ry="2"></rect>
          <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"></path>
        </svg>
      `;
      copyButton.title = "复制代码";

      copyButton.addEventListener("click", () => {
        const code = pre.querySelector("code");
        if (code) {
          const text = code.textContent || "";
          navigator.clipboard
            .writeText(text)
            .then(() => {
              copyButton.innerHTML = `
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <polyline points="20,6 9,17 4,12"></polyline>
              </svg>
            `;
              setTimeout(() => {
                copyButton.innerHTML = `
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <rect x="9" y="9" width="13" height="13" rx="2" ry="2"></rect>
                  <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"></path>
                </svg>
              `;
              }, 2000);
            })
            .catch(() => {
              // 降级方案：选择文本
              const range = document.createRange();
              range.selectNodeContents(code);
              const selection = window.getSelection();
              selection?.removeAllRanges();
              selection?.addRange(range);
            });
        }
      });

      pre.appendChild(copyButton);
    }
  }

  private addLineNumbers(pre: HTMLElement) {
    if (pre.classList.contains("line-numbers-added")) return;

    const code = pre.querySelector("code");
    if (!code) return;

    const lines = code.textContent?.split("\n") || [];
    if (lines.length <= 1) return;

    // 添加行号容器
    const lineNumbersContainer = document.createElement("span");
    lineNumbersContainer.className = "line-numbers-rows";
    lineNumbersContainer.setAttribute("aria-hidden", "true");

    // 生成行号
    for (let i = 0; i < lines.length; i++) {
      const lineNumber = document.createElement("span");
      lineNumbersContainer.appendChild(lineNumber);
    }

    pre.appendChild(lineNumbersContainer);
    pre.classList.add("line-numbers", "line-numbers-added");
  }

  public autoDetectAndHighlight() {
    // 检查主题配置是否启用代码高亮
    const enableCodeHighlight = (window as any).themeConfig?.post?.enable_code_highlight !== false;
    if (!enableCodeHighlight) {
      return;
    }

    // 处理所有的pre code组合，无论是否有语言类
    document.querySelectorAll("pre").forEach((pre) => {
      const code = pre.querySelector("code");
      if (!code) return;

      // 如果没有语言类，尝试自动检测
      if (!pre.className.includes("language-")) {
        const text = code.textContent || "";
        const detectedLanguage = this.detectLanguage(text);
        pre.className += ` language-${detectedLanguage}`;
        code.className += ` language-${detectedLanguage}`;
      }

      // 高亮代码
      this.highlightElement(code);
    });

    // 也处理已经有语言类的代码块
    document.querySelectorAll('pre[class*="language-"] code').forEach((code) => {
      this.highlightElement(code);
    });
  }

  private detectLanguage(code: string): string {
    // 简单的语言检测逻辑
    if (code.includes("function") && code.includes("{") && code.includes("}")) {
      if (code.includes("const ") || code.includes("let ") || code.includes("=>")) {
        return "javascript";
      }
      if (code.includes("def ") || (code.includes("import ") && code.includes(":"))) {
        return "python";
      }
      if (code.includes("public ") || code.includes("private ") || code.includes("class ")) {
        return "java";
      }
    }

    if (code.includes("<?php")) return "php";
    if (code.includes("package main") || code.includes("func ")) return "go";
    if (code.includes("#include") || code.includes("int main")) return "c";
    if (code.includes("SELECT") || code.includes("FROM") || code.includes("WHERE")) return "sql";
    if (code.includes("<html") || code.includes("<div") || code.includes("<p>")) return "html";
    if (code.includes("{") && code.includes(":") && code.includes('"')) return "json";
    if (code.includes("---") || code.includes("- ")) return "yaml";
    if (code.includes("$") && code.includes("#!/bin/bash")) return "bash";

    return "text";
  }
}

// 导出实例
export const codeHighlighter = new CodeHighlighter();

// 全局注册
window.codeHighlighter = codeHighlighter;
