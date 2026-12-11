// ===== 1. Typing effect in the hero section =====
// phrases: the texts to type. charIndex: letters showing now. deleting: typing or erasing.
const phrases = [
  "BS Computer Science Student",
  "Cyber Security and Forensics",
  "Lifelong Learner"
];
const typedEl = document.getElementById("typed");
let phraseIndex = 0;
let charIndex = 0;
let deleting = false;

// Adds or removes one letter, then schedules itself again with setTimeout
function typeLoop() {
  const current = phrases[phraseIndex];

  if (deleting) {
    charIndex--;
  } else {
    charIndex++;
  }
  typedEl.textContent = current.slice(0, charIndex);

  let delay = deleting ? 40 : 80;

  if (!deleting && charIndex === current.length) {
    delay = 1500;          // pause when the phrase is complete
    deleting = true;
  } else if (deleting && charIndex === 0) {
    deleting = false;
    phraseIndex = (phraseIndex + 1) % phrases.length;
    delay = 400;
  }
  setTimeout(typeLoop, delay);
}

// Skip the animation if the user prefers reduced motion
if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
  typedEl.textContent = phrases[0];
} else {
  typeLoop();
}

// ===== 2. Copy email button (with feedback message) =====
const copyBtn = document.getElementById("copy-email");
const copyStatus = document.getElementById("copy-status");
const emailText = document.getElementById("email").textContent;
let copyTimer;

copyBtn.addEventListener("click", function () {
  // writeText returns a Promise; if the Clipboard API is missing, go straight to the error message
  const copied = navigator.clipboard
    ? navigator.clipboard.writeText(emailText)
    : Promise.reject();

  copied
    .then(function () {
      copyStatus.textContent = "Copied to clipboard!";
    })
    .catch(function () {
      copyStatus.textContent = "Could not copy. Please copy it manually.";
    });

  // Clear the message after 2.5 seconds (the old timer is cancelled first)
  clearTimeout(copyTimer);
  copyTimer = setTimeout(function () {
    copyStatus.textContent = "";
  }, 2500);
});

// ===== 3. Back-to-top button (shows after scrolling) =====
const toTop = document.getElementById("back-to-top");

window.addEventListener("scroll", function () {
  toTop.classList.toggle("show", window.scrollY > 300);
});

toTop.addEventListener("click", function () {
  window.scrollTo({ top: 0, behavior: "smooth" });
});

// ===== 4. Highlight the nav link of the section being viewed =====
const sections = document.querySelectorAll("main section[id]");
const navLinks = document.querySelectorAll(".nav-list a");

// Fires when a section enters the middle band of the screen (set by rootMargin)
const observer = new IntersectionObserver(function (entries) {
  entries.forEach(function (entry) {
    if (entry.isIntersecting) {
      navLinks.forEach(function (link) {
        link.classList.toggle("active", link.getAttribute("href") === "#" + entry.target.id);
      });
    }
  });
}, { rootMargin: "-40% 0px -55% 0px" });

sections.forEach(function (section) {
  observer.observe(section);
});

// ===== 5. Auto-update the footer year =====
document.getElementById("year").textContent = new Date().getFullYear();

// ===== 6. Certificate viewer (master-detail split pane) =====
// PDFs live in the certificates folder next to the folder that holds index.html
const CERT_DIR = "../certificates/";

// TO ADD A CERTIFICATE: add one line here.
//   title:    name shown in the list and preview
//   category: used for the tabs (a new category creates a new tab automatically)
//   file:     PDF file name inside the certificates folder
//   verify:   OPTIONAL link to an online verification page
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
  // Elements of the viewer
  const tabsEl = document.getElementById("cv-tabs");
  const searchEl = document.getElementById("cv-search");
  const listEl = document.getElementById("cv-list");
  const titleEl = document.getElementById("cv-title");
  const metaEl = document.getElementById("cv-meta");
  const frameEl = document.getElementById("cv-frame");
  const openEl = document.getElementById("cv-open");
  const verifyEl = document.getElementById("cv-verify");
  const statusEl = document.getElementById("cv-status");

  // State
  let activeCategory = "All";   // selected tab
  let query = "";               // text in the search box
  let visible = [];             // certificates left after filtering
  let selected = 0;             // position of the selected one inside "visible"
  let frameTimer;               // delays loading the PDF while arrowing quickly

  // "All" plus every category found in the list, without duplicates
  const categories = ["All"].concat(
    certificates
      .map(function (c) { return c.category; })
      .filter(function (c, i, all) { return all.indexOf(c) === i; })
  );

  // Turns 3 into "03"
  function pad(n) {
    return String(n).padStart(2, "0");
  }

  // Build the category tabs, each with its count
  categories.forEach(function (name) {
    const count = name === "All"
      ? certificates.length
      : certificates.filter(function (c) { return c.category === name; }).length;

    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "cv-tab";
    btn.textContent = name + " (" + count + ")";
    btn.setAttribute("aria-pressed", String(name === activeCategory));

    btn.addEventListener("click", function () {
      activeCategory = name;
      tabsEl.querySelectorAll(".cv-tab").forEach(function (b) {
        b.setAttribute("aria-pressed", String(b === btn));
      });
      applyFilter();
    });

    tabsEl.appendChild(btn);
  });

  // Keep only the certificates that match the tab and the search text
  function applyFilter() {
    const q = query.trim().toLowerCase();
    const current = visible[selected];   // remember the selection so it survives filtering

    visible = certificates.filter(function (c) {
      const inCategory = activeCategory === "All" || c.category === activeCategory;
      const matches = c.title.toLowerCase().includes(q) || c.category.toLowerCase().includes(q);
      return inCategory && matches;
    });

    selected = Math.max(0, visible.indexOf(current));   // back to the first row if it was filtered out
    renderList();
    showSelected();
  }

  // Draw the rows of the list (text is set with textContent, so nothing is read as HTML)
  function renderList() {
    listEl.textContent = "";

    if (visible.length === 0) {
      const empty = document.createElement("li");
      empty.className = "cv-empty";
      empty.setAttribute("role", "presentation");
      empty.textContent = "No certificates match.";
      listEl.appendChild(empty);
      return;
    }

    visible.forEach(function (cert, i) {
      const li = document.createElement("li");
      li.id = "cv-item-" + i;
      li.setAttribute("role", "option");
      li.title = cert.title;

      const num = document.createElement("span");
      num.className = "cv-num";
      num.textContent = pad(certificates.indexOf(cert) + 1);   // number stays the same while filtering

      li.append(num, cert.title);
      li.addEventListener("click", function () {
        selected = i;
        showSelected();
        listEl.focus();   // so the arrow keys work right after a click
      });
      listEl.appendChild(li);
    });
  }

  // Update the highlighted row, the preview panel, and the status bar
  function showSelected() {
    const cert = visible[selected];

    // Status bar text, like a terminal prompt
    let status = "$ " + (cert ? selected + 1 : 0) + "/" + visible.length + " shown | " +
      certificates.length + " total | filter: " + activeCategory;
    if (query.trim()) {
      status += " | search: \"" + query.trim() + "\"";
    }
    statusEl.textContent = status + " | ↑ ↓ to browse";

    // Nothing matches: clear the preview
    if (!cert) {
      clearTimeout(frameTimer);
      listEl.removeAttribute("aria-activedescendant");
      titleEl.textContent = "No certificate selected";
      metaEl.textContent = "";
      frameEl.removeAttribute("src");
      frameEl.hidden = true;
      openEl.hidden = true;
      verifyEl.hidden = true;
      return;
    }

    // Mark the selected row
    Array.from(listEl.children).forEach(function (li, i) {
      li.setAttribute("aria-selected", String(i === selected));
    });
    const item = listEl.children[selected];
    listEl.setAttribute("aria-activedescendant", item.id);

    // Scroll the list only if the row is outside the visible part (the page itself never scrolls)
    if (item.offsetTop < listEl.scrollTop) {
      listEl.scrollTop = item.offsetTop;
    } else if (item.offsetTop + item.offsetHeight > listEl.scrollTop + listEl.clientHeight) {
      listEl.scrollTop = item.offsetTop + item.offsetHeight - listEl.clientHeight;
    }

    // Preview panel
    titleEl.textContent = cert.title;
    metaEl.textContent = "category: " + cert.category + " | type: PDF";

    const url = encodeURI(CERT_DIR + cert.file);   // encodeURI turns spaces into %20
    openEl.href = url;
    openEl.hidden = false;

    if (cert.verify) {
      verifyEl.href = cert.verify;
      verifyEl.hidden = false;
    } else {
      verifyEl.hidden = true;
    }

    // Load the PDF after a short pause, so quick arrow-key browsing does not load every file
    const src = url + "#toolbar=0&navpanes=0&view=FitH";
    frameEl.hidden = false;
    clearTimeout(frameTimer);
    frameTimer = setTimeout(function () {
      if (frameEl.getAttribute("src") !== src) {
        frameEl.src = src;
      }
    }, 150);
  }

  // Move the selection up or down, stopping at the first and last row
  function move(step) {
    if (visible.length === 0) return;
    selected = Math.min(Math.max(selected + step, 0), visible.length - 1);
    showSelected();
  }

  // Search box: filter while typing
  searchEl.addEventListener("input", function () {
    query = searchEl.value;
    applyFilter();
  });

  // Keyboard: arrows work in the list and in the search box
  viewer.addEventListener("keydown", function (e) {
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
      return;   // any other key keeps its normal behavior
    }
    e.preventDefault();   // stops the page from scrolling
  });

  // Show the first certificate on load
  applyFilter();
}
