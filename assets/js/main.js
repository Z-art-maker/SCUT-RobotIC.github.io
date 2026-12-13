/* RobotIC site — small, dependency-free interactions */
(function () {
  "use strict";

  document.documentElement.classList.add("js");

  /* ---------- mobile navigation ---------- */
  var nav = document.querySelector(".nav");
  var toggle = document.querySelector(".nav__toggle");

  if (nav && toggle) {
    toggle.addEventListener("click", function () {
      var open = nav.classList.toggle("is-open");
      toggle.setAttribute("aria-expanded", open ? "true" : "false");
    });

    nav.addEventListener("click", function (e) {
      if (e.target.closest(".nav__links a")) {
        nav.classList.remove("is-open");
        toggle.setAttribute("aria-expanded", "false");
      }
    });
  }

  /* ---------- header state on scroll ---------- */
  var header = document.querySelector(".site-header");
  if (header) {
    var onScroll = function () {
      header.classList.toggle("is-stuck", window.scrollY > 12);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
  }

  /* ---------- reveal on enter ---------- */
  var revealables = document.querySelectorAll("[data-reveal]");
  if (revealables.length) {
    if ("IntersectionObserver" in window) {
      var io = new IntersectionObserver(
        function (entries) {
          entries.forEach(function (entry) {
            if (entry.isIntersecting) {
              var el = entry.target;
              var delay = parseInt(el.getAttribute("data-reveal-delay") || "0", 10);
              window.setTimeout(function () {
                el.classList.add("is-in");
              }, delay);
              io.unobserve(el);
            }
          });
        },
        { rootMargin: "0px 0px -8% 0px", threshold: 0.06 }
      );
      revealables.forEach(function (el) {
        io.observe(el);
      });
    } else {
      revealables.forEach(function (el) {
        el.classList.add("is-in");
      });
    }
  }

  /* ---------- tabs ---------- */
  document.querySelectorAll("[data-tabs]").forEach(function (group) {
    var tabs = Array.prototype.slice.call(group.querySelectorAll(".tab"));
    var panels = Array.prototype.slice.call(document.querySelectorAll("[data-panel]"));

    var select = function (id) {
      tabs.forEach(function (tab) {
        tab.setAttribute("aria-selected", tab.dataset.tab === id ? "true" : "false");
      });
      panels.forEach(function (panel) {
        var match = panel.dataset.panel === id;
        panel.hidden = !match;
        if (match) {
          panel.classList.remove("is-in");
          void panel.offsetWidth;
          panel.classList.add("is-in");
        }
      });
    };

    tabs.forEach(function (tab) {
      tab.addEventListener("click", function () {
        select(tab.dataset.tab);
      });
    });

    if (tabs.length) {
      select(tabs[0].dataset.tab);
    }
  });

  /* ---------- lightbox ---------- */
  var lightbox = document.querySelector(".lightbox");
  if (lightbox) {
    var lbImg = lightbox.querySelector("img");
    var closeBtn = lightbox.querySelector(".lightbox__close");

    var close = function () {
      lightbox.classList.remove("is-open");
      document.body.style.overflow = "";
    };

    document.querySelectorAll("[data-lightbox]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        lbImg.src = btn.dataset.lightbox;
        lbImg.alt = btn.dataset.caption || "";
        lightbox.classList.add("is-open");
        document.body.style.overflow = "hidden";
      });
    });

    closeBtn.addEventListener("click", close);
    lightbox.addEventListener("click", function (e) {
      if (e.target === lightbox) close();
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && lightbox.classList.contains("is-open")) close();
    });
  }

  /* ---------- footer year ---------- */
  document.querySelectorAll("[data-year]").forEach(function (el) {
    el.textContent = String(new Date().getFullYear());
  });
})();

/* ============================================
   机械臂 3D 拖拽交互
   ============================================ */
(function initVibeStage() {
  const stage = document.getElementById('vibe-stage');
  const img = document.getElementById('vibe-img');
  if (!stage || !img) return;

  let isDragging = false;
  let startX = 0;
  let currentRotate = 0;

  stage.addEventListener('mousedown', (e) => {
    isDragging = true;
    startX = e.clientX;
    img.style.transition = 'none'; // 拖拽时取消过渡，实现跟手
  });

  window.addEventListener('mousemove', (e) => {
    if (!isDragging) return;
    const dx = e.clientX - startX;
    currentRotate = dx * 0.2; // 控制旋转灵敏度
    // 限制旋转角度在 -25 到 25 度之间
    currentRotate = Math.max(-25, Math.min(25, currentRotate)); 
    img.style.transform = `perspective(1000px) rotateY(${currentRotate}deg)`;
  });

  window.addEventListener('mouseup', () => {
    if (!isDragging) return;
    isDragging = false;
    // 松手后平滑回正
    img.style.transition = 'transform 0.6s cubic-bezier(0.16, 1, 0.3, 1)';
    img.style.transform = `perspective(1000px) rotateY(0deg)`;
  });

  // 移动端触屏支持
  stage.addEventListener('touchstart', (e) => {
    isDragging = true;
    startX = e.touches[0].clientX;
    img.style.transition = 'none';
  });
  window.addEventListener('touchmove', (e) => {
    if (!isDragging) return;
    const dx = e.touches[0].clientX - startX;
    currentRotate = Math.max(-25, Math.min(25, dx * 0.2));
    img.style.transform = `perspective(1000px) rotateY(${currentRotate}deg)`;
  });
  window.addEventListener('touchend', () => {
    if (!isDragging) return;
    isDragging = false;
    img.style.transition = 'transform 0.6s cubic-bezier(0.16, 1, 0.3, 1)';
    img.style.transform = `perspective(1000px) rotateY(0deg)`;
  });
})();

/* ============================================
   Hero 轻量视差
   ============================================ */
(function initHeroParallax() {
  const heroMedia = document.querySelector('.hero__media');
  if (!heroMedia) return;

  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const isMobile = window.matchMedia('(max-width: 768px)').matches;
  if (prefersReduced || isMobile) return;

  let ticking = false;

  function updateParallax() {
    const scrollY = window.scrollY;
    // 视差幅度：背景图最多上移 50px
    const offset = Math.min(scrollY * 0.15, 50);
    heroMedia.style.transform = `translateY(${offset}px)`;
    ticking = false;
  }

  window.addEventListener('scroll', () => {
    if (!ticking) {
      requestAnimationFrame(updateParallax);
      ticking = true;
    }
  }, { passive: true });
})();
/* ============================================
   鼠标跟随光晕
   ============================================ */
(function initCursorGlow() {
  const isDesktop = window.matchMedia('(min-width: 1025px)').matches;
  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!isDesktop || prefersReduced) return;

  const glow = document.createElement('div');
  glow.className = 'cursor-glow';
  document.body.appendChild(glow);

  let mouseX = window.innerWidth / 2;
  let mouseY = window.innerHeight / 2;
  let currentX = mouseX;
  let currentY = mouseY;

  document.addEventListener('mousemove', (e) => {
    mouseX = e.clientX;
    mouseY = e.clientY;
    glow.style.opacity = '1';
  });

  document.addEventListener('mouseleave', () => {
    glow.style.opacity = '0';
  });

  function animate() {
    // 平滑跟随：数值越小越“拖尾”，0.12 是比较克制的跟随感
    currentX += (mouseX - currentX) * 0.12;
    currentY += (mouseY - currentY) * 0.12;
    glow.style.transform = `translate(${currentX}px, ${currentY}px) translate(-50%, -50%)`;
    requestAnimationFrame(animate);
  }

  animate();
})();

document.addEventListener("DOMContentLoaded", () => {
  const heroSection = document.querySelector('.hero');
  const heroImg = document.querySelector('.hero__media img');

  if (heroSection && heroImg) {
    // 当鼠标在首屏移动时
    heroSection.addEventListener('mousemove', (e) => {
      // 计算鼠标位置相对屏幕中心的比例 (-1 到 1)
      const x = (e.clientX / window.innerWidth - 0.5) * 2;
      const y = (e.clientY / window.innerHeight - 0.5) * 2;

      // 根据鼠标位置让图片 3D 旋转（数值 4 代表倾斜的角度，可自行调整）
      heroImg.style.transform = `scale(1.08) rotateX(${y * -4}deg) rotateY(${x * 4}deg)`;
    });

    // 当鼠标离开首屏时，图片平滑复位
    heroSection.addEventListener('mouseleave', () => {
      heroImg.style.transform = `scale(1.08) rotateX(0deg) rotateY(0deg)`;
    });
  }
});

/* ============================================
   开场动画 · 明日方舟式 HUD
   仅在首页且 <html class="intro-pending"> 时运行；
   每个会话一次，?intro=1 强制重播，?intro=0 关闭。
   ============================================ */
(function () {
  var root = document.documentElement;
  var intro = document.getElementById("intro");
  if (!intro || !root.classList.contains("intro-pending")) return;

  var typeEl = document.getElementById("intro-type");
  var statusEl = document.getElementById("intro-status");
  var statusCn = document.getElementById("intro-status-cn");
  var pctEl = document.getElementById("intro-pct");
  var segments = Array.prototype.slice.call(document.querySelectorAll("#intro-segments i"));
  var skip = document.getElementById("intro-skip");

  var timers = [];
  var frame = 0;
  var finished = false;

  function later(fn, ms) {
    var id = window.setTimeout(fn, ms);
    timers.push(id);
    return id;
  }

  function clearTimers() {
    timers.forEach(function (id) { window.clearTimeout(id); });
    timers = [];
    cancelAnimationFrame(frame);
  }

  function remember() {
    try { sessionStorage.setItem("robotic-intro-seen", "1"); } catch (e) {}
  }

  function dismiss() {
    root.classList.remove("intro-pending");
    intro.style.display = "none";
    if (intro.parentNode) intro.parentNode.removeChild(intro);
  }

  function finish(instant) {
    if (finished) return;
    finished = true;
    remember();
    clearTimers();
    if (instant) { dismiss(); return; }
    intro.classList.add("is-flashing");
    later(function () {
      intro.classList.add("is-leaving");
      later(dismiss, 400);
    }, 80);
  }

  /* 打字机 */
  var typeText = "SCUT · ROBOTIC LABORATORY";
  var typeIndex = 0;

  later(function type() {
    if (finished) return;
    typeIndex += 1;
    typeEl.textContent = typeText.slice(0, typeIndex);
    if (typeIndex < typeText.length) later(type, 28);
  }, 400);

  /* 分段进度 */
  var steps = [
    [0, "INITIALIZING", "初始化"],
    [28, "CALIBRATING", "校准中"],
    [62, "LOADING MODULES", "加载模块"],
    [95, "ACCESS GRANTED", "访问许可"]
  ];
  var duration = 1050;
  var startedAt = 0;

  function draw(now) {
    if (finished) return;
    if (!startedAt) startedAt = now;

    var t = Math.min((now - startedAt) / duration, 1);
    var eased = 1 - Math.pow(1 - t, 2.4);
    var value = Math.round(eased * 100);

    segments.forEach(function (seg, i) {
      seg.classList.toggle("is-on", value >= (i + 1) * 10);
    });
    pctEl.textContent = ("00" + value).slice(-3);

    var current = steps[0];
    for (var i = 0; i < steps.length; i += 1) {
      if (value >= steps[i][0]) current = steps[i];
    }
    if (statusEl.textContent !== current[1]) {
      statusEl.textContent = current[1];
      statusCn.textContent = current[2];
    }

    if (t < 1) {
      frame = requestAnimationFrame(draw);
    } else {
      later(function () { intro.classList.add("is-scanning"); }, 60);
      later(function () { intro.classList.add("is-glitching"); }, 120);
      later(function () { intro.classList.remove("is-glitching"); }, 205);
      later(function () { finish(false); }, 240);
    }
  }

  later(function () { frame = requestAnimationFrame(draw); }, 550);

  skip.addEventListener("click", function () { finish(true); });

  document.addEventListener("keydown", function (e) {
    if (finished) return;
    if (e.key === "Escape" || e.key === "Enter") {
      e.preventDefault();
      finish(true);
    }
  });

  /* 保险：异常时最多 3 秒也一定结束 */
  window.setTimeout(function () { if (!finished) finish(true); }, 3000);
})();
