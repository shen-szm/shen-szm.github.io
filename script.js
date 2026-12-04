/* ==========================================================================
   沈展鸣 · 个人网站交互脚本
   目录：
     0  可修改的配置        1  工具函数          2  导航栏与阅读进度
     3  主题切换            4  打字机简介        5  鼠标星光
     6  滚动入场            7  任职经历轮播      8  荣誉筛选
     9  图片大图查看        10 岗位匹配器        11 合成电台
     12 返回顶部
   ========================================================================== */

(() => {
  "use strict";

  /* ---------- 0. 可修改的配置 ---------- */
  const SITE_CONFIG = {
    // 想用自己的歌单？把音频文件放到 assets/music/ 目录，然后按下面的格式填写。
    // 留空（[]）时使用内置的 Web Audio 合成电台，不需要任何音频文件。
    // playlist: [{ title: "歌名", artist: "歌手", url: "assets/music/song.mp3" }],
    playlist: [],
    storageKey: "szm-site-theme",
  };

  /* ---------- 1. 工具函数 ---------- */
  const $ = (selector, scope = document) => scope.querySelector(selector);
  const $$ = (selector, scope = document) => Array.from(scope.querySelectorAll(selector));
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)");

  function safeStore(action, value) {
    try {
      return action(value);
    } catch (error) {
      return undefined; // 隐私模式下 localStorage 不可用
    }
  }

  /* ---------- 弹层通用 ---------- */
  const openModals = new Set();
  let lastFocused = null;

  function openModal(modal) {
    if (!modal || openModals.has(modal)) return;
    if (openModals.size === 0) lastFocused = document.activeElement;
    openModals.add(modal);
    modal.classList.add("is-open");
    modal.setAttribute("aria-hidden", "false");
    document.body.classList.add("modal-open");
    $(".modal-close", modal)?.focus({ preventScroll: true });
  }

  function closeModal(modal) {
    if (!modal || !openModals.has(modal)) return;
    openModals.delete(modal);
    modal.classList.remove("is-open");
    modal.setAttribute("aria-hidden", "true");
    if (openModals.size === 0) {
      document.body.classList.remove("modal-open");
      if (lastFocused && typeof lastFocused.focus === "function") lastFocused.focus({ preventScroll: true });
    }
  }

  $$("[data-close-modal]").forEach((backdrop) => {
    backdrop.addEventListener("click", () => closeModal(backdrop.closest(".modal")));
  });
  window.addEventListener("keydown", (event) => {
    if (event.key !== "Escape") return;
    Array.from(openModals).forEach(closeModal);
  });

  /* ---------- 2. 导航栏与阅读进度 ---------- */
  const header = $("#siteHeader");
  const progressBar = $("#scrollProgressBar");
  const navLinks = $$(".nav a");
  const hero = $("#home");
  const scrollCue = $(".scroll-cue");
  const backTopButton = $("#backTopButton");
  const homeToast = $("#homeToast");

  function syncHeader() {
    const scrollY = window.scrollY;
    const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    const heroBottom = hero.offsetTop + hero.offsetHeight;

    header.classList.toggle("scrolled", scrollY > heroBottom - header.offsetHeight - 24);
    if (progressBar) progressBar.style.transform = `scaleX(${Math.min(1, Math.max(0, scrollY / maxScroll))})`;
    scrollCue?.classList.toggle("is-hidden", scrollY > 120);
    backTopButton.classList.toggle("is-visible", scrollY > window.innerHeight * 0.6);

    const marker = scrollY + header.offsetHeight + 120;
    let current = navLinks[0];
    navLinks.forEach((link) => {
      const section = $(link.getAttribute("href"));
      if (section && section.offsetTop <= marker) current = link;
    });
    navLinks.forEach((link) => {
      const isActive = link === current;
      link.classList.toggle("active", isActive);
      if (isActive) link.setAttribute("aria-current", "page");
      else link.removeAttribute("aria-current");
    });
  }

  window.addEventListener("scroll", syncHeader, { passive: true });
  window.addEventListener("resize", syncHeader);
  window.addEventListener("hashchange", () => window.setTimeout(syncHeader, 80));
  window.addEventListener("load", () => window.setTimeout(syncHeader, 80));
  syncHeader();

  /* ---------- 3. 主题切换 ---------- */
  const themeToggle = $("#themeToggle");

  function applyTheme(theme, persist) {
    const isNight = theme === "night";
    document.documentElement.dataset.theme = isNight ? "night" : "day";
    themeToggle.textContent = isNight ? "☾" : "☼";
    themeToggle.setAttribute("aria-label", isNight ? "切换到日间主题" : "切换到夜间主题");
    if (persist) safeStore((key) => localStorage.setItem(key, isNight ? "night" : "day"), SITE_CONFIG.storageKey);
  }

  themeToggle.addEventListener("click", () => {
    applyTheme(document.documentElement.dataset.theme === "night" ? "day" : "night", true);
  });
  applyTheme(document.documentElement.dataset.theme === "night" ? "night" : "day", false);

  /* ---------- 4. 打字机简介 ---------- */
  const typewriter = $(".typewriter-intro");

  function initTypewriter() {
    const text = typewriter.dataset.text || typewriter.textContent.trim();
    if (reduceMotion.matches) {
      typewriter.textContent = text;
      typewriter.classList.add("is-complete");
      return;
    }
    let index = 0;
    typewriter.textContent = "";
    const typeNext = () => {
      index = Math.min(text.length, index + 1);
      typewriter.textContent = text.slice(0, index);
      if (index < text.length) window.setTimeout(typeNext, 34);
      else typewriter.classList.add("is-complete");
    };
    window.setTimeout(typeNext, 500);
  }

  initTypewriter();

  /* ---------- 5. 鼠标星光（仅首页、仅精确指针设备） ---------- */
  function initSparkles() {
    if (reduceMotion.matches || !finePointer.matches) return;
    const icons = ["✨", "⭐", "✦", "✧", "✧"];
    let lastSparkAt = 0;

    window.addEventListener(
      "pointermove",
      (event) => {
        const rect = hero.getBoundingClientRect();
        if (event.clientY < rect.top || event.clientY > rect.bottom) return;
        const now = performance.now();
        if (now - lastSparkAt < 110) return;
        lastSparkAt = now;

        const spark = document.createElement("span");
        spark.className = "cursor-spark";
        spark.setAttribute("aria-hidden", "true");
        spark.textContent = icons[Math.floor(Math.random() * icons.length)];
        spark.style.left = `${event.clientX}px`;
        spark.style.top = `${event.clientY}px`;
        spark.style.setProperty("--dx", `${Math.round((Math.random() - 0.5) * 44)}px`);
        spark.style.setProperty("--dy", `${Math.round(-30 - Math.random() * 30)}px`);
        document.body.appendChild(spark);
        spark.addEventListener("animationend", () => spark.remove(), { once: true });
      },
      { passive: true }
    );
  }

  initSparkles();

  /* ---------- 6. 滚动入场 ---------- */
  function initReveal() {
    const items = $$(".reveal");
    const showAll = () => items.forEach((item) => item.classList.add("is-visible"));

    if (reduceMotion.matches || !("IntersectionObserver" in window)) {
      showAll();
      return;
    }
    try {
      const observer = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (!entry.isIntersecting) return;
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          });
        },
        { rootMargin: "0px 0px -8% 0px", threshold: 0.08 }
      );
      items.forEach((item) => observer.observe(item));
      document.documentElement.classList.add("reveal-ready");
    } catch (error) {
      showAll(); // 观察器创建失败时不要让内容一直隐藏
    }
  }

  initReveal();

  /* ---------- 7. 任职经历轮播 ---------- */
  function initCarousel() {
    const root = $("[data-carousel]");
    if (!root) return;
    const viewport = $("[data-carousel-viewport]", root);
    const cards = $$(".role-card", root);
    const prevButton = $("[data-carousel-prev]", root);
    const nextButton = $("[data-carousel-next]", root);
    const dotsRoot = $("[data-carousel-dots]", root);
    const reduced = reduceMotion.matches;
    let pageCount = 0;
    let activePage = 0;
    let syncFrame = 0;

    const perView = () => (window.innerWidth <= 720 ? 1 : window.innerWidth <= 1024 ? 2 : 3);

    const stepWidth = () => {
      const gap = Number.parseFloat(getComputedStyle($("[data-carousel-track]", root)).columnGap) || 0;
      return (cards[0]?.getBoundingClientRect().width || 0) + gap;
    };

    const renderDots = () => {
      const nextPageCount = Math.max(1, cards.length - perView() + 1);
      if (nextPageCount === pageCount && dotsRoot.childElementCount === nextPageCount) return;
      pageCount = nextPageCount;
      dotsRoot.innerHTML = Array.from(
        { length: pageCount },
        (_, index) => `<button type="button" aria-label="查看第 ${index + 1} 组任职经历"></button>`
      ).join("");
      $$("button", dotsRoot).forEach((dot, index) => {
        dot.addEventListener("click", () => scrollToPage(index));
      });
    };

    const syncControls = () => {
      renderDots();
      const width = stepWidth();
      activePage = width ? Math.min(pageCount - 1, Math.max(0, Math.round(viewport.scrollLeft / width))) : 0;
      prevButton.disabled = activePage <= 0;
      nextButton.disabled = activePage >= pageCount - 1;
      $$("button", dotsRoot).forEach((dot, index) => {
        dot.classList.toggle("is-active", index === activePage);
        dot.setAttribute("aria-current", index === activePage ? "true" : "false");
      });
    };

    const scrollToPage = (page) => {
      const target = Math.min(pageCount - 1, Math.max(0, page));
      viewport.scrollTo({ left: target * stepWidth(), behavior: reduced ? "auto" : "smooth" });
    };

    const scheduleSync = () => {
      if (syncFrame) return;
      syncFrame = window.requestAnimationFrame(() => {
        syncFrame = 0;
        syncControls();
      });
    };

    prevButton.addEventListener("click", () => scrollToPage(activePage - 1));
    nextButton.addEventListener("click", () => scrollToPage(activePage + 1));
    viewport.addEventListener("scroll", scheduleSync, { passive: true });
    window.addEventListener("resize", scheduleSync);
    syncControls();
  }

  initCarousel();

  /* ---------- 8. 荣誉筛选 ---------- */
  function initHonors() {
    const list = $("#awardList");
    if (!list) return;
    const items = $$(".award-item", list);
    const chips = $$(".filter-chip");

    // 统计数字始终与下方列表保持一致
    $$("[data-count]").forEach((node) => {
      const levels = node.dataset.count.split(",");
      node.textContent = String(items.filter((item) => levels.includes(item.dataset.level)).length);
    });

    chips.forEach((chip) => {
      chip.addEventListener("click", () => {
        chips.forEach((other) => {
          const isActive = other === chip;
          other.classList.toggle("is-active", isActive);
          other.setAttribute("aria-selected", isActive ? "true" : "false");
        });
        const levels = chip.dataset.filter.split(",");
        let shown = 0;
        items.forEach((item) => {
          const match = chip.dataset.filter === "all" || levels.includes(item.dataset.level);
          item.hidden = !match;
          if (match) shown += 1;
        });
        list.classList.toggle("is-empty", shown === 0);
        if (!reduceMotion.matches && typeof list.animate === "function") {
          list.animate(
            [
              { opacity: 0.35, transform: "translateY(8px)" },
              { opacity: 1, transform: "none" },
            ],
            { duration: 280, easing: "ease-out" }
          );
        }
      });
    });
  }

  initHonors();

  /* ---------- 9. 图片大图查看 ---------- */
  const lightbox = $("#lightbox");
  const lightboxImage = $("#lightboxImage");
  const lightboxCaption = $("#lightboxCaption");
  const lightboxPrev = $("#lightboxPrev");
  const lightboxNext = $("#lightboxNext");
  let lightboxGroup = [];
  let lightboxIndex = 0;

  function renderLightbox() {
    const item = lightboxGroup[lightboxIndex];
    if (!item) return;
    const caption = item.dataset.caption || $("img", item)?.alt || "";
    lightboxImage.src = item.dataset.full;
    lightboxImage.alt = caption;
    lightboxCaption.textContent = caption;
    lightboxPrev.disabled = lightboxIndex <= 0;
    lightboxNext.disabled = lightboxIndex >= lightboxGroup.length - 1;
  }

  $$("[data-lightbox]").forEach((trigger) => {
    trigger.addEventListener("click", () => {
      lightboxGroup = $$(`[data-lightbox="${trigger.dataset.lightbox}"]`);
      lightboxIndex = lightboxGroup.indexOf(trigger);
      renderLightbox();
      openModal(lightbox);
    });
  });
  $("#lightboxClose").addEventListener("click", () => closeModal(lightbox));
  lightboxPrev.addEventListener("click", () => {
    if (lightboxIndex > 0) lightboxIndex -= 1;
    renderLightbox();
  });
  lightboxNext.addEventListener("click", () => {
    if (lightboxIndex < lightboxGroup.length - 1) lightboxIndex += 1;
    renderLightbox();
  });
  window.addEventListener("keydown", (event) => {
    if (!openModals.has(lightbox) || lightboxGroup.length < 2) return;
    if (event.key === "ArrowLeft") lightboxPrev.click();
    if (event.key === "ArrowRight") lightboxNext.click();
  });

  /* ---------- 10. 岗位匹配器 ---------- */
  const PROFILE = {
    dimensions: [
      {
        title: "无人机与飞控技术",
        weight: 22,
        aliases: ["无人机", "飞控", "飞行器", "航线", "航路", "航测", "航拍", "图传", "起降", "试飞", "姿态", "px4", "apm", "mavlink", "低空", "遥控", "续航", "云台", "外场"],
        evidence: "自学飞控与视觉算法，牵头搭建无人机视觉识别与航路规划平台，带队攻克图传不稳、航线偏移等难题，获中国大学生飞行器设计创新大赛南部赛区三等奖。",
      },
      {
        title: "计算机视觉与算法",
        weight: 16,
        aliases: ["视觉", "识别", "目标检测", "yolo", "opencv", "图像", "模型训练", "深度学习", "算法", "数据集", "标注", "卷积", "神经网络", "python", "c++"],
        evidence: "按光照与背景分类整理样本、一版版训练模型提升识别准确率；主持「创新制作」项目获第九届全国大学生创新体验竞赛三等奖。",
      },
      {
        title: "AI 应用与智能体",
        weight: 16,
        aliases: ["ai", "大模型", "agent", "智能体", "llm", "prompt", "提示词", "多智能体", "rag", "deepseek", "vue", "fastapi", "全栈", "应用开发", "开源"],
        evidence: "牵头 AI 情绪陪伴平台「咕哝」（学生端 + 教师端 + 桌面陪伴机器人）的产品化，多智能体工作流已上线并完成 ICP 备案，项目开源。",
      },
      {
        title: "数据分析与可视化",
        weight: 14,
        aliases: ["数据", "可视化", "大屏", "看板", "图表", "分析", "报表", "统计", "卫星", "遥感", "ndvi", "excel", "spss", "sql", "指标"],
        evidence: "牵头项目获全国大学生数据要素素质大赛全国一等奖；搭建珠海斗门智慧农田监测大屏，整合卫星墒情、蒸散决策与 NDVI 苗情。",
      },
      {
        title: "项目管理与团队协作",
        weight: 18,
        aliases: ["项目管理", "统筹", "协作", "沟通", "团队", "带队", "负责人", "跨部门", "跨专业", "组织", "协调", "排期", "复盘", "落地", "推进", "文档", "汇报"],
        evidence: "任学院团委学生副书记、班团支书兼班长、协会秘书长、工作室负责人，组织招新培训与赛事动员，带队跨专业团队完成研发。",
      },
      {
        title: "市场营销与商业策划",
        weight: 14,
        aliases: ["市场", "营销", "商业", "策划", "品牌", "创业", "商业模式", "竞品", "用户调研", "运营", "增长", "谈判", "路演", "商业计划", "需求分析", "文案"],
        evidence: "市场营销专业；获全国大学生商务谈判大赛全国二等奖、全国企业竞争模拟大赛三等奖、全国高校商业精英挑战赛创业计划赛道全国总决赛二等奖。",
      },
    ],
  };

  const DEMO_JD = `无人机视觉算法实习生
岗位职责：
1. 负责无人机视觉识别算法的研发与优化，包括目标检测、图像预处理、数据集采集与标注、模型训练与评估；
2. 参与飞控调试与航线/航路规划，分析飞行日志，定位姿态异常、图传不稳、航线偏移等问题并推动解决；
3. 配合硬件同事完成机载部署与外场试飞，输出测试报告与项目复盘文档；
4. 跟踪计算机视觉、深度学习与大模型应用的技术进展，参与 AI 应用原型（如智能体 Agent）的方案评审。
任职要求：
1. 计算机、自动化、电子信息等相关专业，熟悉 Python / C++，了解 YOLO、OpenCV 等视觉框架；
2. 了解 PX4 / APM 等开源飞控，有无人机项目或竞赛经历者优先；
3. 具备良好的数据分析能力、文档撰写与沟通协作能力，能承担跨团队项目的推进与管理工作。`;

  const jdForm = $("#jdForm");
  const jdFile = $("#jdFile");
  const jdText = $("#jdText");
  const uploadBox = $(".upload-box");
  const loadDemo = $("#loadDemo");
  const quickJdText = $("#quickJdText");
  const quickMatchBtn = $("#quickMatchBtn");
  const quickJdFile = $("#quickJdFile");
  const matchModal = $("#matchModal");

  const normalize = (text) =>
    String(text || "")
      .toLowerCase()
      .replace(/\s+/g, "")
      .replace(/[，。！？、；：“”‘’（）【】《》·,.!?:;()[\]<>"']/g, "");

  const countOccurrences = (haystack, needle) => {
    if (!needle) return 0;
    let count = 0;
    let position = haystack.indexOf(needle);
    while (position !== -1) {
      count += 1;
      position = haystack.indexOf(needle, position + needle.length);
    }
    return count;
  };

  function scoreDimension(dimension, text) {
    const hits = dimension.aliases.filter((alias) => text.includes(normalize(alias)));
    const mentions = hits.reduce((sum, alias) => sum + countOccurrences(text, normalize(alias)), 0);
    // 命中的不同关键词越多分越高（边际递减）；同一个词反复出现最多再加 8 分
    const base = 100 * (1 - Math.exp(-hits.length / 4.2));
    const repeatBonus = hits.length ? Math.min(8, 2 * (mentions - hits.length)) : 0;
    return {
      ...dimension,
      hits,
      score: Math.min(100, Math.round(base + repeatBonus)),
    };
  }

  // 总分 = 85% 的“相关维度加权”（只看 JD 实际提到的能力，避免无关维度拖低分数）
  //      + 15% 的“全维度加权”（JD 覆盖面越广越占优）
  function weightedScore(dimensions) {
    const totalWeight = dimensions.reduce((sum, item) => sum + item.weight, 0);
    const plain = dimensions.reduce((sum, item) => sum + item.score * item.weight, 0) / totalWeight;
    const relevance = dimensions.reduce((sum, item) => sum + item.weight * item.hits.length, 0);
    const focused = relevance
      ? dimensions.reduce((sum, item) => sum + item.score * item.weight * item.hits.length, 0) / relevance
      : 0;
    return Math.round(focused * 0.85 + plain * 0.15);
  }

  function buildSummary(score, dimensions, totalHits, breadth) {
    if (totalHits < 3) {
      return ["匹配较弱，需重新定位", "这份 JD 与我的经历重合较少，可能偏离了无人机、AI 应用与数据分析这条主线。建议先确认岗位方向是否合适。"];
    }
    const strong = dimensions.filter((item) => item.score >= 75).map((item) => item.title).slice(0, 3);
    const weak = dimensions.filter((item) => item.score > 0 && item.score < 45).map((item) => item.title).slice(0, 2);
    const untouched = dimensions.filter((item) => item.hits.length === 0).map((item) => item.title).slice(0, 2);
    if (breadth < 2) {
      const best = [...dimensions].sort((a, b) => b.score - a.score)[0];
      if (best.score >= 60) {
        return ["方向单一，匹配有限", `这份 JD 集中考察${best.title}，这方面我有较强经历，但与我的无人机、AI 应用主线重合不多，建议结合岗位内容与成长空间再判断。`];
      }
      return ["匹配较弱，需重新定位", "这份 JD 与我的经历重合较少，可能偏离了无人机、AI 应用与数据分析这条主线。建议先确认岗位方向是否合适。"];
    }
    if (score >= 82) {
      return ["高度匹配，建议优先投递", `JD 的核心要求与我的${strong.join("、")}经历高度重合，面试时可以直接用竞赛成果和上线产品作为证据。`];
    }
    if (score >= 65) {
      const tip = weak.length ? `；${weak.join("、")}可以用自学成果或课程项目来补强` : "";
      return ["较匹配，需要强化证据", `与 JD 最相关的${strong.slice(0, 2).join("、")}经历已经有较强积累${tip}。`];
    }
    if (score >= 45) {
      const extra = untouched.length ? `，并主动补充 JD 未涉及的${untouched.join("、")}经历作为加分项` : "";
      return ["中等匹配，适合定制简历", `岗位关键词有部分重合，建议在简历和自我介绍里更直接地回应 JD 的核心任务${extra}。`];
    }
    return ["匹配较弱，需重新定位", "这份 JD 与我的经历重合有限，建议先确认岗位方向是否值得投入，或补充对应的能力证据。"];
  }

  function buildInsights(score, dimensions) {
    const top = [...dimensions].sort((a, b) => b.score - a.score).filter((item) => item.score > 0).slice(0, 3);
    const gaps = dimensions.filter((item) => item.score > 0 && item.score < 55).sort((a, b) => a.score - b.score).slice(0, 2);
    const untouched = dimensions.filter((item) => item.hits.length === 0).map((item) => item.title);
    const lines = [
      score >= 75
        ? "这份 JD 很适合投：面试时按「目标—行动—结果—复盘」讲透一个完整项目。"
        : "这份 JD 可以投，但建议先把最相关的经历前置，用竞赛成果和上线产品回应 JD 的核心要求。",
    ];
    if (top.length) {
      lines.push(`优先强调：${top.map((item) => `${item.title}（${item.evidence}）`).join("；")}。`);
    }
    if (gaps.length) {
      lines.push(`可以补强：${gaps.map((item) => item.title).join("、")}。面试前准备一个能体现这方面能力的小例子或复盘。`);
    }
    if (untouched.length && score >= 45) {
      lines.push(`JD 没有直接涉及${untouched.join("、")}。这些是我的差异化优势，面试时可以主动带到。`);
    }
    return lines;
  }

  // 所有插入 innerHTML 的内容都来自上面的静态配置，JD 原文只参与匹配、不会被写入页面
  function dimensionCard(dimension, state) {
    const scored = state === "scored";
    const badge = scored ? `${dimension.score} 分` : "待分析";
    const keywords = !scored
      ? "<span>等待 JD</span>"
      : dimension.hits.length
        ? dimension.hits.slice(0, 8).map((hit) => `<span>${hit}</span>`).join("")
        : "<span>JD 未明显提及</span>";
    return `
      <article class="dimension-card">
        <div class="dimension-top"><h3>${dimension.title}</h3><span class="badge">${badge}</span></div>
        <div class="progress"><span data-width="${scored ? dimension.score : 0}"></span></div>
        <p>${dimension.evidence}</p>
        <div class="keyword-list">${keywords}</div>
      </article>`;
  }

  function insightMarkup(lines) {
    if (!lines) return "<h3>面试表达建议</h3><p>补充 JD 内容后再生成建议。</p>";
    return `<h3>面试表达建议</h3><ul>${lines.map((line) => `<li>${line}</li>`).join("")}</ul>`;
  }

  function animateProgress(scope) {
    const bars = $$(".progress span", scope);
    if (reduceMotion.matches) {
      bars.forEach((bar) => bar.style.setProperty("--width", `${bar.dataset.width}%`));
      return;
    }
    window.requestAnimationFrame(() => {
      window.requestAnimationFrame(() => {
        bars.forEach((bar) => bar.style.setProperty("--width", `${bar.dataset.width}%`));
      });
    });
  }

  // override 用于文件解析失败等场景：显示空状态并替换标题与说明
  function renderReport(rawText, override = {}) {
    const text = normalize(rawText);
    let score = 0;
    let title = override.title || "需要更多 JD 信息";
    let summary = override.summary || "请至少输入岗位职责、任职要求或加分项（12 个字以上），才能判断匹配度。";
    let dimensions = PROFILE.dimensions;
    let state = "empty";
    let insights = null;

    if (text.length >= 12) {
      dimensions = PROFILE.dimensions.map((dimension) => scoreDimension(dimension, text));
      const totalHits = dimensions.reduce((sum, item) => sum + item.hits.length, 0);
      const breadth = dimensions.filter((item) => item.hits.length >= 2).length;
      score = weightedScore(dimensions);
      // 关键词太少、或只命中一个维度时不给高分：单一维度的强项撑不起“高度匹配”的结论
      if (totalHits < 3) score = Math.min(score, 38);
      else if (breadth < 2) score = Math.min(score, 58);
      [title, summary] = buildSummary(score, dimensions, totalHits, breadth);
      state = "scored";
      insights = buildInsights(score, dimensions);
    }

    const cards = dimensions.map((dimension) => dimensionCard(dimension, state)).join("");
    const insightHtml = insightMarkup(insights);

    const targets = [
      { ring: $("#scoreRing"), value: $("#scoreValue"), title: $("#resultTitle"), summary: $("#resultSummary"), grid: $("#analysisGrid"), insight: $("#insightPanel") },
      { ring: $("#modalScoreRing"), value: $("#modalScoreValue"), title: $("#matchModalTitle"), summary: $("#modalResultSummary"), grid: $("#modalAnalysisGrid"), insight: $("#modalInsightPanel") },
    ];
    targets.forEach((target) => {
      target.ring?.style.setProperty("--score", score);
      if (target.value) target.value.textContent = String(score);
      if (target.title) target.title.textContent = title;
      if (target.summary) target.summary.textContent = summary;
      if (target.grid) {
        target.grid.innerHTML = cards;
        animateProgress(target.grid);
      }
      if (target.insight) target.insight.innerHTML = insightHtml;
    });
  }

  $("#matchModalClose").addEventListener("click", () => closeModal(matchModal));

  jdForm.addEventListener("submit", (event) => {
    event.preventDefault();
    renderReport(jdText.value);
  });

  loadDemo.addEventListener("click", () => {
    jdText.value = DEMO_JD;
    renderReport(DEMO_JD);
  });

  async function handleJdFile(file, busyButton, openResultModal) {
    const result = await readJdFile(file, busyButton);
    jdText.value = result.text;
    renderReport(result.text, result.error ? { title: "文件解析失败", summary: result.error } : {});
    if (openResultModal) openModal(matchModal);
  }

  jdFile.addEventListener("change", (event) => {
    const [file] = event.target.files;
    if (!file) return;
    handleJdFile(file, loadDemo, false);
    event.target.value = "";
  });

  ["dragenter", "dragover"].forEach((type) =>
    uploadBox.addEventListener(type, (event) => {
      event.preventDefault();
      uploadBox.classList.add("is-dragging");
    })
  );
  ["dragleave", "drop"].forEach((type) =>
    uploadBox.addEventListener(type, (event) => {
      event.preventDefault();
      uploadBox.classList.remove("is-dragging");
    })
  );
  uploadBox.addEventListener("drop", (event) => {
    const [file] = event.dataTransfer?.files || [];
    if (file) handleJdFile(file, loadDemo, false);
  });

  function runHomepageMatch() {
    renderReport(quickJdText.value);
    openModal(matchModal);
  }

  quickMatchBtn.addEventListener("click", runHomepageMatch);
  quickJdText.addEventListener("keydown", (event) => {
    if (event.key === "Enter") {
      event.preventDefault();
      runHomepageMatch();
    }
  });
  quickJdFile.addEventListener("change", (event) => {
    const [file] = event.target.files;
    if (!file) return;
    quickJdText.value = file.name;
    handleJdFile(file, quickMatchBtn, true);
    event.target.value = "";
  });

  // 返回 { text, error }：解析失败时 error 带有给访客看的提示
  async function readJdFile(file, busyButton) {
    const isPdf = /\.pdf$/i.test(file.name) || file.type === "application/pdf";
    const isText = /\.txt$/i.test(file.name) || file.type.startsWith("text/");
    if (!isPdf && !isText) {
      return { text: "", error: "暂不支持该文件格式。请上传 .txt 或 .pdf 文件，或直接粘贴 JD 文本。" };
    }

    const originalLabel = busyButton.textContent;
    busyButton.disabled = true;
    busyButton.textContent = "解析中…";
    try {
      const text = isText ? await file.text() : await readPdf(file);
      return { text, error: "" };
    } catch (error) {
      console.error(error);
      return { text: "", error: "这个文件没能解析出文字。可以把 JD 内容复制后直接粘贴，或换一个 PDF 试试。" };
    } finally {
      busyButton.disabled = false;
      busyButton.textContent = originalLabel;
    }
  }

  // PDF 解析组件按需从 CDN 加载，只有上传 PDF 时才会请求
  async function readPdf(file) {
    const sources = [
      "https://cdn.jsdelivr.net/npm/pdfjs-dist@4.10.38/build/pdf.min.mjs",
      "https://unpkg.com/pdfjs-dist@4.10.38/build/pdf.min.mjs",
    ];
    let pdfjs = null;
    for (const source of sources) {
      try {
        pdfjs = await import(source);
        pdfjs.GlobalWorkerOptions.workerSrc = source.replace("pdf.min.mjs", "pdf.worker.min.mjs");
        break;
      } catch (error) {
        console.warn("PDF 解析组件加载失败，尝试备用源", error);
      }
    }
    if (!pdfjs) throw new Error("PDF 解析组件不可用");

    const pdf = await pdfjs.getDocument({ data: await file.arrayBuffer() }).promise;
    const pages = [];
    for (let pageNumber = 1; pageNumber <= Math.min(pdf.numPages, 20); pageNumber += 1) {
      const page = await pdf.getPage(pageNumber);
      const content = await page.getTextContent();
      pages.push(content.items.map((item) => item.str).join(" "));
    }
    return pages.join("\n\n");
  }

  /* ---------- 11. 合成电台 ---------- */
  const musicPlayer = $("#musicPlayer");
  const musicIcon = $("#musicIcon");
  const musicStatus = $("#musicStatus");
  const musicTitle = $("#musicTitle");
  const musicArtist = $("#musicArtist");

  // 两个内置“歌单”：和弦进行（相对 C 的半音数）+ 八分音符琶音形态，由浏览器实时合成
  const SYNTH_TRACKS = [
    {
      title: "云端漫游",
      artist: "展鸣的合成电台 · 日间频道",
      bpm: 84,
      bars: 24,
      base: 72,
      chords: [[0, 4, 7], [7, 11, 14], [9, 12, 16], [5, 9, 12]],
      patterns: [[0, 2, 1, 3, 2, 1, 0, null], [3, 2, 1, 0, 1, 2, 3, null]],
    },
    {
      title: "夜间巡航",
      artist: "展鸣的合成电台 · 夜间频道",
      bpm: 68,
      bars: 16,
      base: 64,
      chords: [[9, 12, 16], [5, 9, 12], [0, 4, 7], [7, 11, 14]],
      patterns: [[0, null, 2, null, 1, null, 3, null], [0, 1, 2, 3, null, 2, null, 1]],
    },
  ];

  const midiToFreq = (midi) => 440 * Math.pow(2, (midi - 69) / 12);

  function createSynthEngine(onTrackEnd) {
    let ctx = null;
    let out = null;
    let delay = null;
    let timer = 0;
    let nextTime = 0;
    let step = 0;
    let track = null;
    let resumeTrack = null;

    function buildChain(delayTime) {
      if (out) {
        out.gain.setTargetAtTime(0, ctx.currentTime, 0.12); // 旧声音淡出
        delay.disconnect();
      }
      out = ctx.createGain();
      out.gain.value = 0.9;
      const limiter = ctx.createDynamicsCompressor();
      limiter.threshold.value = -20;
      limiter.ratio.value = 6;
      out.connect(limiter);
      limiter.connect(ctx.destination);

      delay = ctx.createDelay(1.5);
      delay.delayTime.value = delayTime;
      const feedback = ctx.createGain();
      feedback.gain.value = 0.38;
      const damp = ctx.createBiquadFilter();
      damp.type = "lowpass";
      damp.frequency.value = 2600;
      delay.connect(damp);
      damp.connect(feedback);
      feedback.connect(delay);
      damp.connect(out);
    }

    // 八音盒音色：基频 + 快速衰减的倍频
    function pluck(freq, time, duration) {
      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.0001, time);
      gain.gain.exponentialRampToValueAtTime(0.2, time + 0.008);
      gain.gain.exponentialRampToValueAtTime(0.0001, time + duration);
      gain.connect(out);
      gain.connect(delay);

      const fundamental = ctx.createOscillator();
      fundamental.type = "sine";
      fundamental.frequency.value = freq;
      fundamental.connect(gain);

      const overtoneGain = ctx.createGain();
      overtoneGain.gain.setValueAtTime(0.05, time);
      overtoneGain.gain.exponentialRampToValueAtTime(0.0001, time + duration * 0.35);
      overtoneGain.connect(out);
      const overtone = ctx.createOscillator();
      overtone.type = "sine";
      overtone.frequency.value = freq * 2;
      overtone.connect(overtoneGain);

      fundamental.start(time);
      overtone.start(time);
      fundamental.stop(time + duration + 0.05);
      overtone.stop(time + duration + 0.05);
    }

    function bass(freq, time, duration) {
      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.0001, time);
      gain.gain.exponentialRampToValueAtTime(0.16, time + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.0001, time + duration);
      gain.connect(out);
      const osc = ctx.createOscillator();
      osc.type = "triangle";
      osc.frequency.value = freq;
      osc.connect(gain);
      osc.start(time);
      osc.stop(time + duration + 0.05);
    }

    function pad(freqs, time, duration) {
      const filter = ctx.createBiquadFilter();
      filter.type = "lowpass";
      filter.frequency.value = 900;
      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.0001, time);
      gain.gain.linearRampToValueAtTime(0.05, time + duration * 0.35);
      gain.gain.linearRampToValueAtTime(0.0001, time + duration);
      filter.connect(gain);
      gain.connect(out);
      freqs.forEach((freq) => {
        [-5, 5].forEach((cents) => {
          const osc = ctx.createOscillator();
          osc.type = "triangle";
          osc.frequency.value = freq;
          osc.detune.value = cents;
          osc.connect(filter);
          osc.start(time);
          osc.stop(time + duration + 0.05);
        });
      });
    }

    function scheduleStep(time) {
      const stepDuration = 60 / track.bpm / 2;
      const bar = Math.floor(step / 8);
      const inBar = step % 8;
      const chord = track.chords[bar % track.chords.length];

      if (inBar === 0) pad(chord.map((note) => midiToFreq(track.base - 12 + note)), time, stepDuration * 8);
      if (inBar === 0 || inBar === 4) bass(midiToFreq(track.base - 36 + chord[0]), time, stepDuration * 3.6);

      const pattern = track.patterns[bar % track.patterns.length];
      const tone = pattern[inBar];
      if (tone !== null) {
        const notes = [...chord, chord[0] + 12, chord[1] + 12];
        pluck(midiToFreq(track.base + notes[tone]), time, stepDuration * 2.8);
      }

      step += 1;
      return stepDuration;
    }

    function tick() {
      while (nextTime < ctx.currentTime + 0.14) {
        if (step >= track.bars * 8) {
          pause();
          onTrackEnd();
          return;
        }
        nextTime += scheduleStep(nextTime);
      }
    }

    function start(nextTrack) {
      track = nextTrack;
      resumeTrack = nextTrack;
      step = 0;
      if (!ctx) ctx = new (window.AudioContext || window.webkitAudioContext)();
      if (ctx.state === "suspended") ctx.resume();
      buildChain((60 / track.bpm / 2) * 1.5);
      nextTime = ctx.currentTime + 0.06;
      tick();
      timer = window.setInterval(tick, 30);
    }

    function resume() {
      if (!track) return start(resumeTrack || SYNTH_TRACKS[0]);
      if (ctx.state === "suspended") ctx.resume();
      nextTime = Math.max(nextTime, ctx.currentTime + 0.06);
      timer = window.setInterval(tick, 30);
      tick();
    }

    function pause() {
      window.clearInterval(timer);
      timer = 0;
    }

    return {
      play() {
        if (timer) pause();
        else resume();
      },
      next() {
        pause();
        start(SYNTH_TRACKS[(SYNTH_TRACKS.indexOf(track) + 1) % SYNTH_TRACKS.length] || SYNTH_TRACKS[0]);
      },
      // 切到后台标签页时停掉：后台定时器会被浏览器限流，继续排音符会断断续续
      stop() {
        pause();
        if (out) out.gain.setTargetAtTime(0, ctx.currentTime, 0.08);
        track = null;
        step = 0;
      },
      get isPlaying() {
        return Boolean(timer);
      },
      get currentTrack() {
        return track;
      },
    };
  }

  function createPlaylistEngine(playlist, onTrackEnd) {
    const audio = new Audio();
    let index = -1;
    const pick = () => {
      let next = Math.floor(Math.random() * playlist.length);
      if (playlist.length > 1) while (next === index) next = Math.floor(Math.random() * playlist.length);
      return next;
    };
    const load = () => {
      index = pick();
      audio.src = playlist[index].url;
      audio.play().catch(() => {
        musicStatus.textContent = "播放失败";
        musicArtist.textContent = "音频暂时无法播放，点击重试";
      });
    };
    audio.addEventListener("play", () => updateMusicUi(true));
    audio.addEventListener("pause", () => updateMusicUi(false));
    audio.addEventListener("ended", onTrackEnd);
    audio.addEventListener("error", () => {
      if (audio.src) {
        musicStatus.textContent = "播放失败";
        musicArtist.textContent = "音频暂时无法播放";
      }
    });
    return {
      play() {
        if (audio.paused) {
          if (!audio.src) load();
          else audio.play().catch(() => {});
        } else audio.pause();
      },
      next: load,
      stop() {
        audio.pause();
      },
      get isPlaying() {
        return !audio.paused;
      },
      get currentTrack() {
        return playlist[index] || null;
      },
    };
  }

  function updateMusicUi() {
    const track = musicEngine?.currentTrack;
    const playing = Boolean(musicEngine?.isPlaying);
    musicPlayer.classList.toggle("is-playing", playing);
    musicIcon.textContent = playing ? "♫" : "▶";
    musicStatus.textContent = playing ? "NOW PLAYING" : track ? "PAUSED" : "和展鸣一起听歌";
    if (!track) return;
    musicTitle.textContent = track.title;
    musicArtist.textContent = playing ? `${track.artist} · 双击换一首` : track.artist;
  }

  const customPlaylist = SITE_CONFIG.playlist.filter((item) => item && item.url);
  const goToNextTrack = () => {
    musicEngine?.next();
    updateMusicUi();
  };
  let musicEngine = null;
  musicEngine = customPlaylist.length
    ? createPlaylistEngine(customPlaylist, goToNextTrack)
    : createSynthEngine(goToNextTrack);

  if (customPlaylist.length) {
    musicTitle.textContent = "展鸣的随机歌单";
  }

  musicPlayer.addEventListener("click", () => {
    musicEngine.play();
    updateMusicUi();
  });
  musicPlayer.addEventListener("dblclick", (event) => {
    event.preventDefault();
    goToNextTrack();
  });
  document.addEventListener("visibilitychange", () => {
    if (document.hidden && musicEngine.isPlaying) {
      musicEngine.stop();
      updateMusicUi();
    }
  });

  /* ---------- 12. 返回顶部 ---------- */
  let toastTimer = 0;
  backTopButton.addEventListener("click", () => {
    window.scrollTo({ top: 0, left: 0, behavior: reduceMotion.matches ? "auto" : "smooth" });
    if (window.location.hash) history.replaceState(null, "", window.location.pathname + window.location.search);
    homeToast.classList.add("is-visible");
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => homeToast.classList.remove("is-visible"), 1800);
  });
})();
