(() => {
  const root = document.documentElement;
  const themeToggle = document.getElementById('themeToggle');
  const printBtn = document.getElementById('printBtn');
  const mobileMenuBtn = document.getElementById('mobileMenuBtn');
  const mobileDrawer = document.getElementById('mobileDrawer');
  const localClock = document.getElementById('localClock');
  const toast = document.getElementById('toast');

  // 1. 主题切换与持久化
  const savedTheme = localStorage.getItem('site-theme');
  const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
  const initialTheme = savedTheme || (prefersDark ? 'dark' : 'light');
  root.setAttribute('data-theme', initialTheme);

  themeToggle?.addEventListener('click', () => {
    const nextTheme = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
    root.setAttribute('data-theme', nextTheme);
    localStorage.setItem('site-theme', nextTheme);
  });

  // 2. 导出简历（调用浏览器打印）
  printBtn?.addEventListener('click', () => {
    window.print();
  });

  // 3. 移动端菜单
  mobileMenuBtn?.addEventListener('click', () => {
    const isHidden = mobileDrawer.hasAttribute('hidden');
    if (isHidden) {
      mobileDrawer.removeAttribute('hidden');
      mobileMenuBtn.setAttribute('aria-expanded', 'true');
    } else {
      mobileDrawer.setAttribute('hidden', '');
      mobileMenuBtn.setAttribute('aria-expanded', 'false');
    }
  });

  mobileDrawer?.querySelectorAll('a').forEach((link) => {
    link.addEventListener('click', () => {
      mobileDrawer.setAttribute('hidden', '');
      mobileMenuBtn.setAttribute('aria-expanded', 'false');
    });
  });

  // 4. 本地实时时钟
  function updateClock() {
    if (!localClock) return;
    const now = new Date();
    const formatted = new Intl.DateTimeFormat('zh-CN', {
      timeZone: 'Asia/Shanghai',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: false,
    }).format(now);
    localClock.textContent = `${formatted} CST`;
  }
  updateClock();
  setInterval(updateClock, 1000);

  // 5. 轻提示 Toast
  let toastTimer;
  function showToast(message) {
    if (!toast) return;
    toast.textContent = message;
    toast.classList.add('is-visible');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toast.classList.remove('is-visible');
    }, 2400);
  }

  // 6. 复制邮箱地址
  document.querySelectorAll('[data-email]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const email = btn.getAttribute('data-email');
      try {
        await navigator.clipboard.writeText(email);
        showToast(`已复制邮箱：${email}`);
      } catch {
        showToast(`联系邮箱：${email}`);
      }
    });
  });

  // 7. 作品分类筛选
  const filterTabs = document.querySelectorAll('.filter-tab');
  const workCards = document.querySelectorAll('.work-card');

  filterTabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      const filter = tab.getAttribute('data-filter');

      filterTabs.forEach((t) => {
        t.classList.remove('is-active');
        t.setAttribute('aria-selected', 'false');
      });
      tab.classList.add('is-active');
      tab.setAttribute('aria-selected', 'true');

      workCards.forEach((card) => {
        const categories = (card.getAttribute('data-category') || '').split(' ');
        const matched = filter === 'all' || categories.includes(filter);
        card.classList.toggle('is-hidden', !matched);
      });
    });
  });

  // 8. 作品详情弹窗
  const projectDetails = {
    folio: {
      meta: '产品设计 · 全栈开发 · 2026',
      title: 'FolioNote — 杂志级极简写作与知识库',
      desc: 'FolioNote 是一款强调沉浸感与排印美学的个人写作工具。通过本地 IndexedDB 存储与端到端加密同步，确保用户完全掌控自己的内容。',
      highlights: [
        '内置中英文混排自动间距与标点挤压排版引擎',
        '支持离线编辑、毫秒级全文检索与双向链接',
        '首屏加载体积控制在 48KB (Gzipped) 以内',
      ],
      stack: ['TypeScript', 'React', 'IndexedDB', 'CRDT', 'CSS Grid'],
    },
    tokens: {
      meta: '开源工具 · 2025',
      title: 'MonoTokens — 设计令牌 CLI',
      desc: '帮助设计与工程团队打通 Figma Variables 到多端代码仓库的自动化同步，消除样式命名不一致问题。',
      highlights: [
        '支持自动生成 CSS Custom Properties、Tailwind Preset 与 Swift/Kotlin 文件',
        '内置对比度检查（WCAG AA/AAA），构建阶段拦截不合规配色',
        '在 GitHub 上获得 1,200+ Stars',
      ],
      stack: ['Node.js', 'TypeScript', 'Figma API', 'AST'],
    },
    pulse: {
      meta: '全栈开发 · 2025',
      title: 'PulseMetrics — 隐私友好的轻量分析',
      desc: '替代臃肿统计脚本的轻量级 Web 分析服务，无需 Cookie 弹窗即可准确统计 PV/UV、来源渠道与自定义事件。',
      highlights: [
        '采集脚本压缩后仅 1.6KB，不阻塞页面渲染',
        '基于 ClickHouse / SQLite 混合架构，单核服务器可处理百万级日请求',
        '提供简洁的嵌入式公开数据看板',
      ],
      stack: ['Go', 'SQLite', 'Vanilla JS', 'Cloudflare Workers'],
    },
    atelier: {
      meta: '产品设计 · 2024',
      title: 'Atelier Type — 中文网页字体排印实验室',
      desc: '面向设计师与前端工程师的在线排版实验工具，支持实时调节衬线/无衬线字体配对、行高与版心宽度。',
      highlights: [
        '整理 20+ 组适合长文阅读的中英文网页字体组合',
        '一键导出可直接用于项目的 CSS Typography 片段',
        '内置桌面端与移动端双视图实时对比',
      ],
      stack: ['HTML5', 'Modern CSS', 'Variable Fonts', 'JavaScript'],
    },
  };

  const modal = document.getElementById('projectModal');
  const modalClose = document.getElementById('modalClose');
  const modalMeta = document.getElementById('modalMeta');
  const modalTitle = document.getElementById('modalTitle');
  const modalDesc = document.getElementById('modalDesc');
  const modalHighlights = document.getElementById('modalHighlights');
  const modalStack = document.getElementById('modalStack');

  function openProjectModal(projectKey) {
    const data = projectDetails[projectKey];
    if (!data || !modal) return;

    modalMeta.innerHTML = `<span class="tag">${data.meta}</span>`;
    modalTitle.textContent = data.title;
    modalDesc.textContent = data.desc;
    modalHighlights.innerHTML = data.highlights.map((item) => `<li>${item}</li>`).join('');
    modalStack.innerHTML = data.stack.map((tech) => `<span>${tech}</span>`).join('');

    modal.removeAttribute('hidden');
    document.body.style.overflow = 'hidden';
  }

  function closeProjectModal() {
    if (!modal) return;
    modal.setAttribute('hidden', '');
    document.body.style.overflow = '';
  }

  workCards.forEach((card) => {
    card.addEventListener('click', () => {
      const key = card.getAttribute('data-project');
      openProjectModal(key);
    });
  });

  modalClose?.addEventListener('click', closeProjectModal);
  modal?.addEventListener('click', (e) => {
    if (e.target === modal) closeProjectModal();
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !modal.hasAttribute('hidden')) {
      closeProjectModal();
    }
  });

  // 9. 滚动渐显动画
  const revealItems = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12 }
    );
    revealItems.forEach((el) => observer.observe(el));
  } else {
    revealItems.forEach((el) => el.classList.add('is-visible'));
  }
})();
