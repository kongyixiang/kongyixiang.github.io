/* 一想集 · 交互脚本：主题切换、移动导航、滚动显现、阅读进度 */
(function () {
  "use strict";

  var doc = document;
  var root = doc.documentElement;
  var THEME_KEY = "notes-theme";

  /* ---------- 主题 ---------- */

  function applyTheme(theme) {
    if (theme === "dark") {
      root.setAttribute("data-theme", "dark");
    } else {
      root.removeAttribute("data-theme");
    }
    var meta = doc.querySelector('meta[name="theme-color"]');
    if (meta) {
      meta.setAttribute("content", theme === "dark" ? "#141210" : "#f6f2ea");
    }
  }

  var stored = null;
  try {
    stored = localStorage.getItem(THEME_KEY);
  } catch (err) {
    stored = null;
  }

  if (stored === "dark" || stored === "light") {
    applyTheme(stored);
  } else if (window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches) {
    applyTheme("dark");
  }

  doc.addEventListener("click", function (event) {
    var toggle = event.target.closest("[data-theme-toggle]");
    if (!toggle) return;
    var next = root.hasAttribute("data-theme") ? "light" : "dark";
    applyTheme(next);
    try {
      localStorage.setItem(THEME_KEY, next);
    } catch (err) {
      /* 忽略存储失败 */
    }
  });

  /* ---------- 移动端导航 ---------- */

  var navToggle = doc.querySelector("[data-nav-toggle]");
  var nav = doc.querySelector("[data-nav]");

  if (navToggle && nav) {
    navToggle.addEventListener("click", function () {
      var open = nav.classList.toggle("is-open");
      navToggle.setAttribute("aria-expanded", open ? "true" : "false");
    });

    nav.addEventListener("click", function (event) {
      if (event.target.closest("a")) {
        nav.classList.remove("is-open");
        navToggle.setAttribute("aria-expanded", "false");
      }
    });

    doc.addEventListener("keydown", function (event) {
      if (event.key === "Escape" && nav.classList.contains("is-open")) {
        nav.classList.remove("is-open");
        navToggle.setAttribute("aria-expanded", "false");
        navToggle.focus();
      }
    });
  }

  /* ---------- 顶栏滚动状态 ---------- */

  var header = doc.querySelector(".site-header");
  var toTop = doc.querySelector("[data-to-top]");

  if (header) {
    var onScrollHeader = function () {
      header.classList.toggle("is-scrolled", window.scrollY > 8);
    };
    onScrollHeader();
    window.addEventListener("scroll", onScrollHeader, { passive: true });
  }

  if (toTop) {
    toTop.addEventListener("click", function () {
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
  }

  /* ---------- 滚动显现 ---------- */

  var revealItems = Array.prototype.slice.call(doc.querySelectorAll(".reveal"));

  if (revealItems.length) {
    if ("IntersectionObserver" in window) {
      var io = new IntersectionObserver(
        function (entries) {
          entries.forEach(function (entry) {
            if (entry.isIntersecting) {
              entry.target.classList.add("is-in");
              io.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.12, rootMargin: "0px 0px -40px 0px" }
      );
      revealItems.forEach(function (el) {
        io.observe(el);
      });
    } else {
      revealItems.forEach(function (el) {
        el.classList.add("is-in");
      });
    }
  }

  /* ---------- 阅读进度与回到顶部 ---------- */

  var progress = doc.querySelector("[data-progress]");
  var article = doc.querySelector(".article-body");

  if (progress && article) {
    var updateProgress = function () {
      var rect = article.getBoundingClientRect();
      var total = rect.height - window.innerHeight;
      var passed = -rect.top;
      var ratio = total > 0 ? Math.min(1, Math.max(0, passed / total)) : 0;
      progress.style.width = (ratio * 100).toFixed(2) + "%";
    };
    updateProgress();
    window.addEventListener("scroll", updateProgress, { passive: true });
    window.addEventListener("resize", updateProgress);
  }

  if (toTop) {
    var onScrollTop = function () {
      toTop.classList.toggle("is-visible", window.scrollY > 520);
    };
    onScrollTop();
    window.addEventListener("scroll", onScrollTop, { passive: true });
  }

  /* ---------- 文章目录 ---------- */

  var toc = doc.querySelector("[data-toc]");
  var body = doc.querySelector(".article-body");

  if (toc && body) {
    var headings = Array.prototype.slice.call(body.querySelectorAll("h2, h3"));
    if (headings.length) {
      var list = doc.createElement("ol");
      headings.forEach(function (heading, index) {
        if (!heading.id) {
          heading.id = "section-" + (index + 1);
        }
        var item = doc.createElement("li");
        if (heading.tagName === "H3") {
          item.className = "is-sub";
        }
        var link = doc.createElement("a");
        link.href = "#" + heading.id;
        link.textContent = heading.textContent.replace(/^#\s*/, "");
        item.appendChild(link);
        list.appendChild(item);
      });
      toc.appendChild(list);

      var tocLinks = Array.prototype.slice.call(list.querySelectorAll("a"));
      var byId = {};
      tocLinks.forEach(function (link) {
        byId[link.getAttribute("href").slice(1)] = link;
      });

      if ("IntersectionObserver" in window) {
        var tocObserver = new IntersectionObserver(
          function (entries) {
            entries.forEach(function (entry) {
              if (!entry.isIntersecting) return;
              tocLinks.forEach(function (link) {
                link.classList.remove("is-active");
              });
              var active = byId[entry.target.id];
              if (active) active.classList.add("is-active");
            });
          },
          { rootMargin: "-15% 0px -70% 0px" }
        );
        headings.forEach(function (heading) {
          tocObserver.observe(heading);
        });
      }
    }
  }

  /* ---------- 页脚年份 ---------- */

  Array.prototype.forEach.call(doc.querySelectorAll("[data-year]"), function (el) {
    el.textContent = new Date().getFullYear();
  });
})();
