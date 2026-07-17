# AI与科技法律服务体系

这是一个可独立嵌入 Pitchbook 的原生 HTML/CSS/JavaScript 板块，视觉系统基于知恒提案模板。

## 文件

- `index.html`：页面结构与可访问性语义
- `styles.css`：品牌样式、响应式、动效与打印样式
- `services-data.js`：八个服务包、场景关系、41 个分项服务及全部详情
- `app.js`：筛选、抽屉、手风琴、焦点管理与联系占位提示

## 查看方式

可直接双击打开 `index.html`。也可以在本目录启动任意静态文件服务器后访问，例如：

```bash
python3 -m http.server 8000
```

然后打开 `http://localhost:8000`。

## 接入说明

页面没有新增第三方依赖。所有图标均为内联 SVG，动画使用 CSS。

所有带有“咨询”或“联系专业团队”的按钮当前显示“联系入口待接入”提示。集成到现有 Pitchbook 时，请在 `app.js` 的 `showContactNotice()` 位置接入项目已有的联系表单、预约方式或联系按钮，不应添加虚构的电话号码、邮箱或链接。
