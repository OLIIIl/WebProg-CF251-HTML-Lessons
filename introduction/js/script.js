// ===== 1. Typing effect in the hero section =====
const phrases = [
  "BS Computer Science Student",
  "Cyber Security and Forensics",
  "Lifelong Learner"
];
const typedEl = document.getElementById("typed");
let phraseIndex = 0;
let charIndex = 0;
let deleting = false;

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

copyBtn.addEventListener("click", function () {
  navigator.clipboard.writeText(emailText)
    .then(function () {
      copyStatus.textContent = "Copied to clipboard!";
    })
    .catch(function () {
      copyStatus.textContent = "Could not copy. Please copy it manually.";
    });

  // Clear the message after 2.5 seconds
  setTimeout(function () {
    copyStatus.textContent = "";
  }, 2500);
});

// ===== 3. Back-to-top button (shows after scrolling) =====
const toTop = document.getElementById("back-to-top");

window.addEventListener("scroll", function () {
  if (window.scrollY > 300) {
    toTop.classList.add("show");
  } else {
    toTop.classList.remove("show");
  }
});

toTop.addEventListener("click", function () {
  window.scrollTo({ top: 0, behavior: "smooth" });
});

// ===== 4. Highlight the nav link of the section being viewed =====
const sections = document.querySelectorAll("main section[id]");
const navLinks = document.querySelectorAll(".nav-list a");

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
