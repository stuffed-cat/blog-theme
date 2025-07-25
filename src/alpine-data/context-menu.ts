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
        const menuWidth = 240; // 预估菜单宽度
        const menuHeight = Math.max(this.items.length * 36 + 16, 100); // 预估菜单高度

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
    "jsModule.contextMenu.copy": "Copy",
    "jsModule.contextMenu.selectAll": "Select All",
    "jsModule.contextMenu.openLink": "Open Link",
    "jsModule.contextMenu.copyLink": "Copy Link",
    "jsModule.contextMenu.refresh": "Refresh",
    "jsModule.contextMenu.back": "Back",
    "jsModule.contextMenu.forward": "Forward",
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
      if (selectedText) {
        contextMenuItems.push(createCopyMenuItem(selectedText));
        contextMenuItems.push(createSeparatorMenuItem());
      }

      // 通用菜单项
      contextMenuItems.push(createSelectAllMenuItem());
      contextMenuItems.push(createSeparatorMenuItem());
      contextMenuItems.push(createBackMenuItem());
      contextMenuItems.push(createForwardMenuItem());
      contextMenuItems.push(createSeparatorMenuItem());
      contextMenuItems.push(createRefreshMenuItem());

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
