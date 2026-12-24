# notes 文件夹

这个文件夹可以用来存放 Markdown 原文或其他笔记素材。

当前网站的“仓库笔记”列表由 `../assets/js/data.js` 中的 `notes` 数组驱动。如果你希望直接管理 `.md` 文件，也可以把文件放在这里，并在 `data.js` 中登记标题、摘要和文件链接。

> 若要让网页直接读取 `.md` 文件正文，需要额外使用 GitHub Pages 上的 `fetch` 加载逻辑；双击本地 `index.html` 时，部分浏览器会因为本地文件安全限制而无法读取外部 Markdown 文件。
