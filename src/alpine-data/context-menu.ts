interface ContextMenuItem {
  label: string;
  icon?: string;
  action: () => void;
  separator?: boolean;
  disabled?: boolean;
  shortcut?: string;
}

interface ContextMenuData {
  visible: boolean;
  x: number;
  y: number;
  items: ContextMenuItem[];
  show: (event: MouseEvent, items: ContextMenuItem[]) => void;
  hide: () => void;
  handleItemClick: (item: ContextMenuItem) => void;
  getMenuPosition: (event: MouseEvent) => { x: number; y: number };
  cleanupEventListeners: () => void;
}

export default function contextMenu(): ContextMenuData {
  return {
    visible: false,
    x: 0,
    y: 0,
    items: [],

    show(event: MouseEvent, items: ContextMenuItem[]) {
      try {
        event.preventDefault();

        // 先清理之前的监听器
        this.cleanupEventListeners();

        const position = this.getMenuPosition(event);
        this.x = position.x;
        this.y = position.y;
        this.items = items || [];
        this.visible = true;

        // 延迟添加事件监听器，确保在下一个事件循环中执行
        const self = this;
        setTimeout(function () {
          const hideHandler = function (e: Event) {
            // 防止在菜单本身上点击时关闭
            if (e.target && (e.target as Element).closest(".context-menu")) {
              return;
            }
            self.hide();
          };

          // 存储引用以便后续清理
          (self as any)._hideHandler = hideHandler;
          (self as any)._isEventListenerAttached = true;

          // 添加事件监听器
          if (document.addEventListener) {
            document.addEventListener("click", hideHandler, { once: true, passive: true });
            document.addEventListener("contextmenu", hideHandler, { once: true, passive: true });
            document.addEventListener(
              "keydown",
              function (e: KeyboardEvent) {
                if (e.key === "Escape") {
                  self.hide();
                }
              },
              { once: true, passive: true },
            );
          }
        }, 0);
      } catch (e) {
        console.warn("Context menu show failed:", e);
      }
    },

    hide() {
      try {
        this.visible = false;
        this.items = [];
        this.cleanupEventListeners();
      } catch (e) {
        console.warn("Context menu hide failed:", e);
      }
    },

    cleanupEventListeners() {
      try {
        // 清理事件监听器
        const hideHandler = (this as any)._hideHandler;
        const isAttached = (this as any)._isEventListenerAttached;

        if (hideHandler && isAttached) {
          if (document.removeEventListener) {
            document.removeEventListener("click", hideHandler);
            document.removeEventListener("contextmenu", hideHandler);
          }
          delete (this as any)._hideHandler;
          delete (this as any)._isEventListenerAttached;
        }
      } catch (e) {
        console.warn("Cleanup event listeners failed:", e);
      }
    },

    handleItemClick(item: ContextMenuItem) {
      try {
        if (!item.disabled && item.action && typeof item.action === "function") {
          item.action();
        }
        this.hide();
      } catch (e) {
        console.warn("Context menu item click failed:", e);
        this.hide(); // 确保菜单关闭
      }
    },

    getMenuPosition(event: MouseEvent): { x: number; y: number } {
      try {
        const menuWidth = 280; // 更新的菜单宽度
        const menuHeight = Math.max(this.items.length * 44 + 24, 120); // 更新的菜单高度

        let x = event.clientX || 0;
        let y = event.clientY || 0;

        // 获取窗口尺寸，兼容老版本浏览器
        const windowWidth = window.innerWidth || document.documentElement.clientWidth || document.body.clientWidth;
        const windowHeight = window.innerHeight || document.documentElement.clientHeight || document.body.clientHeight;

        // 防止菜单超出屏幕右边界
        if (x + menuWidth > windowWidth) {
          x = Math.max(windowWidth - menuWidth - 10, 10);
        }

        // 防止菜单超出屏幕下边界
        if (y + menuHeight > windowHeight) {
          y = Math.max(windowHeight - menuHeight - 10, 10);
        }

        // 确保坐标不为负数
        x = Math.max(x, 0);
        y = Math.max(y, 0);

        return { x: x, y: y };
      } catch (e) {
        console.warn("Get menu position failed:", e);
        return { x: 0, y: 0 };
      }
    },
  };
}

// 获取国际化文本的辅助函数
function getI18nText(key: string, fallback: string): string {
  // 尝试从window.i18nResources获取国际化文本
  const i18nResources = (window as any).i18nResources;
  if (i18nResources && i18nResources[key]) {
    return i18nResources[key];
  }

  // 备用的静态翻译表
  const translations: Record<string, string> = {
    "jsModule.contextMenu.copy": "复制",
    "jsModule.contextMenu.selectAll": "全选",
    "jsModule.contextMenu.openLink": "打开链接",
    "jsModule.contextMenu.copyLink": "复制链接",
    "jsModule.contextMenu.refresh": "刷新",
    "jsModule.contextMenu.back": "后退",
    "jsModule.contextMenu.forward": "前进",
    "jsModule.contextMenu.searchGoogle": "在Google中搜索",
    "jsModule.contextMenu.translate": "翻译",
    "jsModule.contextMenu.devTools": "开发者工具",
    "jsModule.contextMenu.print": "打印",
    "jsModule.contextMenu.fullscreen": "切换全屏",
    "jsModule.contextMenu.scrollToTop": "回到顶部",
    "jsModule.contextMenu.scrollToBottom": "滚动到底部",
    "jsModule.contextMenu.share": "分享页面",
    "jsModule.contextMenu.bookmark": "收藏",
    "jsModule.contextMenu.viewSource": "查看源代码",
    "jsModule.contextMenu.saveImage": "保存图片",
    "jsModule.contextMenu.copyImageUrl": "复制图片链接",
    "jsModule.contextMenu.openImageNewTab": "在新标签页中打开图片",
  };
  return translations[key] || fallback;
}

// 导出一些常用的右键菜单项工厂函数
export const createCopyMenuItem = (text: string): ContextMenuItem => ({
  label: getI18nText("jsModule.contextMenu.copy", "Copy"),
  icon: "copy",
  action: () => {
    navigator.clipboard.writeText(text).then(() => {
      // 可以添加复制成功的提示
      console.log("Text copied to clipboard");
    });
  },
});

export const createSelectAllMenuItem = (): ContextMenuItem => ({
  label: getI18nText("jsModule.contextMenu.selectAll", "Select All"),
  icon: "select-all",
  shortcut: "Ctrl+A",
  action: () => {
    const selection = window.getSelection();
    const range = document.createRange();
    range.selectNodeContents(document.body);
    selection?.removeAllRanges();
    selection?.addRange(range);
  },
});

export const createOpenLinkMenuItem = (url: string): ContextMenuItem => ({
  label: getI18nText("jsModule.contextMenu.openLink", "Open Link"),
  icon: "external-link",
  action: () => {
    window.open(url, "_blank", "noopener,noreferrer");
  },
});

export const createCopyLinkMenuItem = (url: string): ContextMenuItem => ({
  label: getI18nText("jsModule.contextMenu.copyLink", "Copy Link"),
  icon: "link",
  action: () => {
    navigator.clipboard.writeText(url);
  },
});

export const createSeparatorMenuItem = (): ContextMenuItem => ({
  label: "",
  separator: true,
  action: () => {},
});

export const createRefreshMenuItem = (): ContextMenuItem => ({
  label: getI18nText("jsModule.contextMenu.refresh", "Refresh"),
  icon: "refresh",
  shortcut: "F5",
  action: () => {
    window.location.reload();
  },
});

export const createBackMenuItem = (): ContextMenuItem => ({
  label: getI18nText("jsModule.contextMenu.back", "Back"),
  icon: "arrow-left",
  shortcut: "Alt+←",
  action: () => {
    window.history.back();
  },
  disabled: window.history.length <= 1,
});

export const createForwardMenuItem = (): ContextMenuItem => ({
  label: getI18nText("jsModule.contextMenu.forward", "Forward"),
  icon: "arrow-right",
  shortcut: "Alt+→",
  action: () => {
    window.history.forward();
  },
});

// 新增的菜单项工厂函数
export const createSearchMenuItem = (selectedText: string): ContextMenuItem => ({
  label: getI18nText("jsModule.contextMenu.searchGoogle", "Search on Google"),
  icon: "search",
  action: () => {
    const query = encodeURIComponent(selectedText);
    window.open(`https://www.google.com/search?q=${query}`, "_blank", "noopener,noreferrer");
  },
});

export const createTranslateMenuItem = (selectedText: string): ContextMenuItem => ({
  label: getI18nText("jsModule.contextMenu.translate", "Translate"),
  icon: "translate",
  action: () => {
    const query = encodeURIComponent(selectedText);
    window.open(`https://translate.google.com/?text=${query}`, "_blank", "noopener,noreferrer");
  },
});

export const createDevToolsMenuItem = (): ContextMenuItem => ({
  label: getI18nText("jsModule.contextMenu.devTools", "Developer Tools"),
  icon: "code",
  shortcut: "F12",
  action: () => {
    // 尝试打开开发者工具
    if (typeof window !== "undefined") {
      // 这个方法在某些环境下可能有效
      console.log("开发者工具快捷键：F12");
    }
  },
});

export const createPrintMenuItem = (): ContextMenuItem => ({
  label: getI18nText("jsModule.contextMenu.print", "Print"),
  icon: "printer",
  shortcut: "Ctrl+P",
  action: () => {
    window.print();
  },
});

export const createFullscreenMenuItem = (): ContextMenuItem => ({
  label: getI18nText("jsModule.contextMenu.fullscreen", "Toggle Fullscreen"),
  icon: "fullscreen",
  shortcut: "F11",
  action: () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen();
    } else {
      document.exitFullscreen();
    }
  },
});

export const createScrollToTopMenuItem = (): ContextMenuItem => ({
  label: getI18nText("jsModule.contextMenu.scrollToTop", "Scroll to Top"),
  icon: "arrow-up",
  action: () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  },
});

export const createScrollToBottomMenuItem = (): ContextMenuItem => ({
  label: getI18nText("jsModule.contextMenu.scrollToBottom", "Scroll to Bottom"),
  icon: "arrow-down",
  action: () => {
    window.scrollTo({ top: document.body.scrollHeight, behavior: "smooth" });
  },
});

export const createShareMenuItem = (): ContextMenuItem => ({
  label: getI18nText("jsModule.contextMenu.share", "Share Page"),
  icon: "share",
  action: () => {
    if (navigator.share) {
      navigator.share({
        title: document.title,
        url: window.location.href,
      });
    } else {
      safeCopyText(window.location.href);
      showToast("页面链接已复制到剪贴板");
    }
  },
});

export const createBookmarkMenuItem = (): ContextMenuItem => ({
  label: getI18nText("jsModule.contextMenu.bookmark", "Bookmark"),
  icon: "bookmark",
  shortcut: "Ctrl+D",
  action: () => {
    // 提示用户使用快捷键添加书签
    showToast("请使用 Ctrl+D 添加书签");
  },
});

export const createViewSourceMenuItem = (): ContextMenuItem => ({
  label: getI18nText("jsModule.contextMenu.viewSource", "View Source"),
  icon: "file-text",
  shortcut: "Ctrl+U",
  action: () => {
    window.open(`view-source:${window.location.href}`, "_blank");
  },
});

// 简单的Toast通知函数
function showToast(message: string) {
  const toast = document.createElement("div");
  toast.className = "context-menu-toast";
  toast.textContent = message;
  toast.style.cssText = `
    position: fixed;
    top: 20px;
    right: 20px;
    background: rgba(0, 0, 0, 0.8);
    color: white;
    padding: 12px 16px;
    border-radius: 8px;
    font-size: 14px;
    z-index: 10000;
    backdrop-filter: blur(8px);
    animation: toastSlideIn 0.3s ease-out;
  `;

  document.body.appendChild(toast);

  setTimeout(() => {
    toast.style.animation = "toastSlideOut 0.3s ease-in";
    setTimeout(() => {
      document.body.removeChild(toast);
    }, 300);
  }, 2000);
}

// 全局右键菜单初始化
let isContextMenuInitialized = false;

export function initGlobalContextMenu() {
  if (isContextMenuInitialized) {
    return;
  }

  // 检查Alpine.js是否可用
  if (typeof window.Alpine === "undefined") {
    setTimeout(initGlobalContextMenu, 100);
    return;
  }

  console.log("Context menu initialization started");

  // 为整个文档添加右键菜单
  document.addEventListener("contextmenu", function (event) {
    try {
      // 检查是否在特定元素上右键
      const target = event.target as HTMLElement;

      // 基础菜单项
      const contextMenuItems: ContextMenuItem[] = [];

      // 如果右键在链接上
      if (target.tagName === "A" && (target as HTMLAnchorElement).href) {
        const link = target as HTMLAnchorElement;
        contextMenuItems.push({
          label: getI18nText("jsModule.contextMenu.openLink", "Open Link"),
          icon: "external-link",
          action: function () {
            window.open(link.href, "_blank", "noopener,noreferrer");
          },
        });
        contextMenuItems.push({
          label: getI18nText("jsModule.contextMenu.copyLink", "Copy Link"),
          icon: "link",
          action: function () {
            safeCopyText(link.href);
          },
        });
        contextMenuItems.push(createSeparatorMenuItem());
      }

      // 如果有选中文本
      const selectedText = getSelectedText();
      if (selectedText && selectedText.length > 0) {
        // 限制显示的文本长度
        const displayText = selectedText.length > 20 ? selectedText.substring(0, 20) + "..." : selectedText;

        contextMenuItems.push({
          label: `复制 "${displayText}"`,
          icon: "copy",
          action: function () {
            safeCopyText(selectedText);
            showToast("文本已复制到剪贴板");
          },
        });

        // 搜索功能
        contextMenuItems.push(createSearchMenuItem(selectedText));

        // 翻译功能
        contextMenuItems.push(createTranslateMenuItem(selectedText));

        contextMenuItems.push(createSeparatorMenuItem());
      }

      // 检查是否在图片上右键
      if (target.tagName === "IMG") {
        const img = target as HTMLImageElement;
        contextMenuItems.push({
          label: getI18nText("jsModule.contextMenu.saveImage", "Save Image"),
          icon: "download",
          action: function () {
            const link = document.createElement("a");
            link.href = img.src;
            link.download = img.alt || "image";
            link.click();
          },
        });
        contextMenuItems.push({
          label: getI18nText("jsModule.contextMenu.copyImageUrl", "Copy Image URL"),
          icon: "link",
          action: function () {
            safeCopyText(img.src);
            showToast("图片链接已复制");
          },
        });
        contextMenuItems.push({
          label: getI18nText("jsModule.contextMenu.openImageNewTab", "Open Image in New Tab"),
          icon: "external-link",
          action: function () {
            window.open(img.src, "_blank", "noopener,noreferrer");
          },
        });
        contextMenuItems.push(createSeparatorMenuItem());
      }

      // 通用菜单项
      contextMenuItems.push(createSelectAllMenuItem());

      // 页面操作分组
      contextMenuItems.push(createSeparatorMenuItem());
      contextMenuItems.push(createScrollToTopMenuItem());
      contextMenuItems.push(createScrollToBottomMenuItem());
      contextMenuItems.push(createFullscreenMenuItem());

      // 浏览器操作分组
      contextMenuItems.push(createSeparatorMenuItem());
      contextMenuItems.push(createBackMenuItem());
      contextMenuItems.push(createForwardMenuItem());
      contextMenuItems.push(createRefreshMenuItem());

      // 工具分组
      contextMenuItems.push(createSeparatorMenuItem());
      contextMenuItems.push(createShareMenuItem());
      contextMenuItems.push(createBookmarkMenuItem());
      contextMenuItems.push(createPrintMenuItem());

      // 开发者工具分组（在开发环境或localhost显示）
      if (
        window.location.hostname === "localhost" ||
        window.location.hostname === "127.0.0.1" ||
        window.location.protocol === "file:" ||
        document.querySelector('script[src*="vite"]') ||
        document.querySelector("script[data-vite-dev-id]")
      ) {
        contextMenuItems.push(createSeparatorMenuItem());
        contextMenuItems.push(createViewSourceMenuItem());
        contextMenuItems.push(createDevToolsMenuItem());
      }

      // 显示右键菜单
      const contextMenuElement = document.getElementById("global-context-menu");
      if (contextMenuElement) {
        try {
          const contextMenuData = window.Alpine.$data(contextMenuElement) as ContextMenuData;
          if (contextMenuData && typeof contextMenuData.show === "function") {
            contextMenuData.show(event, contextMenuItems);
            console.log("Context menu shown successfully");
          } else {
            console.warn("Could not access context menu data");
          }
        } catch (e) {
          console.warn("Context menu show failed:", e);
        }
      } else {
        console.warn("Context menu element not found");
      }
    } catch (e) {
      console.warn("Context menu handler failed:", e);
    }
  });

  isContextMenuInitialized = true;
  console.log("Context menu initialization completed");
}

// 安全的复制文本函数
function safeCopyText(text: string): Promise<void> {
  try {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      return navigator.clipboard.writeText(text);
    } else {
      // 备用方法：使用老式的复制方法
      const textArea = document.createElement("textarea");
      textArea.value = text;
      textArea.style.position = "fixed";
      textArea.style.left = "-999999px";
      textArea.style.top = "-999999px";
      document.body.appendChild(textArea);
      textArea.focus();
      textArea.select();
      document.execCommand("copy");
      document.body.removeChild(textArea);
      return Promise.resolve();
    }
  } catch (e) {
    console.warn("Copy failed:", e);
    return Promise.reject(e);
  }
}

// 安全的获取选中文本
function getSelectedText(): string {
  try {
    const selection = window.getSelection();
    return selection ? selection.toString().trim() : "";
  } catch (e) {
    return "";
  }
}

// 自动初始化
if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", function () {
    setTimeout(initGlobalContextMenu, 100);
  });
} else {
  setTimeout(initGlobalContextMenu, 100);
}

// 备用：使用window.onload
if (window.addEventListener) {
  window.addEventListener("load", function () {
    setTimeout(initGlobalContextMenu, 200);
  });
}

// 页面卸载时清理
window.addEventListener("beforeunload", function () {
  try {
    const contextMenuElement = document.getElementById("global-context-menu");
    if (contextMenuElement) {
      const contextMenuData = window.Alpine?.$data(contextMenuElement) as ContextMenuData;
      if (contextMenuData && typeof contextMenuData.cleanupEventListeners === "function") {
        contextMenuData.cleanupEventListeners();
      }
    }
  } catch (e) {
    console.warn("Cleanup before unload failed:", e);
  }
});

// 周期性健康检查，确保右键菜单功能正常
let healthCheckInterval: number | null = null;

function startHealthCheck() {
  if (healthCheckInterval) {
    clearInterval(healthCheckInterval);
  }

  healthCheckInterval = window.setInterval(() => {
    try {
      const contextMenuElement = document.getElementById("global-context-menu");
      if (!contextMenuElement || !window.Alpine?.$data(contextMenuElement)) {
        console.warn("Context menu health check failed, reinitializing...");
        isContextMenuInitialized = false;
        initGlobalContextMenu();
      }
    } catch (e) {
      console.warn("Health check error:", e);
      isContextMenuInitialized = false;
      initGlobalContextMenu();
    }
  }, 30000); // 每30秒检查一次
}

// 在初始化后启动健康检查
export function startContextMenuHealthCheck() {
  setTimeout(startHealthCheck, 5000); // 5秒后开始健康检查
}
