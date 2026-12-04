# 沈展鸣 · 个人网站

线上地址：<https://shen-szm.github.io/>

纯手写的单页个人网站（HTML / CSS / JS，无构建步骤），托管在 GitHub Pages。

## 目录结构

| 文件 | 作用 |
| --- | --- |
| `index.html` | 全部页面内容与文字 |
| `styles.css` | 样式，含日间 / 夜间两套主题 |
| `script.js` | 交互：导航、主题切换、打字机、轮播、奖项筛选、大图查看、岗位匹配器、合成电台 |
| `assets/` | 照片、项目截图、证书（已压缩） |

## 常见修改

- **改文字 / 加经历**：直接编辑 `index.html` 对应版块。奖项在 `#awardList` 里，复制一条 `<li class="award-item" data-level="…">` 即可，顶部的统计数字会自动重算。
- **公开邮箱 / 电话 / 微信**：在 `index.html` 搜索「想公开邮箱」，把注释掉的那段打开并填上信息。
- **换照片**：替换 `assets/` 下同名文件即可（首页背景 `hero-cockpit.jpg`、头像 `avatar.webp`）。
- **岗位匹配器**：能力维度、关键词和证据在 `script.js` 的 `PROFILE` 里；示例 JD 是 `DEMO_JD`。
- **背景音乐**：默认使用浏览器实时合成的电台（不需要音频文件）。想换成自己的歌单，把 mp3 放到 `assets/music/`，再填写 `script.js` 顶部的 `SITE_CONFIG.playlist`。

## 发布

推送到 `main` 分支后 GitHub Pages 会自动更新，通常 1～2 分钟生效。

## 说明

- 岗位匹配器只在浏览器本地分析 JD，不上传任何内容；只有上传 PDF 时才会从 CDN 加载 pdf.js 解析组件。
- 照片与证书仅用于个人展示。
