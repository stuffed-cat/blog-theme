/**
 * 代码块增强器 - 仅提供美化功能，不包含语法高亮
 * 保留复制按钮、行号、语言标签等功能
 */

export class CodeBlockEnhancer {
  private initialized = false;

  constructor() {
    this.init();
  }

  private init() {
    if (this.initialized) return;
    this.initialized = true;
  }

  public enhanceAllCodeBlocks() {
    document.querySelectorAll("pre").forEach((pre) => {
      this.enhanceCodeBlock(pre as HTMLElement);
    });
  }

  private enhanceCodeBlock(pre: HTMLElement) {
    if (!pre) return;

    // 防止重复增强
    if (pre.classList.contains("enhanced")) return;
    pre.classList.add("enhanced");

    // 检查主题配置
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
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

    const text = code.textContent || "";
    const lines = text.split("\n");

    // 如果最后一行是空行，不计算在内（通常由换行符产生）
    const lineCount = lines[lines.length - 1] === "" ? lines.length - 1 : lines.length;

    if (lineCount <= 1) return;

    // 添加行号容器
    const lineNumbersContainer = document.createElement("span");
    lineNumbersContainer.className = "line-numbers-rows";
    lineNumbersContainer.setAttribute("aria-hidden", "true");

    // 生成行号
    for (let i = 0; i < lineCount; i++) {
      const lineNumber = document.createElement("span");
      lineNumbersContainer.appendChild(lineNumber);
    }

    pre.appendChild(lineNumbersContainer);
    pre.classList.add("line-numbers", "line-numbers-added");
  }

  public autoEnhanceCodeBlocks() {
    try {
      // 等待DOM完全加载
      if (document.readyState !== "complete") {
        document.addEventListener("DOMContentLoaded", () => {
          setTimeout(() => this.performEnhancement(), 100);
        });
        return;
      }

      this.performEnhancement();
    } catch (error) {
      console.error("Code block enhancement failed:", error);
    }
  }

  private performEnhancement() {
    // 处理所有的pre元素
    document.querySelectorAll("pre:not(.enhanced)").forEach((pre) => {
      this.enhanceCodeBlock(pre as HTMLElement);
    });
  }
}

// 导出实例
export const codeBlockEnhancer = new CodeBlockEnhancer();

// 全局注册
declare global {
  interface Window {
    codeBlockEnhancer: CodeBlockEnhancer;
    initCodeBlockEnhancer: () => void;
  }
}

window.codeBlockEnhancer = codeBlockEnhancer;
