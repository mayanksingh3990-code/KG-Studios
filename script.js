const CONTACT_EMAIL = 'mauyankkumar1010@gmail.com';
const DISCORD_USERNAME = 'kinggaming2010';

/**
 * Fallback download counts (in thousands) used before live API responses arrive
 * or if a visitor's network blocks external API requests.
 */
const FALLBACK_DOWNLOADS_K = {
  'xray-vision-plus': 50.3,
  potatomode: 11.1,
  'anti-xray-plus': 3.2,
};

const MODRINTH_BATCH_URL =
  'https://api.modrinth.com/v2/projects?ids=%5B%22xray-vision-plus%22%2C%22anti-xray-plus%22%5D';
const CURSEFORGE_WIDGET_URL =
  'https://api.cfwidget.com/minecraft/mc-mods/potatomode-smart-fps-booster';

/* ==========================================================================
   Project Statistics (Live + Fallback) & Image Fallback
   ========================================================================== */
const numberFormat = new Intl.NumberFormat('en-US');

function renderProjectStats(liveCounts = {}) {
  let totalExact = 0;
  let totalFallbackK = 0;
  let hasAnyLive = false;

  document.querySelectorAll('[data-project-downloads]').forEach((element) => {
    const slug = element.getAttribute('data-project-downloads');
    const liveCount = liveCounts[slug];
    const fallbackK = FALLBACK_DOWNLOADS_K[slug];

    if (typeof liveCount === 'number' && Number.isFinite(liveCount)) {
      hasAnyLive = true;
      totalExact += liveCount;
      element.textContent = `${numberFormat.format(liveCount)} downloads`;
      return;
    }

    if (typeof fallbackK === 'number') {
      totalExact += Math.round(fallbackK * 1000);
      totalFallbackK += fallbackK;
      element.textContent = `~${fallbackK.toFixed(1)}K downloads`;
    }
  });

  const totalElement = document.querySelector('[data-total-downloads]');
  const totalLabel = document.querySelector('[data-total-label]');

  if (totalElement) {
    if (hasAnyLive) {
      totalElement.textContent = numberFormat.format(totalExact);
      if (totalLabel) totalLabel.textContent = 'Live downloads';
    } else if (totalFallbackK > 0) {
      totalElement.textContent = `~${totalFallbackK.toFixed(1)}K+`;
    }
  }
}

async function fetchLiveProjectDownloads() {
  if (typeof fetch !== 'function') return;

  const liveCounts = {};
  const [modrinthResult, curseforgeResult] = await Promise.allSettled([
    fetch(MODRINTH_BATCH_URL).then((res) => (res.ok ? res.json() : Promise.reject(res.status))),
    fetch(CURSEFORGE_WIDGET_URL).then((res) => (res.ok ? res.json() : Promise.reject(res.status))),
  ]);

  if (modrinthResult.status === 'fulfilled' && Array.isArray(modrinthResult.value)) {
    for (const project of modrinthResult.value) {
      if (project?.slug && typeof project.downloads === 'number') {
        liveCounts[project.slug] = project.downloads;
      }
    }
  }

  if (curseforgeResult.status === 'fulfilled') {
    const cfTotal = curseforgeResult.value?.downloads?.total;
    if (typeof cfTotal === 'number') {
      liveCounts.potatomode = cfTotal;
    }
  }

  if (Object.keys(liveCounts).length > 0) {
    renderProjectStats(liveCounts);
  }
}

renderProjectStats();
fetchLiveProjectDownloads();

document.querySelectorAll('.project-shot, .founder-badge').forEach((img) => {
  img.addEventListener('error', () => {
    img.closest('.art-has-shot')?.classList.remove('art-has-shot');
    img.remove();
  });
});

/* ==========================================================================
   Mobile Navigation
   ========================================================================== */
const menuButton = document.querySelector('.menu-toggle');
const nav = document.querySelector('.nav');

menuButton?.addEventListener('click', () => {
  const isOpen = nav.classList.toggle('open');
  menuButton.setAttribute('aria-expanded', String(isOpen));
});

nav?.querySelectorAll('a').forEach((link) => {
  link.addEventListener('click', () => {
    nav.classList.remove('open');
    menuButton?.setAttribute('aria-expanded', 'false');
  });
});

/* ==========================================================================
   Footer Year
   ========================================================================== */
const yearElement = document.getElementById('year');
if (yearElement) {
  yearElement.textContent = new Date().getFullYear();
}

/* ==========================================================================
   Project Enquiry Form
   ========================================================================== */
document.getElementById('briefForm')?.addEventListener('submit', (event) => {
  event.preventDefault();

  const data = new FormData(event.currentTarget);
  const name = String(data.get('name') ?? '').trim();
  const service = String(data.get('service') ?? '').trim();
  const brief = String(data.get('brief') ?? '').trim();
  const formHint = document.getElementById('formHint');

  if (!name || !service || !brief) {
    if (formHint) {
      formHint.textContent = 'Please complete your name, service selection, and project brief before submitting.';
    }
    return;
  }

  const subject = encodeURIComponent(`KG Studios project enquiry — ${service}`);
  const body = encodeURIComponent(
`Name / team: ${name}
Service: ${service}

Project brief:
${brief}

Please add your preferred contact details before sending.`
  );

  if (formHint) {
    formHint.textContent =
      `Opening an email draft to ${CONTACT_EMAIL}. You can also reach out on Discord: ${DISCORD_USERNAME}.`;
  }

  window.location.href = `mailto:${CONTACT_EMAIL}?subject=${subject}&body=${body}`;
});

/* ==========================================================================
   Scroll-Reveal Fallback (when CSS view-timeline is unsupported)
   ========================================================================== */
const supportsScrollReveal = CSS.supports('(animation-timeline: view()) and (animation-range: entry)');
const allowsMotion = matchMedia('(prefers-reduced-motion: no-preference)').matches;

if (!supportsScrollReveal && allowsMotion) {
  const revealTargets = document.querySelectorAll(
    '.section-heading, .project-card, .studio-stats, .service-card, .process-item, .founder-card, .contact-copy, .brief-form'
  );

  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;

        entry.target.animate(
          [
            { opacity: 0, translate: '0 26px' },
            { opacity: 1, translate: '0 0' },
          ],
          {
            duration: 550,
            easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
            fill: 'backwards',
          }
        );

        observer.unobserve(entry.target);
      }
    },
    { threshold: 0.02 }
  );

  revealTargets.forEach((element) => {
    if (element.getBoundingClientRect().top >= window.innerHeight * 0.95) {
      observer.observe(element);
    }
  });
}
