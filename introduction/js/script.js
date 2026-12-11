const phrases = [
  "BS Computer Science Student",
  "Cyber Security and Forensics",
  "Lifelong Learner"
];
const typedEl = document.getElementById("typed");
let phraseIndex = 0;
let charIndex = 0;
let deleting = false;

const typeLoop = () => {
  const current = phrases[phraseIndex];
  charIndex += deleting ? -1 : 1;
  typedEl.textContent = current.slice(0, charIndex);

  let delay = deleting ? 40 : 80;
  if (!deleting && charIndex === current.length) {
    deleting = true;
    delay = 1500;
  } else if (deleting && charIndex === 0) {
    deleting = false;
    phraseIndex = (phraseIndex + 1) % phrases.length;
    delay = 400;
  }
  setTimeout(typeLoop, delay);
};

if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
  typedEl.textContent = phrases[0];
} else {
  typeLoop();
}

const copyBtn = document.getElementById("copy-email");
const copyStatus = document.getElementById("copy-status");
const emailText = document.getElementById("email").textContent;
let copyTimer;

const showCopyStatus = (message) => {
  copyStatus.textContent = message;
  clearTimeout(copyTimer);
  copyTimer = setTimeout(() => { copyStatus.textContent = ""; }, 2500);
};

copyBtn.addEventListener("click", () => {
  const copied = navigator.clipboard
    ? navigator.clipboard.writeText(emailText)
    : Promise.reject();

  copied
    .then(() => showCopyStatus("Copied to clipboard!"))
    .catch(() => showCopyStatus("Could not copy. Please copy it manually."));
});

const toTop = document.getElementById("back-to-top");

window.addEventListener("scroll", () => {
  toTop.classList.toggle("show", window.scrollY > 300);
});

toTop.addEventListener("click", () => {
  window.scrollTo({ top: 0, behavior: "smooth" });
});

const navLinks = document.querySelectorAll(".nav-list a");

const observer = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (!entry.isIntersecting) return;
    navLinks.forEach((link) => {
      link.classList.toggle("active", link.getAttribute("href") === `#${entry.target.id}`);
    });
  });
}, { rootMargin: "-40% 0px -55% 0px" });

document.querySelectorAll("main section[id]").forEach((section) => observer.observe(section));

document.getElementById("year").textContent = new Date().getFullYear();

const CERT_DIR = "../certificates/";

const certificates = [
  { title: "Programming Foundations Databases", category: "Databases", file: "Programming Foundations Databases.pdf" },
  { title: "CompTIA Security+ (SY0-701) Cert Prep by Infosec", category: "Security", file: "CompTIA Security+ (SY0-701) Cert Prep by Infosec.pdf" },
  { title: "Database Foundations Data Structures", category: "Databases", file: "Database Foundations Data Structures.pdf" },
  { title: "CSS Fundamentals Unlock the Power of Web Styling", category: "Web", file: "CSS Fundamentals Unlock the Power of Web Styling.pdf" },
  { title: "CSS Combining Grid and Flexbox", category: "Web", file: "CSS Combining Grid and Flexbox.pdf" },
  { title: "Relational Databases Essential Training", category: "Databases", file: "Relational Databases Essential Training.pdf" },
  { title: "Database Design Fundamentals", category: "Databases", file: "Database Design Fundamentals.pdf" },
  { title: "Java Foundations Professional Certificate by JetBrains", category: "Programming", file: "Java Foundations Professional Certificate by JetBrains.pdf" },
  { title: "CompTIA A+ Core 1 (220-1201) Cert Prep", category: "IT", file: "CompTIA A+ Core 1 (220-1201) Cert Prep.pdf" },
  { title: "Working Smarter with Microsoft 365", category: "IT", file: "Working Smarter with Microsoft 365.pdf" }
];

const viewer = document.getElementById("cert-viewer");

if (viewer) {
  const tabsEl = document.getElementById("cv-tabs");
  const searchEl = document.getElementById("cv-search");
  const listEl = document.getElementById("cv-list");
  const titleEl = document.getElementById("cv-title");
  const metaEl = document.getElementById("cv-meta");
  const frameEl = document.getElementById("cv-frame");
  const openEl = document.getElementById("cv-open");
  const verifyEl = document.getElementById("cv-verify");
  const statusEl = document.getElementById("cv-status");

  const categories = ["All", ...new Set(certificates.map((c) => c.category))];
  let activeCategory = "All";
  let query = "";
  let visible = [];
  let selected = 0;
  let frameTimer;

  const pad = (n) => String(n).padStart(2, "0");

  const countIn = (name) =>
    name === "All"
      ? certificates.length
      : certificates.filter((c) => c.category === name).length;

  const updateStatus = () => {
    const position = visible.length ? selected + 1 : 0;
    let text = `$ ${position}/${visible.length} shown | ${certificates.length} total | filter: ${activeCategory}`;
    if (query.trim()) text += ` | search: "${query.trim()}"`;
    statusEl.textContent = `${text} | ↑ ↓ to browse`;
  };

  const clearPreview = () => {
    clearTimeout(frameTimer);
    listEl.removeAttribute("aria-activedescendant");
    titleEl.textContent = "No certificate selected";
    metaEl.textContent = "";
    frameEl.removeAttribute("src");
    frameEl.hidden = true;
    openEl.hidden = true;
    verifyEl.hidden = true;
  };

  const keepRowInView = (row) => {
    const top = row.offsetTop;
    const bottom = top + row.offsetHeight;
    if (top < listEl.scrollTop) {
      listEl.scrollTop = top;
    } else if (bottom > listEl.scrollTop + listEl.clientHeight) {
      listEl.scrollTop = bottom - listEl.clientHeight;
    }
  };

  const showSelected = () => {
    updateStatus();

    const cert = visible[selected];
    if (!cert) {
      clearPreview();
      return;
    }

    Array.from(listEl.children).forEach((row, i) => {
      row.setAttribute("aria-selected", String(i === selected));
    });
    const row = listEl.children[selected];
    listEl.setAttribute("aria-activedescendant", row.id);
    keepRowInView(row);

    titleEl.textContent = cert.title;
    metaEl.textContent = `category: ${cert.category} | type: PDF`;

    const url = encodeURI(CERT_DIR + cert.file);
    openEl.href = url;
    openEl.hidden = false;

    verifyEl.hidden = !cert.verify;
    if (cert.verify) verifyEl.href = cert.verify;

    const src = `${url}#toolbar=0&navpanes=0&view=FitH`;
    frameEl.hidden = false;
    clearTimeout(frameTimer);
    frameTimer = setTimeout(() => {
      if (frameEl.getAttribute("src") !== src) frameEl.src = src;
    }, 150);
  };

  const renderList = () => {
    listEl.textContent = "";

    if (!visible.length) {
      const empty = document.createElement("li");
      empty.className = "cv-empty";
      empty.setAttribute("role", "presentation");
      empty.textContent = "No certificates match.";
      listEl.appendChild(empty);
      return;
    }

    visible.forEach((cert, i) => {
      const row = document.createElement("li");
      row.id = `cv-item-${i}`;
      row.title = cert.title;
      row.setAttribute("role", "option");

      const num = document.createElement("span");
      num.className = "cv-num";
      num.textContent = pad(certificates.indexOf(cert) + 1);

      row.append(num, cert.title);
      row.addEventListener("click", () => {
        selected = i;
        showSelected();
        listEl.focus();
      });
      listEl.appendChild(row);
    });
  };

  const applyFilter = () => {
    const q = query.trim().toLowerCase();
    const current = visible[selected];

    visible = certificates.filter((c) =>
      (activeCategory === "All" || c.category === activeCategory) &&
      (c.title.toLowerCase().includes(q) || c.category.toLowerCase().includes(q))
    );

    selected = Math.max(0, visible.indexOf(current));
    renderList();
    showSelected();
  };

  const move = (step) => {
    if (!visible.length) return;
    selected = Math.min(Math.max(selected + step, 0), visible.length - 1);
    showSelected();
  };

  categories.forEach((name) => {
    const tab = document.createElement("button");
    tab.type = "button";
    tab.className = "tab";
    tab.textContent = `${name} (${countIn(name)})`;
    tab.setAttribute("aria-pressed", String(name === activeCategory));
    tab.addEventListener("click", () => {
      activeCategory = name;
      tabsEl.querySelectorAll(".tab").forEach((t) => t.setAttribute("aria-pressed", String(t === tab)));
      applyFilter();
    });
    tabsEl.appendChild(tab);
  });

  searchEl.addEventListener("input", () => {
    query = searchEl.value;
    applyFilter();
  });

  viewer.addEventListener("keydown", (e) => {
    const inList = e.target === listEl;
    const inSearch = e.target === searchEl;
    if (!inList && !inSearch) return;

    if (e.key === "ArrowDown") {
      move(1);
    } else if (e.key === "ArrowUp") {
      move(-1);
    } else if (inList && e.key === "Home") {
      move(-visible.length);
    } else if (inList && e.key === "End") {
      move(visible.length);
    } else if (inSearch && e.key === "Escape") {
      searchEl.value = "";
      query = "";
      applyFilter();
    } else {
      return;
    }
    e.preventDefault();
  });

  applyFilter();
}
