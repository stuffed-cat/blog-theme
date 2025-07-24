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
        const position = this.getMenuPosition(event);
        this.x = position.x;
        this.y = position.y;
        this.items = items || [];
        this.visible = true;

        // 延迟添加事件监听器，确保在下一个事件循环中执行
        const self = this;
        setTimeout(function () {
          const hideHandler = function () {
            self.hide();
          };

          // 兼容性更好的事件添加方式
          if (document.addEventListener) {
            document.addEventListener("click", hideHandler, { once: true });
            document.addEventListener("contextmenu", hideHandler, { once: true });
          } else if ((document as any).attachEvent) {
            // IE兼容性
            (document as any).attachEvent("onclick", hideHandler);
            (document as any).attachEvent("oncontextmenu", hideHandler);
          }

          // 存储引用以便后续清理
          (self as any)._hideHandler = hideHandler;
        }, 0);
      } catch (e) {
        console.warn("Context menu show failed:", e);
      }
    },

    hide() {
      try {
        this.visible = false;
        this.items = [];

        // 清理事件监听器
        const hideHandler = (this as any)._hideHandler;
        if (hideHandler) {
          if (document.removeEventListener) {
            document.removeEventListener("click", hideHandler);
            document.removeEventListener("contextmenu", hideHandler);
          } else if ((document as any).detachEvent) {
            // IE兼容性
            (document as any).detachEvent("onclick", hideHandler);
            (document as any).detachEvent("oncontextmenu", hideHandler);
          }
          delete (this as any)._hideHandler;
        }
      } catch (e) {
        console.warn("Context menu hide failed:", e);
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
