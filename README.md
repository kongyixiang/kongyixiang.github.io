# 一想集 · Kong's Notes

一个手写的静态个人博客：技术笔记、读书札记与生活随笔。

## 结构

```
.
├── index.html          首页
├── archive.html        文章归档
├── about.html          关于
├── 404.html            自定义 404
├── assets/
│   ├── css/style.css   设计系统与全部样式
│   └── js/main.js      主题切换、目录、阅读进度
└── posts/              文章
```

## 特点

- 纯静态，无框架、无构建步骤、无外部依赖
- 浅色 / 深色主题，跟随系统并可手动切换
- 响应式布局，适配手机与桌面
- 文章页自动生成目录、阅读进度与上一篇 / 下一篇

## 本地预览

```bash
python3 -m http.server 8000
```

然后访问 http://localhost:8000

## 部署

推送到 `main` 分支后，由 GitHub Pages 自动发布。
