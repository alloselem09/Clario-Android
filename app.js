const appRoot = document.getElementById("app");
const STORAGE = "clario_app_v1";
const LEGACY_DONE = "clario_done";
const modules = Array.isArray(window.MODULES) ? window.MODULES : [];
const allLessons = modules.flatMap((module) => (module.l || []).map((lesson) => ({
  id: String(lesson[0]),
  title: String(lesson[1]),
  module: module.n
})));
const icons = ["✨","🔐","💬","📷","☎️","✉️","🛡️","🌐","📦","🔄","⚙️","💳","☁️"];

function loadState() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE) || "{}");
    const legacy = JSON.parse(localStorage.getItem(LEGACY_DONE) || "{}");
    return {
      done: saved.done && typeof saved.done === "object" ? saved.done : legacy,
      lastLesson: saved.lastLesson || null,
      dark: Boolean(saved.dark),
      largeText: Boolean(saved.largeText),
      soundEnabled: saved.soundEnabled !== false,
      motion: ["all","reduced","none"].includes(saved.motion) ? saved.motion : "all"
    };
  } catch {
    return { done: {}, lastLesson: null, dark: false, largeText: false, soundEnabled: true, motion: "all" };
  }
}
let state = loadState();

function saveState() {
  try {
    localStorage.setItem(STORAGE, JSON.stringify(state));
    localStorage.setItem(LEGACY_DONE, JSON.stringify(state.done));
  } catch {}
}
function escapeHTML(value) {
  return String(value).replace(/[&<>"']/g, (char) => ({
    "&":"&amp;", "<":"&lt;", ">":"&gt;", '"':"&quot;", "'":"&#39;"
  })[char]);
}
function icon(name) {
  const paths = {
    home:'<path d="m3 10 9-7 9 7v10a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/>',
    book:'<path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v16H6.5A2.5 2.5 0 0 0 4 21z"/><path d="M4 5.5v13A2.5 2.5 0 0 1 6.5 16H20M8 7h8M8 10h7"/>',
    chart:'<path d="M4 19V5M4 19h17"/><path d="m7 15 4-4 3 2 6-7"/>',
    search:'<circle cx="10.8" cy="10.8" r="6.8"/><path d="m16 16 4.5 4.5"/>',
    check:'<path d="m5 12 4 4L19 6"/>',
    arrow:'<path d="M5 12h14M13 6l6 6-6 6"/>',
    bookOpen:'<path d="M3 5.5A2.5 2.5 0 0 1 5.5 3H12v17H5.5A2.5 2.5 0 0 0 3 22z"/><path d="M21 5.5A2.5 2.5 0 0 0 18.5 3H12v17h6.5a2.5 2.5 0 0 1 2.5 2z"/>',
    settings:'<circle cx="12" cy="12" r="3"/><path d="m19.4 15 .1.1 1.4 1.1-1.4 2.4-1.7-.7a8 8 0 0 1-1.7 1l-.3 1.8h-2.8l-.3-1.8a8 8 0 0 1-1.7-1l-1.7.7-1.4-2.4L7.3 15a8 8 0 0 1 0-2l-1.4-1.1 1.4-2.4 1.7.7a8 8 0 0 1 1.7-1l.3-1.8h2.8l.3 1.8a8 8 0 0 1 1.7 1l1.7-.7 1.4 2.4-1.4 1.1a8 8 0 0 1-.1 2z"/>'
  };
  return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+(paths[name] || paths.book)+'</svg>';
}
function setTheme() {
  document.body.classList.toggle("dark", state.dark);
  document.body.classList.toggle("large-text", state.largeText);
  document.body.classList.toggle("motion-reduced", state.motion === "reduced");
  document.body.classList.toggle("motion-none", state.motion === "none");
}

let clarioAudioContext = null;
function playButtonSound() {
  if (!state.soundEnabled) return;
  try {
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextClass) return;
    if (!clarioAudioContext) clarioAudioContext = new AudioContextClass();
    if (clarioAudioContext.state === "suspended") clarioAudioContext.resume();
    const now = clarioAudioContext.currentTime;
    const oscillator = clarioAudioContext.createOscillator();
    const gain = clarioAudioContext.createGain();
    oscillator.type = "sine";
    oscillator.frequency.setValueAtTime(720, now);
    oscillator.frequency.exponentialRampToValueAtTime(520, now + 0.035);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(0.035, now + 0.004);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.045);
    oscillator.connect(gain);
    gain.connect(clarioAudioContext.destination);
    oscillator.start(now);
    oscillator.stop(now + 0.05);
  } catch {}
}
function bindGlobalButtonFeedback() {
  const selector = 'button:not([disabled]), a[href], [role="button"], select';
  document.addEventListener("pointerdown", (event) => {
    if (event.button !== undefined && event.button !== 0) return;
    if (event.target.closest(selector)) playButtonSound();
  }, { capture: true, passive: true });
  document.addEventListener("keydown", (event) => {
    if (event.repeat || (event.key !== "Enter" && event.key !== " ")) return;
    if (event.target.closest(selector)) playButtonSound();
  }, true);
}

function completedCount() {
  return allLessons.filter((lesson) => state.done[lesson.id]).length;
}
function percentage() {
  return allLessons.length ? Math.round(completedCount() / allLessons.length * 100) : 0;
}
function nextLesson() {
  return allLessons.find((lesson) => !state.done[lesson.id]) || allLessons[0] || null;
}
function moduleProgress(module) {
  const lessons = module.l || [];
  const count = lessons.filter((lesson) => state.done[String(lesson[0])]).length;
  return { count, total: lessons.length, percent: lessons.length ? Math.round(count / lessons.length * 100) : 0 };
}
function moduleTitle(name) {
  return String(name || "").replace(/^\S+\s*/, "");
}
function setActiveTab(tab) {
  document.querySelectorAll(".nav-item").forEach((item) => item.classList.toggle("active", item.dataset.tab === tab));
}
function toast(message) {
  let element = document.querySelector(".toast");
  if (!element) {
    element = document.createElement("div");
    element.className = "toast";
    element.setAttribute("role", "status");
    document.body.appendChild(element);
  }
  element.textContent = message;
  element.classList.add("show");
  window.clearTimeout(toast.timer);
  toast.timer = window.setTimeout(() => element.classList.remove("show"), 2100);
}
function navigateToLesson(id) {
  state.lastLesson = String(id);
  saveState();
  location.hash = "#/" + encodeURIComponent(String(id));
}
function moduleCard(module, index, mode) {
  const progress = moduleProgress(module);
  const title = moduleTitle(module.n);
  if (mode === "home") {
    return '<article class="module-card"><a class="module-head" href="#/catalogue"><span class="module-head-row"><span class="module-icon">'+(icons[index] || "📘")+'</span><span class="module-count">'+progress.count+'/'+progress.total+'</span></span><span class="module-meta"><strong>'+escapeHTML(title)+'</strong><small>'+progress.percent+' % terminé</small><span class="module-progress"><span style="width:'+progress.percent+'%"></span></span></span></a></article>';
  }
  const lessons = module.l || [];
  return '<section class="catalogue-module"><button class="module-head" type="button" aria-expanded="false"><span class="module-icon">'+(icons[index] || "📘")+'</span><span class="module-meta"><strong>'+escapeHTML(title)+'</strong><small>'+progress.count+' / '+progress.total+' leçons terminées</small><span class="catalogue-progress"><span style="width:'+progress.percent+'%"></span></span></span><span class="module-open"><span class="chevron">+</span><small>Voir</small></span></button><div class="lesson-list" hidden>'+lessons.map((lesson, lessonIndex) => {
    const id = String(lesson[0]);
    const done = Boolean(state.done[id]);
    return '<a class="lesson-link '+(done ? "done" : "")+'" href="#/'+encodeURIComponent(id)+'"><span class="lesson-index">'+String(lessonIndex + 1).padStart(2,"0")+'</span><span class="lesson-name">'+escapeHTML(lesson[1])+'<small>'+(done ? "Terminée" : "À découvrir")+'</small></span><span class="lesson-status">'+(done ? icon("check") : "→")+'</span></a>';
  }).join("")+'</div></section>';
}
function homeScreen() {
  setActiveTab("home");
  const next = state.lastLesson && allLessons.find((lesson) => lesson.id === state.lastLesson) || nextLesson();
  const count = completedCount();
  const percent = percentage();
  const moduleCards = modules.map((module, index) => moduleCard(module, index, "home")).join("");
  appRoot.innerHTML = '<section class="home-intro"><div class="welcome-line"><span class="welcome-dot"></span> BIENVENUE DANS VOTRE ESPACE</div><h1 class="page-title">Le numérique,<br><em>en toute simplicité.</em></h1><p class="page-subtitle">Prenez confiance avec votre téléphone Android. Une petite étape à la fois, à votre rythme.</p></section>'+
    '<section class="feature-card"><div class="feature-card-inner"><p class="eyebrow">Votre espace Clario</p><h2>Apprendre, comprendre et gagner en autonomie.</h2><p>Des explications claires pour utiliser votre téléphone en toute sérénité.</p><a class="primary-btn" href="#/'+encodeURIComponent(next ? next.id : "0")+'"> '+(count ? "Reprendre mon parcours" : "Commencer les leçons")+' <span class="button-arrow">→</span></a></div></section>'+
    '<div class="overview-grid"><div class="overview-card"><div class="overview-top"><span class="overview-icon">'+icon("bookOpen")+'</span></div><strong>'+count+'</strong><small>Leçons terminées</small></div><div class="overview-card"><div class="overview-top"><span class="overview-icon">'+icon("chart")+'</span></div><strong>'+percent+' %</strong><small>De votre parcours accompli</small><div class="progress-track"><div class="progress-fill" style="width:'+percent+'%"></div></div></div></div>'+
    '<div class="section-head"><h2>Continuer tranquillement</h2><a class="section-link" href="#/catalogue">Toutes les leçons →</a></div>'+
    (next ? '<a class="next-card" href="#/'+encodeURIComponent(next.id)+'"><span class="next-icon">'+icon("arrow")+'</span><span class="next-copy"><small>'+(state.lastLesson && count ? "LÀ OÙ VOUS EN ÉTIEZ" : "POUR BIEN COMMENCER")+'</small><strong>'+escapeHTML(next.title)+'</strong></span><span class="next-arrow">›</span></a>' : '<div class="empty-state">Toutes les leçons sont terminées. Félicitations !</div>')+
    '<div class="section-head"><h2>Explorer les thèmes</h2><a class="section-link" href="#/catalogue">Voir tout →</a></div><div class="module-grid">'+moduleCards+'</div>';
}
function bindAccordions() {
  document.querySelectorAll(".catalogue-module .module-head").forEach((button) => {
    button.addEventListener("click", () => {
      const list = button.nextElementSibling;
      const opening = list.hidden;
      list.hidden = !opening;
      button.setAttribute("aria-expanded", String(opening));
      button.querySelector(".chevron").textContent = opening ? "−" : "+";
    });
  });
}
function catalogueScreen(query = "", openModule = null) {
  setActiveTab("catalogue");
  const normalized = query.trim().toLocaleLowerCase("fr");
  const visible = modules.map((module, index) => ({ module, index })).filter(({ module }) => {
    return !normalized || moduleTitle(module.n).toLocaleLowerCase("fr").includes(normalized) ||
      (module.l || []).some((lesson) => String(lesson[1]).toLocaleLowerCase("fr").includes(normalized));
  });
  const html = visible.map(({ module, index }) => moduleCard(module, index, "catalogue")).join("");
  appRoot.innerHTML = '<div class="catalogue-heading"><p class="eyebrow">VOTRE BIBLIOTHÈQUE</p><h1 class="page-title">Les leçons</h1><p class="page-subtitle">Choisissez un thème, puis une leçon. Vous pouvez avancer à votre rythme.</p></div>'+
    '<div class="catalogue-search"><span class="search-icon">'+icon("search")+'</span><input id="lessonSearch" type="search" value="'+escapeHTML(query)+'" placeholder="Rechercher une leçon…" autocomplete="off" aria-label="Rechercher une leçon"></div>'+
    '<div class="catalogue-summary"><strong>'+allLessons.length+' leçons</strong><span>'+modules.length+' thèmes à explorer</span></div><div class="catalogue-list" id="catalogueList">'+(html || '<div class="empty-state">Aucune leçon ne correspond à votre recherche.<br>Essayez un autre mot.</div>')+'</div>';
  bindAccordions();
  if (openModule !== null) {
    const cards = document.querySelectorAll(".catalogue-module");
    const card = cards[Number(openModule)];
    if (card) {
      const button = card.querySelector(".module-head");
      const list = button.nextElementSibling;
      list.hidden = false;
      button.setAttribute("aria-expanded", "true");
      button.querySelector(".chevron").textContent = "−";
    }
  } else if (!normalized && document.querySelector(".catalogue-module")) {
    const first = document.querySelector(".catalogue-module .module-head");
    first.nextElementSibling.hidden = false;
    first.setAttribute("aria-expanded", "true");
    first.querySelector(".chevron").textContent = "−";
  } else if (normalized) {
    document.querySelectorAll(".catalogue-module .module-head").forEach((button) => {
      button.nextElementSibling.hidden = false;
      button.setAttribute("aria-expanded", "true");
      button.querySelector(".chevron").textContent = "−";
    });
  }
  const search = document.getElementById("lessonSearch");
  search.addEventListener("input", () => {
    const cursor = search.selectionStart;
    const value = search.value;
    catalogueScreen(value);
    const newSearch = document.getElementById("lessonSearch");
    newSearch.focus();
    newSearch.setSelectionRange(cursor, cursor);
  });
}
function progressionScreen() {
  setActiveTab("progression");
  const count = completedCount();
  const percent = percentage();
  const rows = modules.map((module) => {
    const p = moduleProgress(module);
    return '<div class="progress-module"><div class="progress-module-head"><span>'+escapeHTML(moduleTitle(module.n))+'</span><span>'+p.count+'/'+p.total+'</span></div><div class="progress-track"><div class="progress-fill" style="width:'+p.percent+'%"></div></div></div>';
  }).join("");
  appRoot.innerHTML = '<p class="eyebrow">VOTRE CHEMIN PARCOURU</p><h1 class="page-title">Votre progression</h1><p class="page-subtitle">Chaque leçon terminée est un pas de plus vers l’autonomie.</p>'+
    '<section class="progress-hero"><p class="eyebrow">Votre parcours Clario</p><strong>'+percent+' %</strong><p>'+count+' leçon'+(count > 1 ? "s" : "")+' terminée'+(count > 1 ? "s" : "")+' sur '+allLessons.length+'</p><div class="progress-track"><div class="progress-fill" style="width:'+percent+'%"></div></div></section>'+
    '<div class="overview-grid"><div class="overview-card"><strong>'+count+'</strong><small>Leçons terminées</small></div><div class="overview-card"><strong>'+Math.max(0,allLessons.length-count)+'</strong><small>Leçons à découvrir</small></div></div>'+
    '<div class="section-head"><h2>Votre avancement par thème</h2></div>'+rows;
}
function buildLessonSteps(content) {
  const parsed = new DOMParser().parseFromString(content, "text/html");
  const steps = [];
  const introNodes = [];
  let sectionTitle = "";
  let sectionNodes = [];
  let foundFirstHeading = false;

  const htmlOf = (nodes) => {
    const wrapper = document.createElement("div");
    nodes.forEach((node) => wrapper.appendChild(node.cloneNode(true)));
    return wrapper.innerHTML;
  };
  const addStep = (title, nodes, category = "") => {
    if (nodes.length) steps.push({ title, category, html: htmlOf(nodes) });
  };
  const splitParagraph = (node) => {
    if (node.tagName !== "P" || !node.querySelector("br")) return [node];
    const parts = [];
    let current = document.createElement("p");
    Array.from(node.childNodes).forEach((child) => {
      if (child.nodeName === "BR") {
        if (current.textContent.trim()) parts.push(current);
        current = document.createElement("p");
      } else {
        current.appendChild(child.cloneNode(true));
      }
    });
    if (current.textContent.trim()) parts.push(current);
    return parts.length ? parts : [node];
  };
  const flushSection = () => {
    if (!sectionTitle || !sectionNodes.length) return;
    if (/pas à pas/i.test(sectionTitle)) {
      let groupTitle = sectionTitle;
      let stepNumber = 0;
      let groupNodes = [];
      const flushGroup = () => {
        if (!groupNodes.length) return;
        const mergedNodes = [];
        groupNodes.forEach((node) => {
          if (node.classList && node.classList.contains("gesture-demo") && mergedNodes.length) mergedNodes[mergedNodes.length - 1].appendChild(node.cloneNode(true));
          else mergedNodes.push(node);
        });
        const individualNodes = mergedNodes.flatMap(splitParagraph);
        individualNodes.forEach((node) => {
          stepNumber += 1;
          addStep("Étape " + stepNumber, [node], groupTitle);
        });
        groupNodes = [];
      };
      sectionNodes.forEach((node) => {
        if (node.tagName === "H3") {
          flushGroup();
          groupTitle = node.textContent.trim() || sectionTitle;
        } else {
          groupNodes.push(node);
        }
      });
      flushGroup();
    } else {
      const headings = sectionNodes.filter((node) => node.tagName === "H3");
      if (!headings.length) {
        addStep(sectionTitle, sectionNodes);
      } else {
        let group = [];
        let groupTitle = "";
        let prefix = [];
        let started = false;
        const flushGroup = () => {
          if (group.length) addStep(groupTitle || sectionTitle, group, sectionTitle);
          group = [];
        };
        sectionNodes.forEach((node) => {
          if (node.tagName === "H3") {
            if (started) flushGroup();
            else {
              group = prefix.slice();
              started = true;
            }
            groupTitle = node.textContent.trim() || sectionTitle;
            group.push(node);
          } else if (started) {
            group.push(node);
          } else {
            prefix.push(node);
          }
        });
        flushGroup();
      }
    }
    sectionNodes = [];
  };

  Array.from(parsed.body.children).forEach((node) => {
    if (node.tagName === "H2") {
      if (foundFirstHeading) flushSection();
      else foundFirstHeading = true;
      sectionTitle = node.textContent.trim();
    } else if (foundFirstHeading) {
      sectionNodes.push(node);
    } else {
      introNodes.push(node);
    }
  });
  flushSection();
  steps.introHtml = htmlOf(introNodes);
  return steps;
}
function lessonIntroScreen(lesson, content, steps) {
  setActiveTab("catalogue");
  const firstText = steps.introHtml || "";
  const summary = steps.map((step) => '<li><span class="lesson-agenda-dot"></span><span>'+escapeHTML(step.title)+'</span></li>').join("");
  const durationMatch = content.match(/Durée\s*:\s*([^<]+)/i);
  const duration = durationMatch ? durationMatch[1].replace(/<\/?strong>/g,"").trim() : "Quelques minutes";
  const moduleIndex = Math.max(0, modules.findIndex((module) => module.n === lesson.module));
  appRoot.innerHTML = '<div class="lesson-topline"><a class="back-link" href="#/catalogue">← Toutes les leçons</a><span class="lesson-number">MODULE '+(moduleIndex + 1)+'</span></div>'+
    '<section class="lesson-welcome-card"><span class="lesson-welcome-kicker">VOTRE NOUVELLE LEÇON</span><div class="lesson-welcome-symbol">✦</div><h1 class="lesson-title">'+escapeHTML(lesson.title)+'</h1><p class="lesson-welcome-description">Une explication simple, en petites étapes. Prenez votre temps : vous pourrez revenir en arrière à tout moment.</p><div class="lesson-meta-pills"><span>◷ '+escapeHTML(duration)+'</span><span>▤ '+steps.length+' étapes</span></div></section>'+
    '<section class="lesson-preview-card"><p class="eyebrow">CE QUE VOUS ALLEZ APPRENDRE</p><ul class="lesson-agenda">'+summary+'</ul></section>'+
    (firstText ? '<section class="lesson-first-look"><p class="eyebrow">AVANT DE COMMENCER</p><div class="lesson-content">'+firstText+'</div></section>' : '')+
    '<button id="startLesson" class="action-btn lesson-start-btn" type="button">Commencer la leçon <span>→</span></button>';
  document.getElementById("startLesson").addEventListener("click", () => {
    location.hash = "#/"+encodeURIComponent(lesson.id)+"?start=1&step=0";
  });
}
function showLessonCelebration() {
  const existing = document.getElementById("lessonCelebration");
  if (existing) existing.remove();
  const overlay = document.createElement("div");
  overlay.id = "lessonCelebration";
  overlay.className = "lesson-celebration";
  overlay.setAttribute("role", "status");
  overlay.setAttribute("aria-live", "polite");
  overlay.innerHTML = '<div class="celebration-card"><span class="celebration-check">✓</span><strong>Bravo !</strong><span>Leçon terminée</span></div><div class="celebration-confetti" aria-hidden="true"></div>';
  const confetti = overlay.querySelector(".celebration-confetti");
  for (let i = 0; i < 30; i += 1) {
    const piece = document.createElement("i");
    piece.style.left = (3 + Math.random() * 94) + "%";
    piece.style.setProperty("--confetti-x", ((Math.random() - 0.5) * 150) + "px");
    piece.style.setProperty("--confetti-rotate", (Math.random() * 540 - 270) + "deg");
    piece.style.animationDelay = (Math.random() * 180) + "ms";
    piece.className = "confetti-piece confetti-" + (i % 5);
    confetti.appendChild(piece);
  }
  document.body.appendChild(overlay);
  window.setTimeout(() => {
    overlay.classList.add("is-leaving");
    window.setTimeout(() => overlay.remove(), 350);
  }, 1850);
}
function lessonStepScreen(lesson, steps, stepIndex, isDone, allLessonsIndex) {
  setActiveTab("catalogue");
  const current = Math.max(0, Math.min(stepIndex, steps.length - 1));
  const step = steps[current];
  const percent = Math.round(((current + 1) / steps.length) * 100);
  const isLast = current === steps.length - 1;
  const previous = current > 0
    ? '<button id="previousStep" class="step-nav-btn step-previous" type="button">← Précédent</button>'
    : '<a class="step-nav-btn step-previous" href="#/'+encodeURIComponent(lesson.id)+'">Quitter la leçon</a>';
  const next = !isLast
    ? '<button id="nextStep" class="step-nav-btn step-next" type="button">Suivant <span>→</span></button>'
    : '<button id="completeLesson" class="step-nav-btn step-next" type="button">'+(isDone ? "Leçon terminée ✓" : "Terminer la leçon ✓")+'</button>';
  const progressDots = steps.map((_, i) => '<span class="lesson-step-dot '+(i < current ? "passed" : "")+' '+(i === current ? "current" : "")+'"></span>').join("");
  const moduleIndex = Math.max(0, modules.findIndex((module) => module.n === lesson.module));
  appRoot.innerHTML = '<div class="lesson-topline"><a class="back-link" href="#/catalogue">← Toutes les leçons</a><span class="lesson-number">MODULE '+(moduleIndex + 1)+' · LEÇON '+escapeHTML(lesson.id)+'</span></div>'+
    '<section class="lesson-step-header"><div class="lesson-step-count"><span>ÉTAPE '+(current+1)+' SUR '+steps.length+'</span><strong>'+percent+' %</strong></div><div class="lesson-step-track"><span style="width:'+percent+'%"></span></div><div class="lesson-step-dots">'+progressDots+'</div></section>'+
    '<section class="lesson-step-card"><p class="eyebrow">'+escapeHTML(step.category || step.title)+'</p><article class="lesson-content">'+step.html+'</article></section>'+
    '<div class="lesson-step-footer">'+previous+next+'</div>'+
    (isLast && allLessons[allLessonsIndex + 1] ? '<a class="lesson-next-course" href="#/'+encodeURIComponent(allLessons[allLessonsIndex + 1].id)+'">Passer à la leçon suivante <span>→</span></a>' : (isLast ? '<a class="lesson-next-course" href="#/progression">Voir ma progression →</a>' : ''));
  window.scrollTo({ top: 0, behavior: "smooth" });
  const previousButton = document.getElementById("previousStep");
  if (previousButton) previousButton.addEventListener("click", () => {
    location.hash = "#/"+encodeURIComponent(lesson.id)+"?start=1&step="+(current-1);
  });
  const nextButton = document.getElementById("nextStep");
  if (nextButton) nextButton.addEventListener("click", () => {
    location.hash = "#/"+encodeURIComponent(lesson.id)+"?start=1&step="+(current+1);
  });
  const completeButton = document.getElementById("completeLesson");
  if (completeButton) completeButton.addEventListener("click", () => {
    const completedNow = !state.done[lesson.id];
    if (completedNow) {
      state.done[lesson.id] = true;
      saveState();
      toast("Leçon terminée et progression enregistrée");
    } else {
      toast("Cette leçon est déjà terminée");
    }
    lessonStepScreen(lesson, steps, current, true, allLessonsIndex);
    if (completedNow) showLessonCelebration();
  });
}
function lessonScreen(id, options = {}) {
  const index = allLessons.findIndex((lesson) => lesson.id === String(id));
  if (index < 0) { homeScreen(); return; }
  const lesson = allLessons[index];
  const content = (window.CONTENT || {})[lesson.id] || '<div class="box"><p>Le contenu de cette leçon sera bientôt disponible.</p></div>';
  const isGuidedModule = String(lesson.module).includes("Bienvenue") || String(lesson.module).includes("Messages et gestes essentiels") || String(lesson.module).includes("Photos et partage") || String(lesson.module).includes("Appels et sonnerie") || String(lesson.module).includes("E-mails et documents") || String(lesson.module).includes("Sécurité et prévention des arnaques") || String(lesson.module).includes("Internet et Wi-Fi") || String(lesson.module).includes("Stockage et performances") || String(lesson.module).includes("Mises à jour et nouveau téléphone") || String(lesson.module).includes("Réglages et confort d’utilisation") || String(lesson.module).includes("Carte bancaire et Google Wallet") || String(lesson.module).includes("Connexions Google et autres");
  state.lastLesson = lesson.id;
  saveState();
  if (isGuidedModule) {
    const steps = buildLessonSteps(content);
    if (!options.start) {
      lessonIntroScreen(lesson, content, steps);
      return;
    }
    lessonStepScreen(lesson, steps, Number(options.step || 0), Boolean(state.done[lesson.id]), index);
    return;
  }
  const isDone = Boolean(state.done[lesson.id]);
  const next = allLessons[index + 1];
  setActiveTab("catalogue");
  appRoot.innerHTML = '<div class="lesson-topline"><a class="back-link" href="#/catalogue">← Toutes les leçons</a><span class="lesson-number">LEÇON '+escapeHTML(lesson.id)+'</span></div><p class="eyebrow">'+escapeHTML(moduleTitle(lesson.module))+'</p><h1 class="lesson-title">'+escapeHTML(lesson.title)+'</h1><article class="lesson-content">'+content+'</article>'+
    '<button id="completeLesson" class="action-btn '+(isDone ? "completed" : "")+'" type="button">'+(isDone ? icon("check") : "")+(isDone ? "Leçon terminée — modifier" : "Marquer comme terminée")+'</button>'+
    (next ? '<a class="action-btn secondary" href="#/'+encodeURIComponent(next.id)+'">Passer à la leçon suivante <span>→</span></a>' : '<a class="action-btn secondary" href="#/progression">Voir ma progression</a>');
  document.getElementById("completeLesson").addEventListener("click", () => {
    state.done[lesson.id] = !state.done[lesson.id];
    const completedNow = state.done[lesson.id];
    saveState();
    lessonScreen(lesson.id);
    toast(completedNow ? "Leçon ajoutée à votre progression" : "Leçon retirée de votre progression");
    if (completedNow) showLessonCelebration();
  });
}
function settingsScreen() {
  setActiveTab("");
  appRoot.innerHTML = '<p class="eyebrow">PERSONNALISATION</p><h1 class="page-title">Réglages</h1><p class="page-subtitle">Adaptez Clario à votre confort.</p>'+
    '<section class="settings-card"><div class="settings-row"><div class="settings-label"><strong>Thème sombre</strong><small>Une interface plus douce dans la pénombre.</small></div><button id="themeSwitch" class="switch" type="button" role="switch" aria-checked="'+state.dark+'" aria-label="Activer le thème sombre"><span></span></button></div>'+
    '<div class="settings-row"><div class="settings-label"><strong>Taille du texte des leçons</strong><small>Choisissez une lecture plus confortable.</small></div><select id="textSize" class="settings-select" aria-label="Taille du texte"><option value="normal" '+(!state.largeText ? "selected" : "")+'>Normale</option><option value="large" '+(state.largeText ? "selected" : "")+'>Grande</option></select></div>'+
    '<div class="settings-row"><div class="settings-label"><strong>Effets sonores</strong><small>Un petit son discret à chaque pression.</small></div><button id="soundSwitch" class="switch" type="button" role="switch" aria-checked="'+state.soundEnabled+'" aria-label="Activer les effets sonores"><span></span></button></div>'+
    '<div class="settings-row"><div class="settings-label"><strong>Animations</strong><small>Réglez les effets visuels des boutons et des leçons.</small></div><select id="motionLevel" class="settings-select" aria-label="Niveau des animations"><option value="all" '+(state.motion === "all" ? "selected" : "")+'>Toutes</option><option value="reduced" '+(state.motion === "reduced" ? "selected" : "")+'>Réduites</option><option value="none" '+(state.motion === "none" ? "selected" : "")+'>Aucune</option></select></div></section>'+
    '<div class="section-head"><h2>À propos de Clario</h2></div><section class="settings-card"><div class="settings-row"><div class="settings-label"><strong>Votre bibliothèque</strong><small>'+allLessons.length+' leçons pour apprendre Android.</small></div></div><div class="settings-row"><div class="settings-label"><strong>Vos données</strong><small>Votre progression est enregistrée sur cet appareil.</small></div></div><div class="settings-row"><div class="settings-label"><strong>Version</strong><small>Clario — première interface mobile.</small></div></div></section>';
  document.getElementById("themeSwitch").addEventListener("click", () => {
    state.dark = !state.dark; saveState(); setTheme(); settingsScreen();
  });
  document.getElementById("textSize").addEventListener("change", (event) => {
    state.largeText = event.target.value === "large"; saveState(); setTheme();
  });
  document.getElementById("soundSwitch").addEventListener("click", () => {
    state.soundEnabled = !state.soundEnabled; saveState(); settingsScreen();
  });
  document.getElementById("motionLevel").addEventListener("change", (event) => {
    state.motion = event.target.value; saveState(); setTheme();
  });
}
function route() {
  const hashValue = location.hash.replace(/^#\/?/, "");
  const [rawPath, rawQuery = ""] = hashValue.split("?");
  const raw = decodeURIComponent(rawPath);
  if (!raw) { homeScreen(); return; }
  if (raw === "catalogue") { catalogueScreen(); return; }
  if (raw === "progression") { progressionScreen(); return; }
  if (raw === "reglages") { settingsScreen(); return; }
  const params = new URLSearchParams(rawQuery);
  lessonScreen(raw, { start: params.get("start") === "1", step: params.get("step") || 0 });
}
document.getElementById("profileBtn").addEventListener("click", () => { location.hash = "#/reglages"; });
document.querySelectorAll(".nav-icon[data-icon]").forEach((element) => { element.innerHTML = icon(element.dataset.icon); });
window.addEventListener("hashchange", route);
setTheme();
bindGlobalButtonFeedback();
route();
if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => navigator.serviceWorker.register("sw.js").catch(() => {}));
}