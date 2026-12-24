(function () {
  "use strict";

  const data = window.SITE_DATA || {};
  const profile = data.profile || {};
  const repoNotes = Array.isArray(data.notes) ? data.notes : [];
  const files = Array.isArray(data.files) ? data.files : [];
  const STORAGE_KEY = "personal-website:local-notes:v1";

  const $ = (selector) => document.querySelector(selector);

  const elements = {
    avatar: $("#avatar"),
    profileName: $("#profileName"),
    profileSubtitle: $("#profileSubtitle"),
    heroTitle: $("#heroTitle"),
    heroDesc: $("#heroDesc"),
    footerText: $("#footerText"),
    searchInput: $("#searchInput"),
    resultCount: $("#resultCount"),
    repoBlock: $("#repoNotesBlock"),
    localBlock: $("#localNotesBlock"),
    filesBlock: $("#filesBlock"),
    repoGrid: $("#repoNotesGrid"),
    localGrid: $("#localNotesGrid"),
    filesGrid: $("#filesGrid"),
    repoCount: $("#repoCount"),
    filesCount: $("#filesCount"),
    emptyState: $("#emptyState"),
    newNoteBtn: $("#newNoteBtn"),
    exportBtn: $("#exportBtn"),
    importBtn: $("#importBtn"),
    importFile: $("#importFile"),
    viewerModal: $("#viewerModal"),
    viewerTitle: $("#viewerTitle"),
    viewerMeta: $("#viewerMeta"),
    viewerBody: $("#viewerBody"),
    editorModal: $("#editorModal"),
    editorTitle: $("#editorTitle"),
    noteForm: $("#noteForm"),
    editTitle: $("#editTitle"),
    editTags: $("#editTags"),
    editContent: $("#editContent"),
    themeToggle: $("#themeToggle")
  };

  const state = {
    filter: "all",
    query: ""
  };

  let localNotes = loadLocalNotes();
  let editingId = null;

  function escapeHtml(value) {
    return String(value ?? "").replace(/[&<>"']/g, (char) => ({
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;"
    })[char]);
  }

  function safeUrl(url) {
    const value = String(url || "").trim();
    if (!value) return "#";
    if (/^\s*(javascript|vbscript|data:text\/html)/i.test(value)) return "#";
    return value;
  }

  function today() {
    const date = new Date();
    const pad = (number) => String(number).padStart(2, "0");
    return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
  }

  function makeExcerpt(note) {
    if (note.summary) return note.summary;
    return String(note.content || "")
      .replace(/```[\s\S]*?```/g, " ")
      .replace(/[#>*`_~\[\]()!|-]/g, " ")
      .replace(/\s+/g, " ")
      .trim()
      .slice(0, 140);
  }

  function tagsHtml(tags) {
    const list = Array.isArray(tags) ? tags : [];
    return list
      .filter(Boolean)
      .map((tag) => `<span class="tag">${escapeHtml(tag)}</span>`)
      .join("");
  }

  function inlineFormat(input, inlineCodes) {
    let text = input;

    text = text.replace(
      /!\[([^\]]*)\]\(([^)\s]+)(?:\s+"([^"]*)")?\)/g,
      (match, alt, url, title) => {
        const safe = safeUrl(url);
        const titleAttribute = title ? ` title="${escapeHtml(title)}"` : "";
        return `<img src="${escapeHtml(safe)}" alt="${escapeHtml(alt)}"${titleAttribute} loading="lazy">`;
      }
    );

    text = text.replace(
      /\[([^\]]+)\]\(([^)\s]+)(?:\s+"([^"]*)")?\)/g,
      (match, label, url, title) => {
        const safe = safeUrl(url);
        const titleAttribute = title ? ` title="${escapeHtml(title)}"` : "";
        return `<a href="${escapeHtml(safe)}" target="_blank" rel="noopener noreferrer"${titleAttribute}>${escapeHtml(label)}</a>`;
      }
    );

    text = text.replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>");
    text = text.replace(/(^|[^*])\*([^*\n]+)\*/g, "$1<em>$2</em>");

    text = text.replace(/@@INLINE_CODE_(\d+)@@/g, (match, index) => {
      return `<code>${inlineCodes[Number(index)]}</code>`;
    });

    return text;
  }

  function renderMarkdown(source) {
    if (!source) return '<p class="muted">（暂无正文）</p>';

    let text = escapeHtml(String(source).replace(/\r\n?/g, "\n"));
    const fencedCodes = [];

    text = text.replace(/```([\s\S]*?)```/g, (match, code) => {
      const index = fencedCodes.length;
      fencedCodes.push(code.replace(/^\n+/, "").replace(/\n+$/, ""));
      return `\n@@FENCED_CODE_${index}@@\n`;
    });

    const inlineCodes = [];
    text = text.replace(/`([^`\n]+)`/g, (match, code) => {
      const index = inlineCodes.length;
      inlineCodes.push(code);
      return `@@INLINE_CODE_${index}@@`;
    });

    const lines = text.split("\n");
    let html = "";
    let listType = null;
    let paragraph = [];

    function flushParagraph() {
      if (paragraph.length) {
        html += `<p>${inlineFormat(paragraph.join(" "), inlineCodes)}</p>`;
        paragraph = [];
      }
    }

    function closeList() {
      if (listType) {
        html += `</${listType}>`;
        listType = null;
      }
    }

    for (const rawLine of lines) {
      const line = rawLine.trim();

      const fencedMatch = line.match(/^@@FENCED_CODE_(\d+)@@$/);
      if (fencedMatch) {
        flushParagraph();
        closeList();
        html += `<pre><code>${fencedCodes[Number(fencedMatch[1])]}</code></pre>`;
        continue;
      }

      if (!line) {
        flushParagraph();
        closeList();
        continue;
      }

      let match;

      if ((match = line.match(/^(#{1,6})\s+(.+)$/))) {
        flushParagraph();
        closeList();
        const level = match[1].length;
        html += `<h${level}>${inlineFormat(match[2], inlineCodes)}</h${level}>`;
        continue;
      }

      if (/^(---|\*\*\*|___)$/.test(line)) {
        flushParagraph();
        closeList();
        html += "<hr>";
        continue;
      }

      if ((match = line.match(/^>\s?(.*)$/))) {
        flushParagraph();
        closeList();
        html += `<blockquote>${inlineFormat(match[1], inlineCodes)}</blockquote>`;
        continue;
      }

      if ((match = line.match(/^[-*+]\s+(.+)$/))) {
        if (listType !== "ul") {
          closeList();
          html += "<ul>";
          listType = "ul";
        }
        html += `<li>${inlineFormat(match[1], inlineCodes)}</li>`;
        continue;
      }

      if ((match = line.match(/^\d+[.)]\s+(.+)$/))) {
        if (listType !== "ol") {
          closeList();
          html += "<ol>";
          listType = "ol";
        }
        html += `<li>${inlineFormat(match[1], inlineCodes)}</li>`;
        continue;
      }

      closeList();
      paragraph.push(line);
    }

    flushParagraph();
    closeList();
    return html;
  }

  function matchesQuery(item, query) {
    if (!query) return true;
    const tags = Array.isArray(item.tags) ? item.tags.join(" ") : String(item.tags || "");
    const haystack = [
      item.title,
      item.summary,
      item.content,
      item.description,
      item.path,
      tags
    ].join(" ").toLowerCase();
    return haystack.includes(query);
  }

  function noteCard(note, source) {
    const id = escapeHtml(note.id || "");
    const date = escapeHtml(note.date || note.updated || "未填写日期");
    const excerpt = escapeHtml(makeExcerpt(note)) || "暂无摘要";

    const actions = source === "local"
      ? `
        <button class="btn small" type="button" data-action="view">阅读</button>
        <button class="btn small" type="button" data-action="edit">编辑</button>
        <button class="btn small danger" type="button" data-action="delete">删除</button>
      `
      : `<button class="btn small" type="button" data-action="view">阅读</button>`;

    return `
      <article class="card note-card" data-id="${id}" data-source="${source}">
        <div class="card-meta">
          <time datetime="${date}">${date}</time>
          ${tagsHtml(note.tags)}
        </div>
        <h3>${escapeHtml(note.title || "未命名笔记")}</h3>
        <p class="excerpt">${excerpt}</p>
        <div class="card-actions">${actions}</div>
      </article>
    `;
  }

  function fileKind(path, type) {
    const extension = String(type || path.split(".").pop() || "").toLowerCase();

    if (/pdf|doc|docx|txt|md|xls|xlsx|ppt|pptx|csv|rtf/.test(extension)) return "doc";
    if (/png|jpe?g|gif|webp|svg|bmp|avif/.test(extension)) return "image";
    if (/zip|rar|7z|tar|gz|bz2|xz/.test(extension)) return "archive";
    if (/mp4|mov|avi|mkv|webm|m4v/.test(extension)) return "video";
    if (/mp3|wav|flac|aac|ogg|m4a/.test(extension)) return "audio";
    if (/js|ts|jsx|tsx|html|css|json|py|java|c|cpp|h|go|rs|sh|sql/.test(extension)) return "code";
    return "default";
  }

  function fileCard(file) {
    const path = file.path || "#";
    const href = encodeURI(safeUrl(path));
    const extension = escapeHtml(
      file.type ||
      (String(path).split(".").pop() || "FILE").toUpperCase().slice(0, 4)
    );
    const kind = fileKind(path, file.type);
    const tags = tagsHtml(file.tags);
    const size = file.size ? `<span>${escapeHtml(file.size)}</span>` : "";

    return `
      <article class="card file-card">
        <div class="file-top">
          <div class="file-icon is-${kind}">${extension}</div>
          <div class="file-name">
            <h3><a href="${href}" target="_blank" rel="noopener noreferrer">${escapeHtml(file.title || path)}</a></h3>
          </div>
        </div>
        <p class="file-desc">${escapeHtml(file.description || "暂无说明")}</p>
        <div class="card-meta">
          <time>${escapeHtml(file.date || "未填写日期")}</time>
          ${size}
          ${tags}
        </div>
        <div class="card-actions">
          <a class="btn primary small" href="${href}" target="_blank" rel="noopener noreferrer" download>打开 / 下载</a>
        </div>
      </article>
    `;
  }

  function emptyHtml(text) {
    return `<div class="grid-empty">${escapeHtml(text)}</div>`;
  }

  function render() {
    const query = state.query.trim().toLowerCase();

    const visibleRepoNotes = repoNotes.filter((note) => matchesQuery(note, query));
    const visibleLocalNotes = localNotes.filter((note) => matchesQuery(note, query));
    const visibleFiles = files.filter((file) => matchesQuery(file, query));

    elements.repoGrid.innerHTML = visibleRepoNotes.length
      ? visibleRepoNotes.map((note) => noteCard(note, "repo")).join("")
      : emptyHtml("没有匹配的仓库笔记");

    elements.localGrid.innerHTML = visibleLocalNotes.length
      ? visibleLocalNotes.map((note) => noteCard(note, "local")).join("")
      : emptyHtml("还没有本地随手记。点击右上角“新建笔记”开始记录。");

    elements.filesGrid.innerHTML = visibleFiles.length
      ? visibleFiles.map(fileCard).join("")
      : emptyHtml("没有匹配的文件");

    elements.repoCount.textContent = visibleRepoNotes.length;
    elements.filesCount.textContent = visibleFiles.length;

    const showNotes = state.filter !== "files";
    const showFiles = state.filter !== "notes";

    elements.repoBlock.hidden = !showNotes;
    elements.localBlock.hidden = !showNotes;
    elements.filesBlock.hidden = !showFiles;

    const total = state.filter === "files"
      ? visibleFiles.length
      : state.filter === "notes"
        ? visibleRepoNotes.length + visibleLocalNotes.length
        : visibleRepoNotes.length + visibleLocalNotes.length + visibleFiles.length;

    elements.resultCount.textContent = query
      ? `找到 ${total} 条结果`
      : `共 ${total} 条`;

    elements.emptyState.hidden = total !== 0;
  }

  function openViewer(note) {
    elements.viewerTitle.textContent = note.title || "未命名笔记";
    elements.viewerMeta.innerHTML = `
      <time>${escapeHtml(note.date || note.updated || "未填写日期")}</time>
      ${tagsHtml(note.tags)}
    `;
    elements.viewerBody.innerHTML = renderMarkdown(note.content || "");
    elements.viewerModal.hidden = false;
    document.body.style.overflow = "hidden";
  }

  function openEditor(note) {
    editingId = note ? note.id : null;
    elements.editorTitle.textContent = note ? "编辑笔记" : "新建笔记";
    elements.editTitle.value = note?.title || "";
    elements.editTags.value = Array.isArray(note?.tags) ? note.tags.join(", ") : "";
    elements.editContent.value = note?.content || "";
    elements.editorModal.hidden = false;
    document.body.style.overflow = "hidden";
    window.setTimeout(() => elements.editTitle.focus(), 60);
  }

  function closeModal(modal) {
    modal.hidden = true;
    if (!document.querySelector(".modal:not([hidden])")) {
      document.body.style.overflow = "";
    }
  }

  function deleteNote(note) {
    const confirmed = window.confirm(`确定删除「${note.title || "未命名笔记"}」吗？此操作不可恢复。`);
    if (!confirmed) return;

    localNotes = localNotes.filter((item) => item.id !== note.id);
    saveLocalNotes();
    render();
  }

  function bindNoteGrid(grid, source) {
    grid.addEventListener("click", (event) => {
      const card = event.target.closest(".note-card");
      if (!card) return;

      const id = card.dataset.id;
      const note = source === "repo"
        ? repoNotes.find((item) => item.id === id)
        : localNotes.find((item) => item.id === id);

      if (!note) return;

      const action = event.target.closest("[data-action]")?.dataset.action || "view";

      if (action === "edit") {
        openEditor(note);
      } else if (action === "delete") {
        deleteNote(note);
      } else {
        openViewer(note);
      }
    });
  }

  function storageAvailable() {
    try {
      window.localStorage.setItem("__personal_site_test__", "1");
      window.localStorage.removeItem("__personal_site_test__");
      return true;
    } catch (error) {
      return false;
    }
  }

  function loadLocalNotes() {
    if (!storageAvailable()) return [];
    try {
      const parsed = JSON.parse(window.localStorage.getItem(STORAGE_KEY) || "[]");
      return Array.isArray(parsed) ? parsed : [];
    } catch (error) {
      return [];
    }
  }

  function saveLocalNotes() {
    if (!storageAvailable()) {
      window.alert("当前浏览器无法保存本地笔记，请使用导出功能备份。");
      return;
    }
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(localNotes));
    } catch (error) {
      window.alert("保存失败：浏览器存储空间不足或禁用了本地存储。");
    }
  }

  function normalizeImportedNote(note, index) {
    const tags = Array.isArray(note.tags)
      ? note.tags.map(String)
      : String(note.tags || "").split(/[,，]/).map((tag) => tag.trim()).filter(Boolean);

    const date = note.date || today();

    return {
      id: String(note.id || `local-${Date.now()}-${index}`),
      title: String(note.title || "未命名笔记"),
      content: String(note.content || ""),
      tags,
      date,
      updated: note.updated || date
    };
  }

  function exportNotes() {
    const payload = JSON.stringify(localNotes, null, 2);
    const blob = new Blob([payload], { type: "application/json;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `本地笔记备份-${today()}.json`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  }

  async function importNotes(file) {
    try {
      const text = await file.text();
      const parsed = JSON.parse(text);

      if (!Array.isArray(parsed)) {
        throw new Error("备份文件格式不正确");
      }

      const incoming = parsed
        .filter((note) => note && (note.title || note.content))
        .map(normalizeImportedNote);

      if (!incoming.length) {
        throw new Error("备份文件中没有有效笔记");
      }

      const map = new Map(localNotes.map((note) => [note.id, note]));
      incoming.forEach((note) => map.set(note.id, note));

      localNotes = Array.from(map.values()).sort((a, b) => {
        return String(b.updated || b.date).localeCompare(String(a.updated || a.date));
      });

      saveLocalNotes();
      render();
      window.alert(`导入完成：新增或更新 ${incoming.length} 条笔记。`);
    } catch (error) {
      window.alert("导入失败：请选择本网站导出的 JSON 备份文件。");
    }
  }

  function applyTheme(theme) {
    document.documentElement.dataset.theme = theme;
    elements.themeToggle.textContent = theme === "dark" ? "浅色模式" : "深色模式";
  }

  function initProfile() {
    if (profile.name) {
      elements.profileName.textContent = profile.name;
      document.title = `${profile.name}的个人档案`;
    }
    const heroAvatar = $("#heroAvatar");

    if (profile.avatar) {
      const avatarUrl = encodeURI(safeUrl(profile.avatar));
      elements.avatar.innerHTML = `<img src="${avatarUrl}" alt="${escapeHtml(profile.name || "头像")}">`;
      if (heroAvatar) {
        heroAvatar.innerHTML = `<img src="${avatarUrl}" alt="${escapeHtml(profile.name || "头像")}">`;
      }
    } else if (profile.avatarText) {
      elements.avatar.textContent = profile.avatarText;
      if (heroAvatar) heroAvatar.textContent = profile.avatarText;
    }
    if (profile.subtitle) elements.profileSubtitle.textContent = profile.subtitle;
    if (profile.heroTitle) {
      elements.heroTitle.textContent = profile.heroTitle.replace("{name}", profile.name || "");
    }
    if (profile.heroDesc) elements.heroDesc.textContent = profile.heroDesc;

    const heroRole = $("#heroRole");
    if (heroRole && profile.subtitle) heroRole.textContent = profile.subtitle;
    if (profile.footer) elements.footerText.textContent = profile.footer;
  }

  function bindEvents() {
    elements.searchInput.addEventListener("input", (event) => {
      state.query = event.target.value;
      render();
    });

    document.querySelectorAll(".tab").forEach((tab) => {
      tab.addEventListener("click", () => {
        state.filter = tab.dataset.filter;
        document.querySelectorAll(".tab").forEach((button) => {
          const active = button === tab;
          button.classList.toggle("is-active", active);
          button.setAttribute("aria-selected", active ? "true" : "false");
        });
        render();
      });
    });

    document.querySelectorAll("[data-quick-filter]").forEach((card) => {
      card.addEventListener("click", () => {
        const filter = card.dataset.quickFilter;
        document.querySelector(`.tab[data-filter="${filter}"]`)?.click();
      });
    });

    elements.newNoteBtn.addEventListener("click", () => openEditor(null));
    elements.exportBtn.addEventListener("click", exportNotes);
    elements.importBtn.addEventListener("click", () => elements.importFile.click());

    elements.importFile.addEventListener("change", (event) => {
      const file = event.target.files?.[0];
      if (file) importNotes(file);
      event.target.value = "";
    });

    elements.noteForm.addEventListener("submit", (event) => {
      event.preventDefault();

      const title = elements.editTitle.value.trim();
      const content = elements.editContent.value.trim();
      const tags = elements.editTags.value
        .split(/[,，]/)
        .map((tag) => tag.trim())
        .filter(Boolean);

      if (!title) {
        window.alert("请填写笔记标题。");
        return;
      }

      const currentDate = today();

      if (editingId) {
        const index = localNotes.findIndex((note) => note.id === editingId);
        if (index !== -1) {
          localNotes[index] = {
            ...localNotes[index],
            title,
            content,
            tags,
            updated: currentDate
          };
        }
      } else {
        localNotes.unshift({
          id: `local-${Date.now()}`,
          title,
          content,
          tags,
          date: currentDate,
          updated: currentDate
        });
      }

      saveLocalNotes();
      render();
      closeModal(elements.editorModal);
    });

    document.querySelectorAll("[data-close-modal]").forEach((button) => {
      button.addEventListener("click", () => {
        closeModal(button.closest(".modal"));
      });
    });

    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape") {
        document.querySelectorAll(".modal:not([hidden])").forEach(closeModal);
      }
    });

    bindNoteGrid(elements.repoGrid, "repo");
    bindNoteGrid(elements.localGrid, "local");

    let theme = "light";
    try {
      theme = window.localStorage.getItem("site-theme") || "light";
    } catch (error) {
      theme = "light";
    }

    applyTheme(theme);
    elements.themeToggle.addEventListener("click", () => {
      const next = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
      applyTheme(next);
      try {
        window.localStorage.setItem("site-theme", next);
      } catch (error) {
        // 忽略主题保存失败，不影响当前页面切换。
      }
    });
  }

  initProfile();
  bindEvents();
  render();
})();
