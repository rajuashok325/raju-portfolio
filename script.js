const root = document.documentElement;
const burger = document.querySelector('.burger');
const menu = document.getElementById('menu');
const themeToggle = document.querySelector('.theme-toggle');
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const savedTheme = localStorage.getItem('theme');

root.dataset.theme = savedTheme === 'light' ? 'light' : 'dark';

function updateThemeButton(isDark) {
  themeToggle.setAttribute('aria-pressed', String(isDark));
  themeToggle.textContent = isDark ? 'Light mode' : 'Dark mode';
}

updateThemeButton(root.dataset.theme === 'dark');

themeToggle.addEventListener('click', () => {
  const isDark = root.dataset.theme !== 'dark';
  root.dataset.theme = isDark ? 'dark' : 'light';
  localStorage.setItem('theme', root.dataset.theme);
  updateThemeButton(isDark);
});

burger.addEventListener('click', () => {
  const open = menu.classList.toggle('open');
  burger.setAttribute('aria-expanded', String(open));
});

menu.querySelectorAll('a').forEach(link => {
  link.addEventListener('click', () => {
    menu.classList.remove('open');
    burger.setAttribute('aria-expanded', 'false');
  });
});

if (!reducedMotion) {
  let pointerFrame = 0;
  window.addEventListener('pointermove', event => {
    if (pointerFrame) return;
    pointerFrame = requestAnimationFrame(() => {
      root.style.setProperty('--mx', `${event.clientX}px`);
      root.style.setProperty('--my', `${event.clientY}px`);
      pointerFrame = 0;
    });
  }, { passive: true });

  const typedRole = document.getElementById('typed-role');
  if (typedRole) {
    const roles = ['AWS Cloud Engineer', 'Junior DevOps Engineer', 'Linux Administrator'];
    let roleIndex = 0;
    let characterIndex = roles[0].length;
    let deleting = false;

    function typeRole() {
      const role = roles[roleIndex];
      if (!deleting && characterIndex < role.length) {
        characterIndex += 1;
      } else if (!deleting) {
        deleting = true;
        setTimeout(typeRole, 1400);
        return;
      } else if (characterIndex > 0) {
        characterIndex -= 1;
      } else {
        deleting = false;
        roleIndex = (roleIndex + 1) % roles.length;
      }

      typedRole.textContent = roles[roleIndex].slice(0, characterIndex);
      setTimeout(typeRole, deleting ? 42 : 78);
    }

    setTimeout(typeRole, 1600);
  }
}

if ('IntersectionObserver' in window && !reducedMotion) {
  const revealTargets = document.querySelectorAll('.section h2, .section > .wide, .stats, footer, .education-panel, .timeline article, .grid article, .certs li, .certificate-card, .hero-text > *');
  revealTargets.forEach((element, index) => {
    element.classList.add('reveal');
    if (element.matches('.grid article, .timeline article, .certs li, .certificate-card, .hero-text > *')) {
      element.classList.add(`reveal-delay-${(index % 3) + 1}`);
    }
  });

  root.classList.add('js-ready');
  const revealObserver = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      entry.target.classList.toggle('in', entry.isIntersecting);
    });
  }, { threshold: 0.12 });
  revealTargets.forEach(element => revealObserver.observe(element));

  const counters = document.querySelectorAll('[data-count]');
  const counterObserver = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      const element = entry.target;
      const target = Number(element.dataset.count);
      const suffix = element.dataset.suffix || '';
      if (!target) {
        element.textContent = `0${suffix}`;
        counterObserver.unobserve(element);
        return;
      }

      const startedAt = performance.now();
      const duration = 1100;
      function countUp(now) {
        const progress = Math.min((now - startedAt) / duration, 1);
        element.textContent = `${Math.floor(progress * target)}${suffix}`;
        if (progress < 1) requestAnimationFrame(countUp);
      }
      requestAnimationFrame(countUp);
      counterObserver.unobserve(element);
    });
  }, { threshold: 0.6 });
  counters.forEach(element => counterObserver.observe(element));
}

document.querySelectorAll('.grid article').forEach(card => {
  card.addEventListener('pointermove', event => {
    const bounds = card.getBoundingClientRect();
    card.style.setProperty('--cx', `${event.clientX - bounds.left}px`);
    card.style.setProperty('--cy', `${event.clientY - bounds.top}px`);
  });
});

document.querySelectorAll('.btn').forEach(button => {
  button.addEventListener('click', event => {
    if (reducedMotion) return;
    const bounds = button.getBoundingClientRect();
    const size = Math.max(bounds.width, bounds.height);
    const x = (event.clientX || bounds.left + bounds.width / 2) - bounds.left - size / 2;
    const y = (event.clientY || bounds.top + bounds.height / 2) - bounds.top - size / 2;
    const ripple = document.createElement('span');
    ripple.className = 'ripple';
    ripple.style.cssText = `width:${size}px;height:${size}px;left:${x}px;top:${y}px`;
    button.appendChild(ripple);
    setTimeout(() => ripple.remove(), 600);
  });
});
