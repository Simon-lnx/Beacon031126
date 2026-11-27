const dict = {
  ky: {
    title: "Beacon",
    geo: "Кыргызстандын географиясы",
    bio: "Биология",
    math: "Математика",
    geom: "Геометрия",
    soon: "Жакында",
    toast: "Бул бөлүм даярдалып жатат"
  },
  ru: {
    title: "Beacon",
    geo: "География Кыргызстана",
    bio: "Биология",
    math: "Математика",
    geom: "Геометрия",
    soon: "Скоро",
    toast: "Этот раздел в разработке"
  }
};

const langButtons = document.querySelectorAll(".lang button");
const toast = document.getElementById("toast");
let currentLang = "ky";
let toastTimer;

function setLang(lang) {
  if (!dict[lang]) lang = "ky";
  currentLang = lang;
  document.documentElement.lang = lang;
  document.title = dict[lang].title;

  document.querySelectorAll("[data-i18n]").forEach(el => {
    el.textContent = dict[lang][el.dataset.i18n];
  });

  document.querySelectorAll("[data-i18n-label]").forEach(el => {
    el.setAttribute("aria-label", dict[lang][el.dataset.i18nLabel]);
  });

  langButtons.forEach(b => b.classList.toggle("active", b.dataset.lang === lang));

  try { localStorage.setItem("lang", lang); } catch (e) {}
}

function showToast() {
  toast.textContent = dict[currentLang].toast;
  toast.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove("show"), 2000);
}

langButtons.forEach(b => b.addEventListener("click", () => setLang(b.dataset.lang)));

// плитки «в разработке»: тряска и подсказка
document.querySelectorAll(".tile--soon").forEach(tile => {
  tile.addEventListener("click", () => {
    tile.classList.remove("shake");
    void tile.offsetWidth; // перезапуск анимации
    tile.classList.add("shake");
    showToast();
  });
  tile.addEventListener("animationend", () => tile.classList.remove("shake"));
});

let saved = "ky";
try { saved = localStorage.getItem("lang") || "ky"; } catch (e) {}
setLang(saved);