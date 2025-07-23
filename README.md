# NEXT CAT 主题
Forkd Halo 2.0 Earth 主题
## FQA
  - F1: "本主题添加了什么"
  - Q1: “添加了现代化的设计，支持多种布局和自定义选项，提供了更好的用户体验和视觉效果。”
  - F2: "本主题支持集成了哪些功能？"
  - Q2: “支持支持了更好看的引用和自带的代码高亮”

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

- highlight.js 代码高亮：<https://halo.run/store/apps/app-sqpgf>
- lightgallery.js 灯箱：<https://halo.run/store/apps/app-OoggD>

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
