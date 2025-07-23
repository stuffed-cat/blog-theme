type ColorSchemeType = "system" | "dark" | "light";

export default () => ({
  colorSchemes: [
    { label: "暗色", value: "dark", icon: "i-gg-moon" },
    { label: "亮色", value: "light", icon: "i-gg-sun" },
    { label: "跟随系统", value: "system", icon: "i-gg-dark-mode" },
  ],
  currentValue: "system" as ColorSchemeType,

  init() {
    // 初始化时从localStorage获取值
    const stored = localStorage.getItem("color-scheme") as ColorSchemeType;
    this.currentValue = stored || "system";

    // 使用国际化资源（如果可用）
    if (window.i18nResources) {
      this.colorSchemes[0].label = window.i18nResources["jsModule.colorSchemeSwitcher.dark"] || "暗色";
      this.colorSchemes[1].label = window.i18nResources["jsModule.colorSchemeSwitcher.light"] || "亮色";
      this.colorSchemes[2].label = window.i18nResources["jsModule.colorSchemeSwitcher.auto"] || "跟随系统";
    }
  },

  get colorScheme() {
    return this.colorSchemes.find((x) => x.value === this.currentValue) || this.colorSchemes[2];
  },

  setColorScheme(value: ColorSchemeType) {
    this.currentValue = value;

    // 直接操作DOM而不依赖于main模块
    if (value === "system") {
      const prefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
      document.documentElement.classList.toggle("dark", prefersDark);
      document.documentElement.classList.toggle("light", !prefersDark);
    } else {
      document.documentElement.classList.toggle("dark", value === "dark");
      document.documentElement.classList.toggle("light", value === "light");
    }

    // 保存到localStorage
    localStorage.setItem("color-scheme", value);
  },
});
