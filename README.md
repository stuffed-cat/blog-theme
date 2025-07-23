# Next Cat Theme for Halo 2.0
Forkd Halo 2.0 Earth 主题

## FQA
  - F1: "本主题添加了什么"
  - Q1: "添加了现代化的设计，支持多种布局和自定义选项，提供了更好的用户体验和视觉效果。"
  - F2: "本主题支持集成了哪些功能？"
  - Q2: "支持更好看的引用样式和内置的代码高亮功能，包括25+种编程语言语法高亮、行号显示、一键复制代码、语言标签显示等功能"

## 使用方式

1. 手动从以下地址下载主题包并在 Console 的主题管理界面安装，安装方式可参考：<https://docs.halo.run/user-guide/themes>

    - https://www.halo.run/store/apps/app-KgWqR
    - https://github.com/halo-dev/next-cat-theme/releases

3. 如果安装了[应用市场](https://www.halo.run/store/apps/app-VYJbF)插件，可以直接在应用市场中搜索`Earth`并安装。

## 插件支持

Earth 主题支持以下 Halo 插件：

- 友情链接（/links）：<https://halo.run/store/apps/app-hfbQg>
- 图库（/photos）：<https://halo.run/store/apps/app-BmQJW>
- 瞬间（/moments）：<https://halo.run/store/apps/app-SnwWD>

为了获得更好的体验，你还可以安装以下插件（如果需要）：

- highlight.js 代码高亮：<https://halo.run/store/apps/app-sqpgf>（可选，主题已内置代码高亮功能）
- lightgallery.js 灯箱：<https://halo.run/store/apps/app-OoggD>

## 代码高亮功能

本主题内置了基于 Prism.js 的代码高亮功能，支持以下特性：

### 支持的编程语言
- JavaScript / TypeScript
- HTML / CSS / SCSS
- Java / Python / PHP / Go / Rust / C/C++
- SQL / JSON / YAML / Markdown
- Bash / PowerShell / Docker / Nginx
- 以及更多语言...

### 功能特性
- ✨ **语法高亮**：25+ 种编程语言的语法高亮支持
- 📝 **行号显示**：自动为多行代码添加行号
- 📋 **一键复制**：点击复制按钮快速复制代码
- 🏷️ **语言标签**：显示代码块的编程语言类型
- 🌓 **深色/浅色模式**：完美适配主题的深色和浅色模式
- 📱 **响应式设计**：在移动设备上也有良好的显示效果
- 🔍 **智能检测**：自动检测代码语言类型

### 使用方法
在 Markdown 中使用标准的代码块语法：

\`\`\`javascript
function helloWorld() {
  console.log('Hello, World!');
  return 'NEXT Cat Theme';
}
\`\`\`

如果不指定语言，主题会尝试自动检测代码类型。

## 开发

```bash
git clone git@github.com:halo-dev/next-cat-theme.git ~/halo2-dev/themes/next-cat-theme
```

```bash
cd ~/halo2-dev/themes/next-cat-theme
```

```bash
pnpm install 
```

```bash
pnpm dev
```

主题开发文档可查阅：<https://docs.halo.run/2.0.0-SNAPSHOT/developer-guide/theme/prepare>

## 构建

```bash
pnpm build
```

然后将 `dist` 目录的 `ZIP` 格式压缩包在 Halo 后台上传安装即可。
