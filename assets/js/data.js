/*
 * 网站内容配置
 * 1. 修改 profile 可以替换姓名、标题和简介。
 * 2. 在 notes 数组中增加对象，即可发布一篇仓库笔记。
 * 3. 把文件放入 files/ 文件夹后，在 files 数组中增加一条文件记录。
 * 注意：对象之间的逗号不要漏掉；正文可以使用基础 Markdown 语法。
 */
window.SITE_DATA = {
  profile: {
    name: "Your Name",
    avatar: "",
    avatarText: "档",
    subtitle: "个人笔记与文件整理",
    heroTitle: "你好，我是 {name}",
    heroDesc: "这里可以作为你的个人文件索引、笔记入口和资料归档页。所有内容都保存在网站源码中，部署到 GitHub Pages 后即可通过网址访问。",
    footer: "个人档案网站 · 由静态 HTML / CSS / JavaScript 构建"
  },

  notes: [
    {
      id: "welcome",
      title: "欢迎使用我的个人档案",
      date: "2026-12-24",
      tags: ["使用说明", "GitHub Pages"],
      summary: "这是一篇示例笔记。你可以在这里记录学习笔记、项目复盘、常用资料入口和零散想法。",
      content: `## 这个网站能做什么

这是一个纯静态个人档案页，不需要数据库或后端服务。你可以用它来：

- 整理学习笔记和项目复盘；
- 归档常用文件、课件、文档和安装包；
- 记录只保存在当前浏览器中的随手记；
- 部署到 GitHub Pages，通过一个网址访问。

## 如何添加一篇仓库笔记

打开 **assets/js/data.js**，在 \`notes\` 数组中复制一段现有笔记，然后修改标题、日期、标签和正文。

正文支持基础 Markdown，例如：

1. 标题使用 \`##\`；
2. 列表使用 \`-\` 或数字编号；
3. 加粗使用 \`**文字**\`；
4. 链接使用 \`[文字](网址)\`。

保存并提交到 GitHub 后，网页会自动显示新笔记。

## 本地随手记和仓库笔记的区别

- **仓库笔记**：写在源码中，会随 GitHub 一起保存，也会出现在线上网站。
- **本地随手记**：保存在当前浏览器的 localStorage 中，不会自动上传；换浏览器或清理缓存后可能丢失，建议定期导出 JSON 备份。

## 隐私提醒

GitHub Pages 通常是公开可访问的。不要把身份证、密码、私密合同、隐私照片等敏感文件直接上传到公开仓库。`
    },
    {
      id: "deploy-checklist",
      title: "部署到 GitHub Pages 的检查清单",
      date: "2026-12-24",
      tags: ["GitHub", "部署"],
      summary: "从创建仓库到打开网页的基础步骤，适合第一次使用 GitHub Pages。",
      content: `## 部署步骤

1. 在 GitHub 新建一个仓库。
2. 把本文件夹中的所有文件上传到仓库根目录。
3. 进入仓库的 **Settings → Pages**。
4. 在 **Source** 中选择 \`Deploy from a branch\`。
5. 分支选择 \`main\`，目录选择 \`/root\`，然后保存。
6. 等待一分钟左右，访问 GitHub 提供的 Pages 网址。

## 如果你使用命令行

在本项目文件夹中执行：

\`\`\`bash
git init
git add .
git commit -m "初始化个人网站"
git branch -M main
git remote add origin https://github.com/你的用户名/仓库名.git
git push -u origin main
\`\`\`

如果你的仓库名是 \`你的用户名.github.io\`，网站地址通常是：

\`https://你的用户名.github.io/\`

如果仓库名是 \`personal-website\`，地址通常是：

\`https://你的用户名.github.io/personal-website/\`

## 更新内容

修改文件并保存后，执行：

\`\`\`bash
git add .
git commit -m "更新网站内容"
git push
\`\`\`

GitHub Pages 会在短时间内自动重新部署。`
    }
  ],

  files: [
    {
      title: "使用说明.txt",
      description: "如何添加文件、添加笔记并发布到 GitHub Pages 的简短说明。",
      path: "files/使用说明.txt",
      type: "TXT",
      date: "2026-12-24",
      tags: ["说明"]
    }
  ]
};
