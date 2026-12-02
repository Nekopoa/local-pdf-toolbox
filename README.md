# local-pdf-toolbox

**离线 PDF 工具箱：合并、拆分、压缩、旋转、图片转 PDF、PDF 转图片，全部在你的浏览器本地完成，文件不上传任何服务器。**

**在线使用（GitHub Pages）：https://nekopoa.github.io/local-pdf-toolbox/**

在线 PDF 网站的通病：要你把身份证、合同、简历传到陌生服务器，还限次数、加水印、收费。
这个工具的处理逻辑全部跑在页面里的 JavaScript 中，没有后端、没有上传接口、没有统计代码。
断网也能用——正式版会把依赖库打包进仓库，做到真正的全离线。

## 功能（第一版）

- **合并**：多个 PDF 按你排的顺序合成一个
- **拆分**：按页码范围提取（如 `1-3,5,8-10`），或每页拆成单独文件
- **压缩**：把页面重渲染为图片再重组，扫描件效果明显（注意：文字会变成图片，不再可选中，适合扫描件；纯文字 PDF 压缩收益小，页面会如实提示）
- **旋转**：整份 PDF 顺时针旋转 90° / 180° / 270°
- **图片转 PDF**：多张 JPG / PNG 按你排的顺序合成一个 PDF
- **PDF 转图片**：逐页导出 PNG（1 / 2 / 3 倍清晰度）

## 隐私设计（写进项目原则，不只是口号）

1. 无服务器：仓库里不存在任何接收文件的代码
2. 无统计、无第三方脚本（正式版依赖库全部本地打包，不走 CDN）
3. 可验证：任何人可以断网打开页面完成全部操作

## 仓库结构（规划）

```
index.html          单页应用，打开即用（GitHub Pages 直接托管）
vendor/             本地打包的 pdf-lib / pdf.js（正式版）
README.md
LICENSE             MIT
```

## 路线图

- [x] v0.1 草稿：合并 / 拆分 / 压缩原型
- [x] v0.2 依赖库本地打包，彻底离线（vendor/：pdf-lib 1.17.1、pdf.js 3.11.174，页面已无外部引用）；旋转函数已由 OpenRouter 免费模型生成并用测试 PDF 验证（+90°、累加到 270°、非法角度报错）
- [x] v0.2 旋转页签接入界面（界面代码由 OpenRouter 免费模型生成，已验收）
- [x] v1 已上线：仓库 Nekopoa/local-pdf-toolbox，GitHub Pages https://nekopoa.github.io/local-pdf-toolbox/（2026-12-01，旋转功能已在线上页面实测通过）
- [x] v1.1 图片转 PDF、PDF 转图片（界面代码同样由 OpenRouter 免费模型生成、逐段验收）
- [x] v1.2 中英双语界面（右上角 EN / 中文切换，选择会记住；英文文案由 OpenRouter 免费模型翻译）
- [ ] v0.4 中英双语界面

## 名字备选

- `local-pdf-toolbox`（当前）
- `pdf-no-upload`
- `offline-pdf-kit`

License: MIT
