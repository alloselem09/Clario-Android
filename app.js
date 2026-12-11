const appRoot = document.getElementById("app");
const STORAGE = "clario_app_v1";
const LEGACY_DONE = "clario_done";
const CLARIO_LOGO_MARK = '<svg class="clario-logo-svg" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" role="img" aria-label="Logo Clario"><defs><linearGradient id="clarioBlueBg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#5687ed"/><stop offset="1" stop-color="#315fc2"/></linearGradient></defs><rect width="100" height="100" fill="url(#clarioBlueBg)"/><path d="M52 25.5V74.5" stroke="#9bbdff" stroke-width="5.2" opacity=".58"/><path d="M69.5 29C63.2 19.5 54.3 14.5 42.8 14.5 22.7 14.5 10.8 30.1 10.8 50S23 85.5 43 85.5C54.5 85.5 63.3 80.4 69.5 71" fill="none" stroke="#fff" stroke-width="12.5" stroke-linecap="round" stroke-linejoin="round"/><circle cx="76.5" cy="49.5" r="7.2" fill="#bed6ff"/></svg>';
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
      hapticsEnabled: saved.hapticsEnabled !== false,
      motion: "all",
      onboardingCompleted: Boolean(saved.onboardingCompleted),
      planChoice: ["free","max"].includes(saved.planChoice) ? saved.planChoice : "",
      phoneBrand: typeof saved.phoneBrand === "string" ? saved.phoneBrand : "",
      phoneOther: typeof saved.phoneOther === "string" ? saved.phoneOther : "",
      firstName: typeof saved.firstName === "string" ? saved.firstName.slice(0, 40) : "",
      ageRange: typeof saved.ageRange === "string" ? saved.ageRange : "",
      experience: typeof saved.experience === "string" ? saved.experience : "",
      motivations: Array.isArray(saved.motivations) ? saved.motivations.filter((item) => typeof item === "string").slice(0, 8) : [],
      betaUnlocked: Boolean(saved.betaUnlocked)
    };
  } catch {
    return { done: {}, lastLesson: null, dark: false, largeText: false, soundEnabled: true, hapticsEnabled: true, motion: "all", onboardingCompleted: false, planChoice: "", phoneBrand: "", phoneOther: "", firstName: "", ageRange: "", experience: "", motivations: [], betaUnlocked: false };
  }
}
let state = loadState();
const FREE_LESSON_LIMIT = 20;
const FREE_LESSON_IDS = new Set(allLessons.slice(0, FREE_LESSON_LIMIT).map((lesson) => lesson.id));
const BETA_UNLOCK_CODE = "ALLOSELEM";
function isLessonUnlocked(id) {
  return state.betaUnlocked || FREE_LESSON_IDS.has(String(id));
}
function lockedLessonCount() {
  return Math.max(0, allLessons.length - FREE_LESSON_IDS.size);
}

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
function updateProfileInitial() {
  const element = document.querySelector(".profile-initial");
  const button = document.getElementById("profileBtn");
  const name = String(state.firstName || "").trim();
  const initial = name ? Array.from(name)[0].toLocaleUpperCase("fr") : "C";
  if (element) element.textContent = initial;
  if (button) button.setAttribute("aria-label", name ? "Ouvrir le profil de " + name : "Ouvrir les réglages");
}

function setTheme() {
  document.body.classList.toggle("dark", state.dark);
  document.body.classList.toggle("large-text", state.largeText);
  const themeColor = document.querySelector('meta[name="theme-color"]');
  if (themeColor) themeColor.content = state.dark ? "#151d19" : "#f7f8f5";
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

function haptic(type = "light") {
  if (!state.hapticsEnabled || !("vibrate" in navigator)) return false;
  const patterns = {
    light: 10,
    success: [14, 45, 14],
    error: [22, 45, 22],
    lesson: [18, 55, 24],
    module: [20, 55, 28, 70, 38],
    unlock: [12, 35, 18]
  };
  try { return navigator.vibrate(patterns[type] || patterns.light); }
  catch { return false; }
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
  return allLessons.filter((lesson) => isLessonUnlocked(lesson.id) && state.done[lesson.id]).length;
}
function percentage() {
  const accessibleCount = allLessons.filter((lesson) => isLessonUnlocked(lesson.id)).length;
  return accessibleCount ? Math.round(completedCount() / accessibleCount * 100) : 0;
}
function nextLesson() {
  return allLessons.find((lesson) => isLessonUnlocked(lesson.id) && !state.done[lesson.id]) || allLessons.find((lesson) => isLessonUnlocked(lesson.id)) || null;
}
function moduleProgress(module) {
  const lessons = (module.l || []).filter((lesson) => isLessonUnlocked(String(lesson[0])));
  const count = lessons.filter((lesson) => state.done[String(lesson[0])]).length;
  return { count, total: lessons.length, percent: lessons.length ? Math.round(count / lessons.length * 100) : 0 };
}
function isModuleComplete(module) {
  const progress = moduleProgress(module);
  return progress.total > 0 && progress.count === progress.total;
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
    const hasAccess = progress.total > 0;
    return '<article class="module-card '+(!hasAccess ? "module-card-locked" : "")+'"><a class="module-head" href="#/catalogue"><span class="module-head-row"><span class="module-icon">'+(icons[index] || "📘")+'</span><span class="module-count">'+(hasAccess ? progress.count+'/'+progress.total : "🔒")+'</span></span><span class="module-meta"><strong>'+escapeHTML(title)+'</strong><small>'+(hasAccess ? progress.percent+' % terminé' : "Accès complet requis")+'</small>'+(hasAccess ? '<span class="module-progress"><span style="width:'+progress.percent+'%"></span></span>' : '')+'</span></a></article>';
  }
  const lessons = module.l || [];
  return '<section class="catalogue-module '+(progress.total ? "" : "catalogue-module-locked")+'"><button class="module-head" type="button" aria-expanded="false"><span class="module-icon">'+(icons[index] || "📘")+'</span><span class="module-meta"><strong>'+escapeHTML(title)+'</strong><small>'+(progress.total ? progress.count+' / '+progress.total+' leçons accessibles terminées' : "Accès complet requis")+'</small><span class="catalogue-progress"><span style="width:'+progress.percent+'%"></span></span></span><span class="module-open"><span class="chevron">+</span><small>Voir</small></span></button><div class="lesson-list" hidden>'+lessons.map((lesson, lessonIndex) => {
    const id = String(lesson[0]);
    const done = Boolean(state.done[id]);
    const unlocked = isLessonUnlocked(id);
    return '<a class="lesson-link '+(done ? "done" : "")+(!unlocked ? " locked" : "")+'" href="#/'+(unlocked ? encodeURIComponent(id) : "deblocage?id="+encodeURIComponent(id))+'" '+(!unlocked ? 'aria-label="Leçon verrouillée : '+escapeHTML(lesson[1])+'"' : "")+'><span class="lesson-index">'+String(lessonIndex + 1).padStart(2,"0")+'</span><span class="lesson-name">'+escapeHTML(lesson[1])+'<small>'+(done ? "Terminée" : unlocked ? "À découvrir" : "Verrouillée · code bêta requis") +'</small></span><span class="lesson-status">'+(done ? icon("check") : unlocked ? "→" : "🔒")+'</span></a>';
  }).join("")+'</div></section>';
}
function homeScreen() {
  setActiveTab("home");
  const next = state.lastLesson && allLessons.find((lesson) => lesson.id === state.lastLesson && isLessonUnlocked(lesson.id)) || nextLesson();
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
    '<div class="catalogue-summary"><strong>'+(state.betaUnlocked ? allLessons.length : FREE_LESSON_IDS.size)+' / '+allLessons.length+' leçons accessibles</strong><span>'+(state.betaUnlocked ? "Accès bêta complet activé" : lockedLessonCount()+' leçons verrouillées')+'</span></div>'+(!state.betaUnlocked ? '<button class="beta-unlock-banner" type="button" id="openBetaUnlock"><span class="beta-lock-icon">🔐</span><span><strong>Vous avez un code bêta ?</strong><small>Débloquer toutes les leçons de Clario</small></span><span class="beta-banner-arrow">→</span></button>' : '<div class="beta-unlocked-banner">✓ Toutes les leçons sont débloquées avec votre accès bêta.</div>')+'<div class="catalogue-list" id="catalogueList">'+(html || '<div class="empty-state">Aucune leçon ne correspond à votre recherche.<br>Essayez un autre mot.</div>')+'</div>';
  bindAccordions();
  const openBetaUnlock = document.getElementById("openBetaUnlock");
  if (openBetaUnlock) openBetaUnlock.addEventListener("click", () => { location.hash = "#/deblocage"; });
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
  const accessibleCount = allLessons.filter((lesson) => isLessonUnlocked(lesson.id)).length;
  const rows = modules.filter((module) => (module.l || []).some((lesson) => isLessonUnlocked(String(lesson[0])))).map((module) => {
    const p = moduleProgress(module);
    return '<div class="progress-module"><div class="progress-module-head"><span>'+escapeHTML(moduleTitle(module.n))+'</span><span>'+p.count+'/'+p.total+'</span></div><div class="progress-track"><div class="progress-fill" style="width:'+p.percent+'%"></div></div></div>';
  }).join("");
  appRoot.innerHTML = '<p class="eyebrow">VOTRE CHEMIN PARCOURU</p><h1 class="page-title">Votre progression</h1><p class="page-subtitle">Chaque leçon terminée est un pas de plus vers l’autonomie.</p>'+
    '<section class="progress-hero"><p class="eyebrow">Votre parcours Clario</p><strong>'+percent+' %</strong><p>'+count+' leçon'+(count > 1 ? "s" : "")+' terminée'+(count > 1 ? "s" : "")+' sur '+accessibleCount+' accessibles</p><div class="progress-track"><div class="progress-fill" style="width:'+percent+'%"></div></div></section>'+
    '<div class="overview-grid"><div class="overview-card"><strong>'+count+'</strong><small>Leçons terminées</small></div><div class="overview-card"><strong>'+Math.max(0,accessibleCount-count)+'</strong><small>Leçons accessibles restantes</small></div></div>'+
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
  if (!steps.length) {
    const fallbackNodes = Array.from(parsed.body.children);
    if (fallbackNodes.length) addStep("Leçon", fallbackNodes, "Leçon complète");
  }
  steps.introHtml = htmlOf(introNodes);
  return steps;
}
function lessonIntroScreen(lesson, content, steps) {
  setActiveTab("catalogue");
  const firstText = steps.introHtml || "";
  const summary = steps.map((step) => '<li><span class="lesson-agenda-dot"></span><span>'+escapeHTML(step.title)+'</span></li>').join("") + (String(lesson.id) === "0.1" ? '<li><span class="lesson-agenda-dot"></span><span>Vous entraîner sur un téléphone simulé : toucher, maintenir, balayer et zoomer vous-même.</span></li>' : "");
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
function initClarioGesturePractice(root) {
  root = root || document.querySelector("[data-clario-practice]");
  if (!root || root.dataset.ready === "true") return;
  root.dataset.ready = "true";
  const screen = root.querySelector("[data-practice-screen]");
  const instruction = root.querySelector("[data-practice-instruction]");
  const feedback = root.querySelector("[data-practice-feedback]");
  const count = root.querySelector("[data-practice-count]");
  const menu = root.querySelector("[data-practice-menu]");
  const notifications = root.querySelector("[data-practice-notifications]");
  const drawer = root.querySelector("[data-practice-drawer]");
  const photo = root.querySelector("[data-practice-photo]");
  const fingerprint = root.querySelector("[data-practice-fingerprint]");
  const face = root.querySelector("[data-practice-face]");
  const lock = root.querySelector("[data-practice-lock]");
  const appView = root.querySelector("[data-practice-app-view]");
  const appTitle = root.querySelector("[data-app-title]");
  const appContent = root.querySelector("[data-app-content]");
  const recent = root.querySelector("[data-practice-recent]");
  const menuClose = root.querySelector("[data-menu-close]");
  const appBack = root.querySelector("[data-app-back]");
  if (!screen || !instruction || !feedback || !count) return;
  const order = ["tap","hold","up","down","side","pinch","home","back","buttons","fingerprint","face"];
  const tasks = {
    tap:"Touchez une application pour l’ouvrir.",
    hold:"Maintenez le doigt sur une icône pendant une seconde, sans bouger.",
    up:"Depuis l’écran d’accueil, balayez du bas vers le haut pour afficher toutes les applications.",
    down:"Depuis le haut de l’écran, faites glisser le doigt vers le bas pour ouvrir les notifications.",
    side:"Sur l’écran d’accueil, balayez horizontalement pour passer à la page suivante.",
    pinch:"Sur la photo, écartez deux doigts pour agrandir, puis rapprochez-les pour réduire.",
    home:"Vous êtes dans une application. Faites glisser depuis le bord inférieur vers le haut pour revenir à l’accueil.",
    back:"Vous êtes dans un sous-menu. Balayez depuis le bord gauche ou droit vers le milieu pour revenir à l’écran précédent.",
    buttons:"Utilisez les trois boutons du bas : Retour, Accueil, puis Applications récentes.",
    fingerprint:"Sur l’écran verrouillé, touchez le capteur d’empreinte pour simuler le déverrouillage.",
    face:"Sur l’écran verrouillé, touchez le symbole du visage pour simuler la reconnaissance."
  };
  const appScreens = {
    Photos:'<div class="practice-gallery"><div class="practice-gallery-photo">🏞️</div><div class="practice-gallery-photo">🌅</div><div class="practice-gallery-photo">🌳</div><p>Vos souvenirs · 24 photos</p></div>',
    Messages:'<div class="practice-message"><b>Camille</b><span>Salut ! Tu as reçu les photos ?</span><small>10:32</small></div><div class="practice-message"><b>Famille</b><span>À dimanche 😊</span><small>Hier</small></div>',
    "Appareil photo":'<div class="practice-camera"><div class="practice-camera-lens">●</div><span>PHOTO　 VIDÉO　 PORTRAIT</span><button type="button">●</button></div>',
    Paramètres:'<div class="practice-setting-row">📶　Réseau et Internet</div><div class="practice-setting-row">🔔　Notifications</div><div class="practice-setting-row">🔒　Sécurité et confidentialité</div><div class="practice-setting-row">🖥️　Écran</div>',
    Notifications:'<div class="practice-setting-row">Toutes les notifications</div><div class="practice-setting-row">Notifications des applications</div>',
    Agenda:'<div class="practice-setting-row">📅　Aujourd’hui · Rendez-vous</div>',
    Horloge:'<div class="practice-setting-row">⏰　Réveil · 07:30</div>',
    Fichiers:'<div class="practice-setting-row">📁　Téléchargements</div>',
    Cartes:'<div class="practice-setting-row">🗺️　Explorer la carte</div>'
  };
  let active = root.dataset.practiceTask || "hold";
  let pointers = new Map();
  let holdTimer = 0;
  let holdDone = false;
  let gestureStart = null;
  let pinchStartDistance = 0;
  let pinchExpanded = false;
  const setApp = (name, detail = false) => {
    appView.classList.add("is-visible");
    appView.dataset.app = name;
    appView.dataset.detail = detail ? "true" : "false";
    appTitle.textContent = detail ? "Notifications" : name;
    appContent.innerHTML = appScreens[detail ? "Notifications" : name] || '<div class="practice-setting-row">Contenu de l’application</div>';
  };
  const clearVisuals = () => {
    [menu,notifications,drawer,photo,fingerprint,face,lock,appView,recent].forEach(el => {
      if (el) el.classList.remove("is-visible","is-zoomed");
    });
    screen.classList.remove("is-shifted","is-success","is-second-page","is-app-open","is-home-guide");
    if (appView) appView.classList.remove("is-closing-home");
    root.querySelectorAll(".practice-app.is-holding").forEach(el => el.classList.remove("is-holding"));
    root.querySelectorAll("[data-nav]").forEach(el => el.classList.remove("is-used"));
  };
  const success = message => {
    feedback.textContent = "Bravo ! " + message + " Vous pouvez recommencer autant de fois que vous voulez.";
    count.textContent = "Geste validé ✓";
    screen.classList.add("is-success");
  };
  const prepare = task => {
    clearTimeout(holdTimer);
    pointers.clear();
    holdDone = false;
    gestureStart = null;
    pinchStartDistance = 0;
    pinchExpanded = false;
    active = task;
    clearVisuals();
    instruction.textContent = tasks[task];
    feedback.textContent = "À vous de jouer !";
    count.textContent = "Exercice " + (order.indexOf(task) + 1) + " sur 11";
    if (task === "pinch") photo.classList.add("is-visible");
    if (task === "home") {
      setApp("Photos");
      screen.classList.add("is-home-guide");
      instruction.textContent = "Regardez la barre tout en bas du téléphone. Partez de cette barre et glissez vers le haut, sans vous arrêter.";
    }
    if (task === "back" || task === "buttons") setApp("Paramètres", true);
    if (task === "fingerprint" || task === "face") {
      lock.classList.add("is-visible");
      (task === "fingerprint" ? fingerprint : face).classList.add("is-visible");
    }
  };
  if (menuClose) menuClose.addEventListener("click", () => menu.classList.remove("is-visible"));
  if (appBack) appBack.addEventListener("click", () => appView.classList.remove("is-visible"));
  if (drawer) drawer.addEventListener("click", () => drawer.classList.remove("is-visible"));
  if (notifications) notifications.addEventListener("click", () => notifications.classList.remove("is-visible"));
  screen.addEventListener("click", event => {
    if ((active === "fingerprint" || active === "face") && !lock.classList.contains("is-visible") &&
        !event.target.closest("[data-practice-fingerprint],[data-practice-face]")) {
      lock.classList.add("is-visible");
      (active === "fingerprint" ? fingerprint : face).classList.add("is-visible");
      feedback.textContent = "Le téléphone est reverrouillé. Essayez encore.";
    }
  });
  root.querySelectorAll("[data-task]").forEach(button => button.addEventListener("click", () => prepare(button.dataset.task)));
  const taskList = root.querySelector(".practice-task-list");
  if (taskList) taskList.hidden = true;
  const reset = root.querySelector("[data-practice-reset]");
  if (reset) reset.addEventListener("click", () => {
    prepare(active);
    feedback.textContent = "Exercice réinitialisé. Vous pouvez réessayer.";
  });
  root.querySelectorAll("[data-nav]").forEach(button => button.addEventListener("click", () => {
    if (active !== "buttons") {
      feedback.textContent = "Ces boutons sont réservés à l’exercice de navigation à trois boutons.";
      return;
    }
    const nav = button.dataset.nav;
    const sequence = ["back","home","recent"];
    let used = root.querySelectorAll("[data-nav].is-used").length;
    if (used === 3) {
      root.querySelectorAll("[data-nav]").forEach(item => item.classList.remove("is-used"));
      if (recent) recent.classList.remove("is-visible");
      setApp("Paramètres", true);
      used = 0;
      feedback.textContent = "Nouvel essai : commencez par Retour.";
    }
    if (nav !== sequence[used]) {
      feedback.textContent = "Suivez l’ordre : Retour, Accueil, puis Applications récentes.";
      return;
    }
    button.classList.add("is-used");
    if (nav === "back") {
      appView.classList.remove("is-visible");
      setApp("Paramètres");
    } else if (nav === "home") {
      appView.classList.remove("is-visible");
      screen.classList.add("is-shifted");
    } else {
      recent.classList.add("is-visible");
    }
    feedback.textContent = nav === "recent" ? "Applications récentes : le sélecteur est ouvert." : "Bien ! Continuez avec le bouton suivant.";
    if (root.querySelectorAll("[data-nav].is-used").length === 3) success("Vous avez utilisé les trois boutons Android.");
  }));
  if (fingerprint) fingerprint.addEventListener("click", () => {
    if (active === "fingerprint") {
      lock.classList.remove("is-visible");
      success("Le téléphone se déverrouille après validation de l’empreinte simulée.");
    }
  });
  if (face) face.addEventListener("click", () => {
    if (active === "face") {
      lock.classList.remove("is-visible");
      success("Le téléphone se déverrouille après reconnaissance faciale simulée.");
    }
  });
  const point = event => ({x:event.clientX,y:event.clientY});
  screen.addEventListener("contextmenu", event => event.preventDefault());
  screen.addEventListener("pointerdown", event => {
    if (event.pointerType === "mouse" && event.button !== 0) return;
    const p = point(event);
    pointers.set(event.pointerId,{...p,target:event.target});
    try { screen.setPointerCapture(event.pointerId); } catch {}
    if (pointers.size === 1) {
      gestureStart = {...p,target:event.target};
      holdDone = false;
      if (active === "hold" && event.target.closest(".practice-app")) {
        const icon = event.target.closest(".practice-app");
        icon.classList.add("is-holding");
        feedback.textContent = "Continuez à maintenir votre doigt sans bouger…";
        holdTimer = window.setTimeout(() => {
          holdDone = true;
          icon.classList.remove("is-holding");
          menu.classList.add("is-visible");
          success("Le menu contextuel apparaît au-dessus de l’icône.");
        },850);
      }
    }
    if (active === "pinch" && pointers.size === 2) {
      const points = [...pointers.values()];
      pinchStartDistance = Math.hypot(points[0].x-points[1].x,points[0].y-points[1].y);
    }
  });
  screen.addEventListener("pointermove", event => {
    if (!pointers.has(event.pointerId)) return;
    const p = point(event);
    pointers.set(event.pointerId,{...p,target:pointers.get(event.pointerId).target});
    if (active === "pinch" && pointers.size === 2 && pinchStartDistance > 0) {
      const points = [...pointers.values()];
      const distance = Math.hypot(points[0].x-points[1].x,points[0].y-points[1].y);
      if (!pinchExpanded && distance > pinchStartDistance + 22) {
        photo.classList.add("is-zoomed");
        pinchExpanded = true;
        pinchStartDistance = distance;
        instruction.textContent = "Photo agrandie ! Rapprochez maintenant vos deux doigts pour réduire.";
        feedback.textContent = "Zoom avant réussi. Faites le mouvement inverse.";
      } else if (pinchExpanded && distance < pinchStartDistance - 22) {
        photo.classList.remove("is-zoomed");
        pinchExpanded = false;
        pinchStartDistance = distance;
        success("Vous avez agrandi puis réduit la photo.");
      }
    }
  });
  const finish = event => {
    if (!pointers.has(event.pointerId)) return;
    const end = point(event);
    pointers.delete(event.pointerId);
    if (active === "hold") {
      clearTimeout(holdTimer);
      root.querySelectorAll(".practice-app.is-holding").forEach(el => el.classList.remove("is-holding"));
      if (!holdDone && gestureStart && gestureStart.target.closest(".practice-app")) feedback.textContent = "Maintenez plus longtemps, sans déplacer le doigt.";
    }
    if (active === "tap" && gestureStart && gestureStart.target.closest(".practice-app") &&
        Math.hypot(end.x-gestureStart.x,end.y-gestureStart.y) < 18) {
      const icon = gestureStart.target.closest(".practice-app");
      const key = icon.dataset.practiceApp || "photos";
      const names = {photos:"Photos",mail:"Messages",camera:"Appareil photo",settings:"Paramètres",calendar:"Agenda",clock:"Horloge",files:"Fichiers",maps:"Cartes"};
      const name = names[key] || "Photos";
      setApp(name);
      success("L’application " + name + " s’ouvre.");
    }
    if ((active === "home" || active === "back") && gestureStart &&
        gestureStart.target.closest(".practice-app") &&
        Math.hypot(end.x-gestureStart.x,end.y-gestureStart.y) < 18) {
      setApp(active === "home" ? "Photos" : "Paramètres", active === "back");
      feedback.textContent = "Application ouverte. Vous pouvez refaire le geste.";
    }
    if (["up","down","side","home","back"].includes(active) && gestureStart) {
      const rect = screen.getBoundingClientRect();
      const dx = end.x-gestureStart.x;
      const dy = end.y-gestureStart.y;
      const sx = gestureStart.x-rect.left;
      const sy = gestureStart.y-rect.top;
      if (active === "up" && sy > rect.height-48 && dy < -48) {
        drawer.classList.add("is-visible");
        success("Le tiroir affiche maintenant toutes les applications.");
      } else if (active === "down" && sy < 48 && dy > 55) {
        notifications.classList.add("is-visible");
        success("Le volet des notifications descend depuis la barre d’état.");
      } else if (active === "side" && Math.abs(dx) > 55 && Math.abs(dx) > Math.abs(dy)) {
        screen.classList.toggle("is-second-page");
        success("Vous avez changé de page d’accueil.");
      } else if (active === "home" && sy > rect.height-48 && dy < -48) {
        screen.classList.remove("is-home-guide");
        appView.classList.add("is-closing-home");
        instruction.textContent = "L’application se réduit : vous retrouvez l’écran d’accueil.";
        feedback.textContent = "Bien joué ! Regardez l’application se refermer.";
        window.setTimeout(() => {
          appView.classList.remove("is-visible","is-closing-home");
          success("Vous êtes revenu à l’écran d’accueil. L’application reste ouverte en arrière-plan.");
        }, 430);
      } else if (active === "back" && ((sx < 28 && dx > 45) || (sx > rect.width-28 && dx < -45))) {
        if (appView.dataset.detail === "true") setApp("Paramètres");
        else appView.classList.remove("is-visible");
        success("Vous revenez à l’écran précédent.");
      } else if (Math.abs(dx) > 20 || Math.abs(dy) > 20) {
        feedback.textContent = "Le geste ne correspond pas encore. Recommencez en partant du bon endroit.";
      }
    }
    if (pointers.size === 0) {
      gestureStart = null;
      pinchStartDistance = 0;
    }
  };
  screen.addEventListener("pointerup",finish);
  screen.addEventListener("pointercancel",finish);
  prepare(active);
}

function initClarioPermissionPractice(root) {
  if (!root || root.dataset.ready === "true") return;
  root.dataset.ready = "true";
  const body = root.querySelector("[data-permission-screen]");
  const title = root.querySelector("[data-permission-title]");
  const back = root.querySelector("[data-permission-back]");
  const feedback = root.querySelector("[data-permission-feedback]");
  const open = root.querySelector("[data-permission-open]");
  const apps = ["Appareil photo","Messages","Cartes"];
  const permissions = ["Caméra","Microphone","Position"];
  const states = Object.fromEntries(permissions.map(permission=>[permission,Object.fromEntries(apps.map(name=>[name,false]))]));
  let page = "home";
  let selected = "";
  const render = () => {
    back.hidden = page === "home";
    title.textContent = page === "home" ? "Paramètres" : page === "types" ? "Autorisations" : page === "apps" ? selected : "Autorisations";
    if (page === "home") {
      body.innerHTML = '<label class="permission-search">⌕ <input value="Autorisations" readonly aria-label="Recherche des autorisations"></label><button class="permission-result" type="button" data-permission-open>🔐 <span><b>Gestionnaire d’autorisations</b><small>Choisir ce que les applications peuvent utiliser</small></span>›</button>';
      body.querySelector("[data-permission-open]").addEventListener("click", () => { page = "types"; render(); feedback.textContent = "Choisissez le type d’accès que vous souhaitez examiner."; });
    } else if (page === "types") {
      body.innerHTML = '<p class="permission-intro">Choisissez une autorisation :</p>'+["Caméra","Microphone","Position"].map((x,i)=>'<button class="permission-row" type="button" data-permission-type="'+x+'"><span>'+["📷","🎙️","📍"][i]+'</span><b>'+x+'</b><small>'+Object.keys(states).length+' exemples</small>›</button>').join("");
      body.querySelectorAll("[data-permission-type]").forEach(btn=>btn.addEventListener("click",()=>{selected=btn.dataset.permissionType;page="apps";render();feedback.textContent="Choisissez une application pour voir son autorisation."; }));
    } else {
      body.innerHTML = '<p class="permission-intro">Accès à « '+selected+' »</p>'+apps.map((x,i)=>'<div class="permission-app-row"><span>'+["📷","💬","🗺️"][i]+'</span><b>'+x+'</b><button type="button" data-permission-toggle="'+x+'">'+(states[selected][x]?"Refuser":"Autoriser")+'</button></div>').join("")+'<p class="permission-note">Chaque application possède son propre réglage d’autorisation.</p>';
      body.querySelectorAll("[data-permission-toggle]").forEach(btn=>btn.addEventListener("click",()=>{const appName=btn.dataset.permissionToggle;const allowed=!states[selected][appName];states[selected][appName]=allowed;btn.textContent=allowed?"Refuser":"Autoriser";feedback.textContent=allowed?"Accès autorisé dans la simulation. L’application pourra utiliser cette fonction.":"Accès refusé dans la simulation. Vous pourrez le réautoriser plus tard."; }));
    }
  };
  back.addEventListener("click",()=>{page=page==="apps"?"types":"home";render();});
  root.querySelector("[data-permission-reset]").addEventListener("click",()=>{page="home";selected="";Object.keys(states).forEach(k=>states[k]="Non autorisée");render();feedback.textContent="Simulation réinitialisée. Aucun réglage réel n’a été modifié.";});
  render();
}
function initClarioSmsPractice(root) {
  if (!root || root.dataset.ready === "true") return;
  root.dataset.ready = "true";
  const feedback=root.querySelector("[data-sms-feedback]");
  const choices=[...root.querySelectorAll("[data-sms-choice]")];
  const reset=()=>{choices.forEach(b=>{b.disabled=false;b.classList.remove("is-correct","is-wrong");});feedback.textContent="Choisissez la réaction qui vous semble la plus sûre.";};
  choices.forEach(btn=>btn.addEventListener("click",()=>{
    choices.forEach(b=>b.disabled=true);
    if(btn.dataset.smsChoice==="click"){
      btn.classList.add("is-wrong");
      feedback.textContent="Pas cette fois : un lien inattendu peut conduire à un faux site. Ne l’ouvrez pas. Vérifiez toujours par un canal officiel.";
    } else {
      btn.classList.add("is-correct");
      feedback.textContent=btn.dataset.smsChoice==="official"?"Bonne réaction ! Vous vérifiez en ouvrant vous-même l’application officielle, sans utiliser le lien du SMS.":"Excellent réflexe ! Vous ne touchez pas au lien et vous pouvez signaler le message au 33700, puis le supprimer.";
    }
  }));
  root.querySelector("[data-sms-reset]").addEventListener("click",reset);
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
  if (String(lesson.id) === "40") initClarioPermissionPractice(appRoot.querySelector("[data-permission-practice]"));
  if (String(lesson.id) === "22") initClarioSmsPractice(appRoot.querySelector("[data-sms-practice]"));
  if (String(lesson.id) === "0.1") {
    const slot = appRoot.querySelector("[data-practice-slot]");
    const templateSource = new DOMParser().parseFromString((window.CONTENT || {})["0.1"] || "", "text/html").querySelector(".clario-practice-template [data-clario-practice]");
    if (slot && templateSource) {
      const simulator = templateSource.cloneNode(true);
      simulator.dataset.practiceTask = slot.dataset.practiceSlot;
      slot.appendChild(simulator);
      initClarioGesturePractice(simulator);
    }
  }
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
      const module = modules.find((item) => item.n === lesson.module);
      const wasModuleComplete = module ? isModuleComplete(module) : false;
      state.done[lesson.id] = true;
      saveState();
      toast("Leçon terminée et progression enregistrée");
      if (module && !wasModuleComplete && isModuleComplete(module)) haptic("module");
      else haptic("lesson");
    } else {
      toast("Cette leçon est déjà terminée");
    }
    lessonStepScreen(lesson, steps, current, true, allLessonsIndex);
    if (completedNow) {
      const module = modules.find((item) => item.n === lesson.module);
      const wasModuleComplete = module ? isModuleComplete(module) : false;
      if (module && !wasModuleComplete && isModuleComplete(module)) haptic("module");
      else haptic("lesson");
      showLessonCelebration();
    }
  });
}

function unlockScreen(lessonId = "") {
  const lesson = allLessons.find((item) => item.id === String(lessonId));
  setActiveTab("catalogue");
  appRoot.innerHTML = '<div class="beta-gate-wrap"><a class="back-link" href="#/catalogue">← Retour aux leçons</a><div class="beta-gate-card"><div class="beta-gate-icon">🔒</div><p class="eyebrow">ACCÈS BÊTA CLARIO</p><h1 class="page-title">Cette leçon est verrouillée</h1><p class="page-subtitle">'+(lesson ? '« '+escapeHTML(lesson.title)+' » fait partie des leçons réservées à l’accès complet.' : 'Débloquez toutes les leçons de Clario avec votre code bêta.')+'</p><div class="beta-gate-info"><strong>Vous êtes en version bêta ?</strong><span>Entrez le code fourni pour accéder à toute la bibliothèque.</span></div><form id="betaUnlockForm" class="beta-code-form"><label for="betaCode">Code de déblocage</label><input id="betaCode" name="betaCode" type="text" autocomplete="off" autocapitalize="characters" spellcheck="false" maxlength="32" placeholder="Saisir votre code" required><p id="betaCodeError" class="beta-code-error" role="alert" hidden>Ce code ne correspond pas. Vérifiez-le et réessayez.</p><button class="primary-btn beta-submit" type="submit">Débloquer toutes les leçons <span class="button-arrow">→</span></button></form><p class="beta-gate-footnote">Les 20 premières leçons restent accessibles gratuitement.</p></div></div>';
  const form = document.getElementById("betaUnlockForm");
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const entered = document.getElementById("betaCode").value.trim().toUpperCase();
    if (entered !== BETA_UNLOCK_CODE) {
      document.getElementById("betaCodeError").hidden = false;
      document.getElementById("betaCode").setAttribute("aria-invalid", "true");
      haptic("error");
      return;
    }
    state.betaUnlocked = true;
    saveState();
    haptic("unlock");
    toast("Toutes les leçons sont débloquées !");
    location.hash = lesson ? "#/"+encodeURIComponent(lesson.id) : "#/catalogue";
  });
}

function lessonScreen(id, options = {}) {
  const index = allLessons.findIndex((lesson) => lesson.id === String(id));
  if (index < 0) { homeScreen(); return; }
  const lesson = allLessons[index];
  if (!isLessonUnlocked(lesson.id)) { unlockScreen(lesson.id); return; }
  const content = (window.CONTENT || {})[lesson.id] || '<div class="box"><p>Le contenu de cette leçon sera bientôt disponible.</p></div>';
  const isGuidedModule = String(lesson.module).includes("Bienvenue") || String(lesson.module).includes("Mots de passe et connexion") || String(lesson.module).includes("Messages et gestes essentiels") || String(lesson.module).includes("Photos et partage") || String(lesson.module).includes("Appels et sonnerie") || String(lesson.module).includes("E-mails et documents") || String(lesson.module).includes("Sécurité et prévention des arnaques") || String(lesson.module).includes("Internet et Wi-Fi") || String(lesson.module).includes("Stockage et performances") || String(lesson.module).includes("Mises à jour et nouveau téléphone") || String(lesson.module).includes("Réglages et confort d’utilisation") || String(lesson.module).includes("Carte bancaire et Google Wallet") || String(lesson.module).includes("Connexions Google et autres");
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
  const phone = state.phoneBrand === "samsung" ? "Samsung" : state.phoneBrand === "pixel" ? "Google Pixel" : (state.phoneOther || "Autre Android");
  const plan = state.planChoice === "max" ? "Max (achat à activer)" : "Free";
  appRoot.innerHTML = '<div class="settings-hero"><p class="eyebrow">VOTRE ESPACE</p><h1 class="page-title">Réglages</h1><p class="page-subtitle">Personnalisez Clario et gérez votre espace en toute simplicité.</p></div>' +
    '<div class="settings-section-title">Mon compte</div><section class="settings-card">' +
    '<div class="settings-row"><div class="settings-label"><strong>Mon profil</strong><small>'+escapeHTML(phone)+' · '+plan+'</small></div><button id="editOnboarding" class="settings-action" type="button">Modifier</button></div>' +
    '<div class="settings-row profile-name-row"><label class="settings-label" for="profileFirstName"><strong>Mon prénom</strong><small>La première lettre apparaîtra dans le cercle du profil.</small></label><input id="profileFirstName" class="onboarding-input" type="text" maxlength="40" autocomplete="given-name" placeholder="Votre prénom" value="'+escapeHTML(state.firstName || "")+'"></div>' +
    '<div class="settings-row"><div class="settings-label"><strong>Offre et abonnement</strong><small>Consulter les avantages Free et Max.</small></div><button id="openOffers" class="settings-action" type="button">Voir</button></div></section>' +
    '<div class="settings-section-title">Confort et accessibilité</div><section class="settings-card">' +
    '<div class="settings-row"><div class="settings-label"><strong>Thème sombre</strong><small>Une interface plus douce dans la pénombre.</small></div><button id="themeSwitch" class="switch" type="button" role="switch" aria-checked="'+state.dark+'" aria-label="Activer le thème sombre"><span></span></button></div>' +
    '<div class="settings-row"><div class="settings-label"><strong>Grande police</strong><small>Agrandir le texte des leçons pour mieux le lire.</small></div><button id="textSizeSwitch" class="switch" type="button" role="switch" aria-checked="'+state.largeText+'" aria-label="'+(state.largeText ? "Désactiver la grande police" : "Activer la grande police")+'"><span></span></button></div>' +
    '<div class="settings-row"><div class="settings-label"><strong>Effets sonores</strong><small>Petit son discret lors des pressions.</small></div><button id="soundSwitch" class="switch" type="button" role="switch" aria-checked="'+state.soundEnabled+'" aria-label="Activer les effets sonores"><span></span></button></div>' +
    '<div class="settings-row"><div class="settings-label"><strong>Vibrations haptiques</strong><small>Un léger retour du téléphone aux moments importants (si compatible).</small></div><button id="hapticsSwitch" class="switch" type="button" role="switch" aria-checked="'+state.hapticsEnabled+'" aria-label="Activer les vibrations haptiques"><span></span></button></div>' +
    '</section>' +
    '<div class="settings-section-title">Mes données</div><section class="settings-card">' +
    '<div class="settings-row"><div class="settings-label"><strong>Exporter ma progression</strong><small>Télécharger une copie de vos leçons terminées et préférences.</small></div><button id="exportData" class="settings-action" type="button">Exporter</button></div>' +
    '<div class="settings-row"><div class="settings-label"><strong>Réinitialiser ma progression</strong><small>Effacer les leçons terminées sur cet appareil.</small></div><button id="resetProgress" class="settings-action settings-action-danger" type="button">Réinitialiser</button></div>' +
    '<div class="settings-row"><div class="settings-label"><strong>Effacer toutes mes données</strong><small>Supprimer aussi le profil et les préférences enregistrés sur cet appareil.</small></div><button id="deleteAllData" class="settings-action settings-action-danger" type="button">Tout effacer</button></div></section>' +
    '<div class="settings-section-title">Informations et aide</div><section class="settings-card">' +
    '<button class="settings-link-row" id="openTerms" type="button"><span><strong>Conditions générales de vente (CGV)</strong><small>Prix, achat, rétractation et garanties.</small></span><b>›</b></button>' +
    '<button class="settings-link-row" id="openPrivacy" type="button"><span><strong>Confidentialité et données</strong><small>Comprendre où sont enregistrées vos informations.</small></span><b>›</b></button>' +
    '<div class="settings-row"><div class="settings-label"><strong>À propos de Clario</strong><small>'+allLessons.length+' leçons · Version bêta · Progression conservée sur cet appareil.</small></div></div></section>' +
    '<section class="settings-card settings-logout-card"><div class="settings-logout-copy"><strong>Quitter Clario</strong><small>Revenir à l’écran d’entrée. Votre progression restera enregistrée sur cet appareil.</small></div><button id="logoutBtn" class="settings-logout" type="button">Revenir à l’entrée</button></section>' +
    '<p class="settings-beta-note">Clario est actuellement en version bêta. Les paiements et la création de comptes ne sont pas encore activés.</p>';

  document.getElementById("editOnboarding").addEventListener("click", () => { onboardingScreen(2); });
  document.getElementById("profileFirstName").addEventListener("input", (event) => { state.firstName = event.target.value.slice(0, 40); saveState(); updateProfileInitial(); });
  document.getElementById("openOffers").addEventListener("click", () => { location.hash = "#/offres"; });
  document.getElementById("themeSwitch").addEventListener("click", () => { state.dark = !state.dark; saveState(); setTheme(); settingsScreen(); });
  document.getElementById("textSizeSwitch").addEventListener("click", (event) => {
    state.largeText = !state.largeText;
    saveState();
    setTheme();
    event.currentTarget.setAttribute("aria-checked", String(state.largeText));
    event.currentTarget.setAttribute("aria-label", state.largeText ? "Désactiver la grande police" : "Activer la grande police");
  });
  document.getElementById("soundSwitch").addEventListener("click", () => { state.soundEnabled = !state.soundEnabled; saveState(); settingsScreen(); });
  document.getElementById("hapticsSwitch").addEventListener("click", () => { state.hapticsEnabled = !state.hapticsEnabled; saveState(); settingsScreen(); if (state.hapticsEnabled) haptic("light"); });
  document.getElementById("openTerms").addEventListener("click", () => { location.hash = "#/cgv"; });
  document.getElementById("openPrivacy").addEventListener("click", () => { location.hash = "#/confidentialite"; });
  document.getElementById("exportData").addEventListener("click", () => {
    const payload = { app: "Clario", exportedAt: new Date().toISOString(), data: state };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a"); link.href = url; link.download = "clario-mes-donnees.json"; link.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    toast("Votre copie est prête.");
  });
  document.getElementById("resetProgress").addEventListener("click", () => {
    if (!window.confirm("Effacer toutes les leçons terminées ? Cette action ne peut pas être annulée.")) return;
    state.done = {}; state.lastLesson = null; saveState(); settingsScreen(); toast("Votre progression a été réinitialisée.");
  });
  document.getElementById("deleteAllData").addEventListener("click", () => {
    if (!window.confirm("Effacer toutes les données Clario enregistrées sur cet appareil : progression, profil, préférences et code bêta ? Cette action ne peut pas être annulée.")) return;
    try {
      localStorage.removeItem(STORAGE);
      localStorage.removeItem(LEGACY_DONE);
    } catch {}
    state = loadState();
    onboardingStep = 0;
    setTheme();
    onboardingScreen(0);
  });
  document.getElementById("logoutBtn").addEventListener("click", () => {
    if (!window.confirm("Revenir à l’écran d’entrée de Clario ? Votre progression et vos réglages seront conservés sur cet appareil.")) return;
    state.onboardingCompleted = false; saveState(); onboardingScreen(0);
  });
}

function offersScreen() {
  setActiveTab("");
  const free = state.planChoice !== "max";
  appRoot.innerHTML = '<div class="settings-subpage"><button class="settings-back" id="backSettings" type="button">← Réglages</button><p class="eyebrow">VOTRE FORMULE CLARIO</p><h1 class="page-title">Offre et abonnement</h1><p class="page-subtitle">Choisissez l’accès qui vous convient. Vous pourrez changer d’avis plus tard.</p>' +
    '<div class="offer-card '+(free ? "offer-selected" : "")+'"><div class="offer-card-head"><strong>Free</strong><span class="offer-price">0 €</span></div><p>Pour découvrir Clario gratuitement.</p><ul><li>20 leçons gratuites</li><li>Publicités prévues après la bêta</li><li>Progression enregistrée sur cet appareil</li></ul><button id="chooseFree" class="settings-action" type="button">'+(free ? "Formule actuelle" : "Choisir Free")+'</button></div>' +
    '<div class="offer-card offer-max '+(!free ? "offer-selected" : "")+'"><div class="offer-card-head"><strong>Max</strong><span class="offer-price">4 € <small>une seule fois</small></span></div><p>Pour accéder à toute la bibliothèque.</p><ul><li>Toutes les leçons</li><li>Sans publicité</li><li>Un seul paiement, pas de renouvellement</li></ul><button id="chooseMax" class="primary-btn offer-buy" type="button">Max bientôt disponible</button></div>' +
    '<p class="offer-beta-note">Important : le paiement Google Play n’est pas encore connecté dans cette bêta. Le choix de Max ne déclenche aucun paiement et ne débloque pas les leçons payantes. Le prix prévu est un achat unique de 4 €, pas un abonnement récurrent.</p></div>';
  document.getElementById("backSettings").addEventListener("click", () => { location.hash = "#/reglages"; });
  document.getElementById("chooseFree").addEventListener("click", () => { state.planChoice = "free"; saveState(); offersScreen(); toast("Formule Free sélectionnée."); });
  document.getElementById("chooseMax").addEventListener("click", () => toast("L’achat Max sera activé après l’intégration de Google Play."));
}

function legalScreen(kind) {
  setActiveTab("");
  const privacy = kind === "privacy";
  if (privacy) {
    appRoot.innerHTML = '<div class="settings-subpage"><button class="settings-back" id="legalBack" type="button">← Réglages</button><p class="eyebrow">INFORMATIONS</p><h1 class="page-title">Confidentialité et données</h1><p class="page-subtitle">Voici comment fonctionne cette version bêta de Clario.</p><article class="legal-document"><h2>Enregistrement sur cet appareil</h2><p>Votre progression, vos préférences et les réponses facultatives du profil sont enregistrées dans le stockage local de votre navigateur sur cet appareil. Vous pouvez exporter vos données ou demander leur effacement depuis les réglages.</p><h2>Polices de caractères</h2><p>Lorsque vous êtes connecté à Internet, Clario demande les polices DM Sans et Manrope au service Google Fonts. Cette requête technique est adressée à Google. Hors connexion, le téléphone utilise des polices déjà disponibles sur l’appareil.</p><h2>Pas de compte en ligne dans la bêta</h2><p>Cette version ne propose pas encore de création de compte ni de synchronisation entre plusieurs appareils. Le bouton « Revenir à l’entrée » vous ramène à l’écran d’entrée sans effacer vos données locales. Il ne ferme pas de session en ligne : aucun compte utilisateur n’est encore proposé dans cette bêta.</p><h2>Effacer vos informations</h2><p>Vous pouvez réinitialiser votre progression depuis les réglages. Pour supprimer également les préférences et le profil, effacez les données du site Clario dans les réglages du navigateur. Une future version devra proposer une politique de confidentialité complète avant toute collecte supplémentaire.</p><h2>Publicités et paiements</h2><p>Les publicités et les paiements Google Play ne sont pas activés dans cette bêta.</p><p class="legal-draft-warning">Information bêta : cette page décrit le fonctionnement actuel de l’application et ne remplace pas une politique de confidentialité validée juridiquement.</p></article></div>';
  } else {
    appRoot.innerHTML = '<div class="settings-subpage"><button class="settings-back" id="legalBack" type="button">← Réglages</button><p class="eyebrow">DOCUMENT CONTRACTUEL — PROJET</p><h1 class="page-title">Conditions générales de vente</h1><p class="page-subtitle">Projet de CGV pour la future offre Clario Max.</p><article class="legal-document"><p class="legal-draft-warning"><strong>Version bêta — CGV non définitives.</strong> Aucun achat n’est actuellement proposé dans cette version. Avant l’ouverture des paiements, l’éditeur devra compléter les mentions entre crochets, faire vérifier ce document et afficher les conditions finales avant toute commande.</p><h2>1. Éditeur et contact</h2><p>Éditeur : [nom ou dénomination légale de l’éditeur]. Adresse : [adresse postale complète]. E-mail : [adresse de contact]. Identifiant légal (SIREN/SIRET, le cas échéant) : [à compléter]. Hébergeur : [nom et coordonnées de l’hébergeur].</p><h2>2. Objet du service</h2><p>Clario est une application pédagogique destinée à aider les utilisateurs à mieux utiliser un téléphone Android, grâce à des leçons et des explications guidées. Les présentes conditions encadreront les achats proposés dans l’application.</p><h2>3. Offres et prix prévus</h2><p>Free : accès gratuit à 20 leçons. Des publicités pourront être ajoutées ultérieurement, après information des utilisateurs.</p><p>Max : prix envisagé de 4 € TTC, payé une seule fois, pour accéder à toutes les leçons et utiliser Clario sans publicité. Il ne s’agit pas d’un abonnement récurrent : aucun renouvellement automatique n’est prévu dans le modèle actuel. Le prix et les caractéristiques définitifs seront confirmés avant l’achat.</p><h2>4. Commande et paiement</h2><p>Dans la future application Android, le paiement sera proposé via Google Play. La commande ne sera validée qu’après confirmation par le système de paiement. La simple sélection de Max dans la bêta ne constitue pas un achat et ne donne pas droit à l’accès complet.</p><h2>5. Accès au contenu numérique</h2><p>Après confirmation de l’achat, l’accès Max sera activé sur le compte ou l’appareil prévu par les conditions de Google Play. L’utilisateur devra disposer d’un appareil Android compatible et d’une connexion internet pour les fonctions qui le nécessitent. Les fonctionnalités disponibles pourront évoluer, sans supprimer les droits légaux du consommateur.</p><h2>6. Droit de rétractation</h2><p>Pour un achat à distance, le consommateur bénéficie en principe d’un délai légal de 14 jours, sous réserve des exceptions prévues par la loi. Pour un contenu numérique fourni sans support matériel, une exception peut s’appliquer uniquement si les conditions légales sont réunies, notamment le consentement exprès préalable au commencement de l’exécution et la reconnaissance expresse de la perte du droit de rétractation. Les modalités précises seront présentées avant tout achat. Lorsque la réglementation l’exige pour un contrat conclu en ligne, une fonctionnalité gratuite, visible et facilement accessible permettant d’exercer la rétractation devra également être proposée dans l’application ou l’interface de vente.</p><h2>7. Garanties légales</h2><p>Les garanties légales applicables aux contenus et services numériques restent dues conformément au droit de la consommation. Aucune clause des présentes conditions ne vise à limiter les droits impératifs du consommateur.</p><h2>8. Assistance et réclamations</h2><p>Contact : [adresse e-mail de support à compléter]. Les modalités de traitement des réclamations et les coordonnées du médiateur de la consommation compétent devront être ajoutées avant la commercialisation.</p><h2>9. Données personnelles</h2><p>Les informations relatives aux données personnelles seront détaillées dans une politique de confidentialité distincte, accessible avant tout achat et avant toute collecte concernée.</p><h2>10. Droit applicable et litiges</h2><p>Les présentes conditions seront soumises au droit français, sous réserve des règles impératives protégeant les consommateurs. Le consommateur pourra recourir gratuitement à un médiateur de la consommation après une réclamation préalable, selon les modalités qui seront indiquées ici.</p><p class="legal-draft-warning">À compléter avant publication : identité juridique, adresse, contact, hébergeur, médiateur, politique de confidentialité, modalités définitives de paiement et de rétractation. Ce projet ne doit pas être présenté comme des CGV finalisées.</p></article></div>';
  }
  document.getElementById("legalBack").addEventListener("click", () => { location.hash = "#/reglages"; });
}

let onboardingStep = 0;
function onboardingScreen(step = 0) {
  onboardingStep = Math.max(0, Math.min(5, step));
  document.body.classList.add("onboarding-active");
  document.querySelector(".bottom-nav").hidden = true;
  document.querySelector(".topbar").hidden = true;
  const progress = Math.round(onboardingStep / 5 * 100);
  let content = "";
  if (onboardingStep === 0) {
    content = '<div class="onboarding-hero-art" aria-hidden="true"><div class="onboarding-phone"><span class="onboarding-phone-camera"></span><span class="onboarding-phone-screen"><i></i><i></i><i></i><b>✓</b></span></div><span class="onboarding-spark onboarding-spark-one">✦</span><span class="onboarding-spark onboarding-spark-two">✧</span></div><p class="eyebrow">LE NUMÉRIQUE EN TOUTE SIMPLICITÉ</p><h1 class="onboarding-title">Bienvenue sur <em>Clario.</em></h1><p class="onboarding-description">Apprenez à utiliser votre téléphone Android, à votre rythme, avec des explications simples et des étapes faciles à suivre.</p><label class="onboarding-field-label" for="firstName">Comment vous appelez-vous ? <span>(facultatif)</span></label><input id="firstName" class="onboarding-input" type="text" maxlength="40" autocomplete="given-name" placeholder="Votre prénom" value="'+escapeHTML(state.firstName || "")+'"><button class="onboarding-primary" type="button" data-onboard-next>Commencer <span>→</span></button><p class="onboarding-footnote">Quelques questions facultatives pour mieux préparer Clario.</p><button class="onboarding-skip" type="button" data-onboard-skip>Passer et découvrir Clario</button>';
  } else if (onboardingStep === 1) {
    const free = state.planChoice === "free", max = state.planChoice === "max";
    content = '<p class="eyebrow">CHOISISSEZ VOTRE FORMULE</p><h1 class="onboarding-title">Comment souhaitez-vous utiliser Clario ?</h1><p class="onboarding-description">Vous pourrez retrouver votre choix dans les réglages.</p><div class="plan-choice-grid"><button class="plan-choice-card '+(free?"selected":"")+'" type="button" data-plan="free" aria-pressed="'+free+'"><span class="plan-choice-top"><strong>Free</strong><span class="plan-choice-radio">'+(free?"✓":"")+'</span></span><strong class="plan-price">0 €</strong><span class="plan-feature">20 leçons gratuites</span><span class="plan-feature">Publicités prévues après la bêta</span><span class="plan-feature">Progression enregistrée sur cet appareil</span></button><button class="plan-choice-card plan-choice-max '+(max?"selected":"")+'" type="button" data-plan="max" aria-pressed="'+max+'"><span class="plan-choice-top"><strong>Max</strong><span class="plan-choice-radio">'+(max?"✓":"")+'</span></span><strong class="plan-price">4 € <small>prix prévu, une seule fois</small></strong><span class="plan-feature">Toutes les leçons après achat vérifié</span><span class="plan-feature">Sans publicité</span><span class="plan-feature">Aucun abonnement</span><span class="plan-recommended">ACCÈS COMPLET</span></button></div>'+(max?'<div class="onboarding-notice"><strong>Max sera bientôt disponible.</strong><p>Le paiement sécurisé Google Play sera activé dans la version Android publiée. Cette version web ne peut pas encaisser le paiement : votre accès restera gratuit jusqu’à la validation d’un achat réel.</p></div>':(free?'<p class="onboarding-inline-note">Vous pourrez passer à Max plus tard, si vous le souhaitez.</p>':'<p class="onboarding-inline-note">Sélectionnez une formule pour continuer.</p>'))+'<button class="onboarding-primary" type="button" data-onboard-next '+(!state.planChoice?"disabled":"")+'>Continuer <span>→</span></button>';
  } else if (onboardingStep === 2) {
    const opts=[["samsung","Samsung","▣"],["pixel","Google Pixel","◇"],["xiaomi","Xiaomi","◈"],["other","Autre téléphone Android","＋"]];
    content='<p class="eyebrow">PERSONNALISATION · 1/3</p><h1 class="onboarding-title">Quel téléphone utilisez-vous ?</h1><p class="onboarding-description">Les menus peuvent changer selon la marque. Cette réponse nous aidera à mieux préparer les prochaines explications.</p><div class="onboarding-options">'+opts.map(([v,l,s])=>'<button class="onboarding-option '+(state.phoneBrand===v?"selected":"")+'" type="button" data-phone="'+v+'" aria-pressed="'+(state.phoneBrand===v)+'"><span class="option-symbol">'+s+'</span><strong>'+l+'</strong><span class="option-check">'+(state.phoneBrand===v?"✓":"›")+'</span></button>').join("")+'</div>'+(state.phoneBrand==="other"?'<label class="onboarding-field-label" for="phoneOther">Quelle est la marque ? <span>(facultatif)</span></label><input id="phoneOther" class="onboarding-input" type="text" maxlength="40" placeholder="Xiaomi, Motorola, Oppo…" value="'+escapeHTML(state.phoneOther)+'">':'')+'<button class="onboarding-primary" type="button" data-onboard-next '+(!state.phoneBrand?"disabled":"")+'>Continuer <span>→</span></button>';
  } else if (onboardingStep === 3) {
    const ages=[["13-17","13 à 17 ans"],["18-24","18 à 24 ans"],["25-34","25 à 34 ans"],["35-49","35 à 49 ans"],["50-64","50 à 64 ans"],["65+","65 ans et plus"],["skip","Je préfère ne pas répondre"]];
    content='<p class="eyebrow">PERSONNALISATION · 2/3</p><h1 class="onboarding-title">Dans quelle tranche d’âge êtes-vous ?</h1><p class="onboarding-description">Cette réponse est facultative. Vous pouvez passer cette étape sans bloquer votre parcours.</p><div class="onboarding-age-grid">'+ages.map(([v,l])=>'<button class="onboarding-age-option '+(state.ageRange===v?"selected":"")+'" type="button" data-age="'+v+'" aria-pressed="'+(state.ageRange===v)+'">'+l+(state.ageRange===v?' <span>✓</span>':'')+'</button>').join("")+'</div><button class="onboarding-primary" type="button" data-onboard-next>Continuer <span>→</span></button>';
  } else if (onboardingStep === 4) {
    const goals=[["learn","Apprendre à mieux utiliser mon téléphone"],["autonomy","Être plus autonome au quotidien"],["messages","Envoyer des messages, des photos et appeler"],["apps","Mieux utiliser les applications et Internet"],["security","Faire mes démarches en ligne en sécurité"],["help","Aider un proche à utiliser son téléphone"],["discover","Découvrir les fonctions de mon Android"]];
    content='<p class="eyebrow">PERSONNALISATION · 3/3</p><h1 class="onboarding-title">Pourquoi souhaitez-vous utiliser Clario ?</h1><p class="onboarding-description">Cochez toutes les réponses qui vous correspondent. Vous pouvez en choisir plusieurs.</p><div class="onboarding-motivation-list">'+goals.map(([v,l])=>'<label class="onboarding-motivation-option '+(state.motivations.includes(v)?"selected":"")+'"><input type="checkbox" data-motivation="'+v+'" '+(state.motivations.includes(v)?"checked":"")+'><span class="onboarding-motivation-check" aria-hidden="true">'+(state.motivations.includes(v)?"✓":"")+'</span><span>'+l+'</span></label>').join("")+'</div><button class="onboarding-primary" type="button" data-onboard-next>Terminer <span>→</span></button>';
  } else {
    const phone=state.phoneBrand==="samsung"?"Samsung":state.phoneBrand==="pixel"?"Google Pixel":(state.phoneOther.trim()||"Autre Android");
    const plan=state.planChoice==="max"?"Max (achat à activer sur Google Play)":"Free";
    const goalNames={learn:"Apprendre à mieux utiliser mon téléphone",autonomy:"Être plus autonome au quotidien",messages:"Envoyer des messages, des photos et appeler",apps:"Mieux utiliser les applications et Internet",security:"Faire mes démarches en ligne en sécurité",help:"Aider un proche à utiliser son téléphone",discover:"Découvrir les fonctions de mon Android"};
    const goalsSummary=state.motivations.map((id)=>goalNames[id]).filter(Boolean).join(" · ") || "Non renseigné";
    content='<div class="onboarding-complete-icon">✓</div><p class="eyebrow">VOTRE ESPACE EST PRÊT</p><h1 class="onboarding-title">Tout est prêt !</h1><p class="onboarding-description">Clario va maintenant vous accompagner, une étape à la fois.</p><div class="onboarding-summary"><div><span>Téléphone</span><strong>'+escapeHTML(phone)+'</strong></div><div><span>Formule choisie</span><strong>'+escapeHTML(plan)+'</strong></div><div><span>Vos objectifs</span><strong>'+escapeHTML(goalsSummary)+'</strong></div></div>'+(state.planChoice==="max"?'<p class="onboarding-inline-note">Votre choix Max est enregistré, mais les fonctions payantes ne seront activées qu’après un achat Google Play vérifié.</p>':'')+'<button class="onboarding-primary" type="button" data-onboard-finish>Découvrir Clario <span>→</span></button>';
  }
  appRoot.innerHTML='<section class="onboarding-screen"><div class="onboarding-progress-wrap"><div class="onboarding-brand"><span class="onboarding-brand-mark">'+CLARIO_LOGO_MARK+'</span><strong>Clario</strong></div>'+(onboardingStep>0&&onboardingStep<5?'<span class="onboarding-step-label">ÉTAPE '+onboardingStep+' SUR 5</span>':'')+'<div class="onboarding-progress"><span style="width:'+progress+'%"></span></div></div><div class="onboarding-content">'+content+'</div>'+(onboardingStep>0&&onboardingStep<5?'<button class="onboarding-back" type="button" data-onboard-back>← Retour</button>':'')+'<p class="onboarding-privacy">Vos réponses sont enregistrées sur cet appareil. Aucune date de naissance exacte n’est demandée.</p></section>';
  const firstNameInput = appRoot.querySelector("#firstName");
  if (firstNameInput) firstNameInput.addEventListener("input", () => { state.firstName = firstNameInput.value.slice(0, 40); saveState(); updateProfileInitial(); });
  const skip=appRoot.querySelector("[data-onboard-skip]");
  if(skip) skip.addEventListener("click",()=>{const nameField=appRoot.querySelector("#firstName");if(nameField)state.firstName=nameField.value.trim().slice(0,40);if(!state.planChoice)state.planChoice="free";state.onboardingCompleted=true;saveState();document.body.classList.remove("onboarding-active");document.querySelector(".topbar").hidden=false;document.querySelector(".bottom-nav").hidden=false;location.hash="#/";homeScreen();});
  const next=appRoot.querySelector("[data-onboard-next]");
  if(next) next.addEventListener("click",()=>{const nameField=appRoot.querySelector("#firstName");if(nameField)state.firstName=nameField.value.trim().slice(0,40);const inp=document.getElementById("phoneOther");if(inp)state.phoneOther=inp.value.trim();if(onboardingStep===3&&!state.ageRange)state.ageRange="skip";if((onboardingStep===1&&!state.planChoice)||(onboardingStep===2&&!state.phoneBrand))return;saveState();onboardingScreen(onboardingStep+1);});
  appRoot.querySelectorAll("[data-plan]").forEach(b=>b.addEventListener("click",()=>{state.planChoice=b.dataset.plan;saveState();onboardingScreen(1);}));
  appRoot.querySelectorAll("[data-phone]").forEach(b=>b.addEventListener("click",()=>{state.phoneBrand=b.dataset.phone;saveState();onboardingScreen(2);}));
  appRoot.querySelectorAll("[data-age]").forEach(b=>b.addEventListener("click",()=>{state.ageRange=b.dataset.age;saveState();onboardingScreen(3);}));
  appRoot.querySelectorAll("[data-motivation]").forEach(input=>input.addEventListener("change",()=>{const value=input.dataset.motivation;if(input.checked){if(!state.motivations.includes(value))state.motivations.push(value);}else{state.motivations=state.motivations.filter(item=>item!==value);}saveState();const label=input.closest(".onboarding-motivation-option");if(label){label.classList.toggle("selected",input.checked);const check=label.querySelector(".onboarding-motivation-check");if(check)check.textContent=input.checked?"✓":"";}}));
  const back=appRoot.querySelector("[data-onboard-back]");
  if(back)back.addEventListener("click",()=>{const inp=document.getElementById("phoneOther");if(inp)state.phoneOther=inp.value.trim();saveState();onboardingScreen(onboardingStep-1);});
  const finish=appRoot.querySelector("[data-onboard-finish]");
  if(finish)finish.addEventListener("click",()=>{state.onboardingCompleted=true;saveState();document.body.classList.remove("onboarding-active");document.querySelector(".topbar").hidden=false;document.querySelector(".bottom-nav").hidden=false;location.hash="#/";homeScreen();});
}

function renderRoute() {
  if (!state.onboardingCompleted) { onboardingScreen(onboardingStep); return; }
  document.body.classList.remove("onboarding-active");
  document.querySelector(".topbar").hidden = false;
  document.querySelector(".bottom-nav").hidden = false;
  const hashValue = location.hash.replace(/^#\/?/, "");
  const [rawPath, rawQuery = ""] = hashValue.split("?");
  let raw = "";
  try {
    raw = decodeURIComponent(rawPath);
  } catch {
    location.hash = "#/";
    homeScreen();
    toast("Cette adresse n’est pas reconnue. Retour à l’accueil.");
    return;
  }
  if (!raw) { homeScreen(); return; }
  if (raw === "catalogue") { catalogueScreen(); return; }
  if (raw === "progression") { progressionScreen(); return; }
  if (raw === "reglages") { settingsScreen(); return; }
  if (raw === "offres") { offersScreen(); return; }
  if (raw === "cgv") { legalScreen("terms"); return; }
  if (raw === "confidentialite") { legalScreen("privacy"); return; }
  if (raw === "deblocage") { const params = new URLSearchParams(rawQuery); unlockScreen(params.get("id") || ""); return; }
  const params = new URLSearchParams(rawQuery);
  lessonScreen(raw, { start: params.get("start") === "1", step: params.get("step") || 0 });
}

let lastRouteInfo = null;
function routeInfoFromHash(hash) {
  const value = String(hash || "").replace(/^#\/?/, "");
  const [path = "", query = ""] = value.split("?");
  const params = new URLSearchParams(query);
  const step = params.has("step") ? Number(params.get("step")) : null;
  return { path: path.split("/")[0], step: Number.isFinite(step) ? step : null };
}
function route() {
  const nextInfo = routeInfoFromHash(location.hash);
  let direction = "forward";
  if (lastRouteInfo && lastRouteInfo.path === nextInfo.path &&
      lastRouteInfo.step !== null && nextInfo.step !== null) {
    direction = nextInfo.step < lastRouteInfo.step ? "back" : "forward";
  }
  document.documentElement.dataset.routeDirection = direction;

  // Animate only the content area. The bottom navigation stays outside
  // the animated layer so it never fades, gets captured, or shifts.
  renderRoute();
  appRoot.classList.remove("route-enter");
  if (state.motion !== "none") {
    void appRoot.offsetWidth;
    appRoot.classList.add("route-enter");
    window.clearTimeout(route.animationTimer);
    route.animationTimer = window.setTimeout(() => {
      appRoot.classList.remove("route-enter");
    }, state.motion === "reduced" ? 170 : 340);
  }
  lastRouteInfo = nextInfo;
}
document.getElementById("profileBtn").addEventListener("click", () => { location.hash = "#/reglages"; });
document.querySelectorAll(".nav-icon[data-icon]").forEach((element) => { element.innerHTML = icon(element.dataset.icon); });
window.addEventListener("hashchange", route);
setTheme();
updateProfileInitial();
bindGlobalButtonFeedback();
route();
if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => navigator.serviceWorker.register("sw.js").catch(() => {}));
}