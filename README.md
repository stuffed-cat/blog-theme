# Next Cat Theme for Halo 2.0
Forkd Halo 2.0 Earth 主题

## FQA
  - F1: "本主题添加了什么"
  - Q1: "添加了现代化的设计，支持多种布局和自定义选项，提供了更好的用户体验和视觉效果。"
  - F2: "本主题支持集成了哪些功能？"
  - Q2: "支持更好看的引用样式和内置的代码高亮功能，包括25+种编程语言语法高亮、行号显示、一键复制代码、语言标签显示等功能"

## 使用方式

手动从以下地址下载主题包并在 Console 的主题管理界面安装，安装方式可参考：<https://docs.halo.run/user-guide/themes>

    - https://code-dev.online/root/theme/release/

## 插件支持

Next Caat Theme for Halo 2.0 主题支持以下 Halo 插件：

- 友情链接（/links）：<https://halo.run/store/apps/app-hfbQg>
- 友链自助提交（/links）：<https://www.halo.run/store/apps/app-glejqzwk>
- 图库（/photos）：<https://halo.run/store/apps/app-BmQJW>
- 瞬间（/moments）：<https://halo.run/store/apps/app-SnwWD>

为了获得更好的体验，你还可以安装以下插件（如果需要）：

- highlight.js 代码高亮：<https://halo.run/store/apps/app-sqpgf>
- lightgallery.js 灯箱：<https://halo.run/store/apps/app-OoggD>

同时你可以使用 [邮件模板管理](https://www.halo.run/store/apps/app-rnPqE)插件来管理邮件模板。
Next-cat.com使用的邮件模板 [https://next-cat.com/archives/ben-blogde-you-jian-mo-ban](https://next-cat.com/archives/ben-blogde-you-jian-mo-ban)

## 代码块美化功能

本主题内置了代码块美化功能，提供美观的代码展示效果：

### 功能特性
- 📝 **行号显示**：自动为多行代码添加行号
- 📋 **一键复制**：点击复制按钮快速复制代码
- 🏷️ **语言标签**：显示代码块的编程语言类型
- 🌓 **深色/浅色模式**：完美适配主题的深色和浅色模式
- 📱 **响应式设计**：在移动设备上也有良好的显示效果
- 🎨 **美观样式**：现代化的代码块背景和边框设计
- 📏 **自定义滚动条**：优化的横向滚动体验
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
git clone https://code-dev.online/root/theme/release/ ~/halo2-dev/themes/next-cat-theme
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
