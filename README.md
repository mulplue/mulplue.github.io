# Jiahe Chen — Academic Homepage

纯静态单页：一个 HTML、一个 CSS、一个 JS。不需要构建，也不依赖外部 CDN（只有 GitHub 星数是浏览器实时请求 GitHub API）。

```
index.html          所有内容都在这里
css/style.css       样式；浅色配色变量在 :root 里，深色在 :root[data-theme="dark"] 里
js/main.js          深浅色切换、邮箱（点击时打开邮件客户端，同时复制地址并弹出提示）、摘要展开、作者折叠、GitHub 星数
assets/pubs/        论文缩略图（16:9 左右最合适，宽 720px 足够）
assets/logos/       Experience 里的机构 logo
assets/img/         profile.jpg 头像；文件不存在时显示首字母 "JC"
assets/fonts/       Lato 400 / 700（SIL OFL 1.1 许可）
assets/favicon.svg  标签页图标（白底黑线，两个半圆：左上一个端点在上边和左边中点，右下一个端点在下边和右边中点，在正中心相切）；favicon-32.png、apple-touch-icon.png 和根目录的 favicon.ico 都是它导出的，改了 SVG 记得一起重新导出，并把 index.html 里图标链接的 ?v= 版本号加一
```

## 本地预览

```bash
python3 -m http.server 8000    # 然后打开 http://localhost:8000
```

不要直接双击 `index.html`，字体可能加载不出来。

## 页面结构

About（头像、简介、图标链接）→ Recent Research（完整论文列表）→ Experience | Service & Honors（桌面端左右两栏，手机端上下排列）。

## 加一篇论文

在 `index.html` 的 Recent Research 里复制一个 `<article class="pub">…</article>`，放在对应的时间位置（最新的在最上面），然后改内容：

| 写法 | 作用 |
|---|---|
| `<b>Jiahe Chen</b>` | 你的名字（加粗 + 橙色下划线） |
| `<sup>*</sup>` / `<sup>†</sup>` | 共同一作 / 通讯作者 |
| `<span class="stars" data-repo="owner/repo">` | 显示 GitHub 星数（实时获取，失败时自动隐藏） |
| `aria-controls="abs-xxx"` 与 `id="abs-xxx"` | `[abs]` 按钮和摘要的对应关系，id 要全页唯一 |

作者超过 10 位左右时，中间部分会折叠成可点击的 “…”，你的名字和最后一位作者始终显示。参数在 `js/main.js` 的 `SHOW` 和 `MIN_HIDDEN`。

## 加一段经历

复制 Experience 里的一个 `<li>…</li>`，把 logo 图片放进 `assets/logos/`。logo 最大显示为 80×40px，方形或横长的都可以。

审稿和荣誉在右栏的 `<dl class="facts">` 里：`<dt>` 是左边的标签，`<dd>` 是每一行内容，同一个标签下可以写多个 `<dd>`。

## 其他修改

- **CV 链接**：`index.html` 图标行里有注释掉的 CV 图标，把 PDF 放到 `assets/cv.pdf` 后取消注释。
- **换字体**：把新的 woff2 放进 `assets/fonts/`，改 `css/style.css` 顶部的 `@font-face` 和 `--font` 变量即可。
- **配色**：只改 `css/style.css` 顶部的变量，浅色和深色两套要一起改。`--orange` 只做装饰用（自己名字的下划线、摘要框边线），不要用在文字上，对比度不够。
- **深浅色模式**：默认跟随系统；右上角按钮手动切换后，选择只在当前标签页会话内记住（sessionStorage），关掉再打开又回到跟随系统。`index.html` `<head>` 里那段内联脚本负责在首屏渲染前定好主题，避免闪烁，不要删。

## 部署到 GitHub Pages

把这个目录的内容推到 `mulplue.github.io` 仓库（替换旧的 AcadHomepage 文件），在仓库 Settings → Pages 里选 "Deploy from a branch"。
如果要继续用 jiahe-chen.cn，在仓库根目录保留（或新建）一个 `CNAME` 文件，内容就是 `jiahe-chen.cn`。
