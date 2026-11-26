const CONTACT_EMAIL = 'mauyankkumar1010@gmail.com';
const DISCORD_USERNAME = 'kinggaming2010';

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
  const subject = encodeURIComponent(`KG Studios project enquiry — ${data.get('service')}`);
  const body = encodeURIComponent(
`Name / team: ${data.get('name')}
Service: ${data.get('service')}

Project brief:
${data.get('brief')}

Please add your preferred contact details before sending.`
  );

  const formHint = document.getElementById('formHint');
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
    '.section-heading, .project-card, .service-card, .process-item, .contact-copy, .brief-form'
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
