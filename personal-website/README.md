# 个人档案网站

一个纯静态的个人文件与笔记网站，适合部署到 GitHub Pages。无需后端、数据库或构建工具。

## 功能

- 仓库笔记：在源码中维护 Markdown 笔记，支持搜索、标签和阅读弹窗。
- 本地随手记：在浏览器中新建、编辑、删除笔记，支持 JSON 导出和导入。
- 文件资料：把文件放入 `files/` 文件夹，并在页面中提供打开或下载入口。
- 搜索与筛选：支持按标题、正文、标签、描述等关键词搜索。
- 响应式布局：适配电脑、平板和手机。
- 深浅色主题：可手动切换，也会跟随系统外观。

## 本地预览

直接双击 `index.html` 即可打开。

> 本地随手记使用浏览器 `localStorage` 保存；清理浏览器数据会丢失，建议定期点击“导出 JSON”备份。

## 部署到 GitHub Pages

### 方式一：使用 GitHub 网页上传

1. 在 GitHub 新建仓库。
2. 进入仓库，点击 **Add file → Upload files**。
3. 把本项目中的所有文件和文件夹拖入上传区域，注意保留 `assets`、`files`、`notes` 等目录结构。
4. 填写提交信息并点击 **Commit changes**。
5. 进入 **Settings → Pages**。
6. 在 **Source** 中选择 `Deploy from a branch`。
7. 分支选择 `main`，目录选择 `/root`，然后保存。
8. 等待约 1 分钟，访问 GitHub Pages 提供的网址。

### 方式二：使用 Git 命令行

在本项目文件夹中执行：

```bash
git init
git add .
git commit -m "初始化个人网站"
git branch -M main
git remote add origin https://github.com/你的用户名/你的仓库名.git
git push -u origin main
```

然后按照上面的 **Settings → Pages** 步骤开启 GitHub Pages。

如果仓库名为 `你的用户名.github.io`，网站地址通常是：

```text
https://你的用户名.github.io/
```

如果仓库名为 `personal-website`，网站地址通常是：

```text
https://你的用户名.github.io/personal-website/
```

## 修改个人信息

打开 `assets/js/data.js`，修改 `profile` 中的内容：

```js
profile: {
  name: "你的名字",
  avatarText: "档",
  subtitle: "个人笔记与文件整理",
  heroTitle: "收藏笔记、文件和零散想法",
  heroDesc: "这里可以作为你的个人文件索引、笔记入口和资料归档页。",
  footer: "个人档案网站"
}
```

## 添加仓库笔记

在 `assets/js/data.js` 的 `notes` 数组中复制一段现有笔记，然后修改：

```js
{
  id: "unique-id",
  title: "笔记标题",
  date: "2026-12-24",
  tags: ["标签一", "标签二"],
  summary: "一句话摘要",
  content: "## 正文\n\n这里写 Markdown 内容。"
}
```

注意：

- 每个对象之间要用英文逗号分隔。
- `id` 必须唯一。
- 正文可以使用基础 Markdown 语法。

## 添加文件

1. 把文件复制到 `files/` 文件夹。
2. 打开 `assets/js/data.js`。
3. 在 `files` 数组中添加：

```js
{
  title: "文件名称",
  description: "文件说明",
  path: "files/你的文件名.pdf",
  type: "PDF",
  date: "2026-12-24",
  tags: ["分类"]
}
```

文件名包含中文、空格或特殊字符时通常也可以使用，但建议使用英文文件名，以减少 URL 编码问题。

## 本地随手记说明

“本地随手记”只保存在当前浏览器中，不会自动上传到 GitHub，也不会同步到其他设备。

- 换浏览器、换电脑或清理缓存前，请先导出 JSON 备份。
- 可以通过“导入 JSON”恢复之前导出的笔记。
- 如果需要把某篇随手记永久发布到网站，请复制正文，添加到 `data.js` 的 `notes` 数组中。

## 隐私与安全

GitHub Pages 站点通常是公开可访问的。请勿直接上传以下内容：

- 身份证、护照、银行卡等证件照片；
- 密码、密钥、令牌、私钥；
- 私密合同、财务资料或未公开的个人隐私文件；
- 不希望公开的聊天记录、照片或文档。

如果需要私密保存文件，请使用本地磁盘、加密压缩包或支持权限控制的云存储服务。

## 目录结构

```text
personal-website/
├── index.html          # 网站入口
├── README.md           # 使用说明
├── .nojekyll           # 告诉 GitHub Pages 不要忽略下划线目录
├── .gitignore
├── assets/
│   ├── css/
│   │   └── style.css   # 页面样式
│   └── js/
│       ├── data.js     # 个人信息、仓库笔记、文件列表
│       └── app.js      # 搜索、筛选、弹窗、本地笔记逻辑
├── files/              # 可下载的文件
└── notes/              # 可选：存放 Markdown 原文
```
