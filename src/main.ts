import "./styles/tailwind.css";
import "./styles/main.scss";
import Alpine from "alpinejs";
import * as tocbot from "tocbot";
import dropdown from "./alpine-data/dropdown";
import colorSchemeSwitcher from "./alpine-data/color-scheme-switcher";
import upvote from "./alpine-data/upvote";
import share from "./alpine-data/share";
import uiPermission from "./alpine-data/ui-permission";
import { codeBlockEnhancer } from "./alpine-data/code-block-enhancer";
import contextMenu, { initGlobalContextMenu, startContextMenuHealthCheck } from "./alpine-data/context-menu";

// 全局变量声明
window.Alpine = Alpine;

// 扩展Window接口
declare global {
  interface Window {
    Alpine: typeof Alpine;
  }
}

// Alpine.js 数据注册
Alpine.data("dropdown", dropdown);
Alpine.data("colorSchemeSwitcher", colorSchemeSwitcher);
// @ts-ignore
Alpine.data("upvote", upvote);
// @ts-ignore
Alpine.data("share", share);
// @ts-ignore
Alpine.data("uiPermission", uiPermission);
Alpine.data("contextMenu", contextMenu);

// 延迟启动Alpine.js确保所有准备工作完成
setTimeout(() => {
  Alpine.start();
  // 初始化全局右键菜单
  initGlobalContextMenu();
  // 启动健康检查
  startContextMenuHealthCheck();
}, 0);

function initScrollHintHide() {
  const scrollHint = document.getElementById("scroll-hint");

  if (scrollHint) {
    let isScrollHintVisible = true;
    let scrollTimer: number | null = null;

    function hideScrollHint() {
      if (isScrollHintVisible && scrollHint) {
        scrollHint.style.opacity = "0";
        scrollHint.style.pointerEvents = "none";
        isScrollHintVisible = false;

        // 完全隐藏元素以提升性能
        setTimeout(() => {
          if (!isScrollHintVisible && scrollHint) {
            scrollHint.style.display = "none";
          }
        }, 500);
      }
    }

    function handleScrollHint() {
      // 清除之前的定时器
      if (scrollTimer) {
        clearTimeout(scrollTimer);
      }

      // 如果滚动超过100px，隐藏提示
      if (window.scrollY > 100) {
        hideScrollHint();
        // 移除滚动监听器以提升性能
        window.removeEventListener("scroll", handleScrollHint);
      }
    }

    // 监听滚动事件
    window.addEventListener("scroll", handleScrollHint, { passive: true });

    // 通过点击提示来隐藏并滚动
    scrollHint.addEventListener("click", function () {
      hideScrollHint();
      // 平滑滚动到下一个部分
      window.scrollBy({
        top: window.innerHeight * 0.8,
        behavior: "smooth",
      });
    });

    // 一定时间后自动隐藏（防止用户长时间不滚动）
    scrollTimer = window.setTimeout(() => {
      if (isScrollHintVisible && window.scrollY === 0) {
        hideScrollHint();
      }
    }, 10000); // 10秒后自动隐藏
  }
}

// 滚动到顶部按钮功能
document.addEventListener("DOMContentLoaded", () => {
  // 初始化滚动提示隐藏功能
  initScrollHintHide();

  const scrollToTopButton = document.getElementById("btn-scroll-to-top");

  if (!scrollToTopButton) {
    return;
  }

  scrollToTopButton.addEventListener("click", () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  });

  window.addEventListener("scroll", _handleScroll);

  function _handleScroll() {
    if (!scrollToTopButton) {
      return;
    }

    const isDown = window.scrollY > 300;

    if (isDown) {
      scrollToTopButton.style.opacity = "1";
    } else {
      scrollToTopButton.style.opacity = "0";
    }
  }
});

const onScroll = () => {
  const headerMenu = document.getElementById("header-menu");
  if (window.scrollY > 0) {
    headerMenu?.classList.add("menu-sticky");
  } else {
    headerMenu?.classList.remove("menu-sticky");
  }
};

window.addEventListener("scroll", onScroll);

export function generateToc() {
  const content = document.getElementById("content");
  const titles = content?.querySelectorAll("h1, h2, h3, h4");
  if (!titles || titles.length === 0) {
    const tocContainer = document.querySelector(".toc-container");
    tocContainer?.remove();
    return;
  }
  tocbot.init({
    tocSelector: ".toc",
    contentSelector: "#content",
    headingSelector: "h1, h2, h3, h4",
    extraListClasses: "space-y-1 dark:border-slate-500",
    extraLinkClasses:
      "group flex items-center justify-between rounded py-1 px-1.5 transition-all hover:bg-gray-100 text-sm opacity-80 dark:hover:bg-slate-700 dark:text-slate-50",
    collapseDepth: 6,
    headingsOffset: 100,
    scrollSmooth: false,
    tocScrollOffset: 50,
  });

  // 初始化代码块增强器 - 只在生成目录时调用一次
  setTimeout(() => {
    if (window.codeBlockEnhancer) {
      codeBlockEnhancer.autoEnhanceCodeBlocks();
    }
  }, 100);
}

type ColorSchemeType = "system" | "dark" | "light";

export let currentColorScheme: ColorSchemeType = "system";

export function initColorScheme(defaultColorScheme: ColorSchemeType, enableChangeColorScheme: boolean) {
  let colorScheme = defaultColorScheme;

  if (enableChangeColorScheme) {
    colorScheme = (localStorage.getItem("color-scheme") as ColorSchemeType) || defaultColorScheme;
  }

  currentColorScheme = colorScheme;

  setColorScheme(colorScheme, false);
}

export function setColorScheme(colorScheme: ColorSchemeType, store: boolean) {
  if (colorScheme === "system") {
    const prefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
    document.documentElement.classList.add(prefersDark ? "dark" : "light");
    document.documentElement.classList.remove(prefersDark ? "light" : "dark");
  } else {
    document.documentElement.classList.add(colorScheme);
    document.documentElement.classList.remove(colorScheme === "dark" ? "light" : "dark");
  }
  currentColorScheme = colorScheme;
  if (store) {
    localStorage.setItem("color-scheme", colorScheme);
  }
}

window.matchMedia("(prefers-color-scheme: dark)").addEventListener("change", function () {
  if (currentColorScheme === "system") {
    setColorScheme("system", false);
  }
});

// 添加全局函数供模板调用
window.initCodeBlockEnhancer = function () {
  if (window.codeBlockEnhancer) {
    window.codeBlockEnhancer.autoEnhanceCodeBlocks();
  }
};

// 导出main对象供全局使用
const main = {
  initColorScheme,
  setColorScheme,
  generateToc,
  currentColorScheme,
};

// 将main对象暴露到全局
(window as any).main = main;

export default main;

initScrollHintHide();
