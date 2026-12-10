const root = document.documentElement;
const burger = document.querySelector('.burger');
const menu = document.getElementById('menu');
const themeToggle = document.querySelector('.theme-toggle');
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const savedTheme = localStorage.getItem('theme');
const likeButtons = document.querySelectorAll('.portfolio-like');
const likeCounts = document.querySelectorAll('[data-like-count]');
const petalLayer = document.querySelector('.petal-layer');
const savedLike = localStorage.getItem('portfolioLiked') === 'true';
let petalCleanup;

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
}

const counters = document.querySelectorAll('[data-count]');
function setFinalCounterValues() {
  counters.forEach(element => {
    const suffix = element.dataset.suffix || '';
    element.textContent = `${element.dataset.count}${suffix}`;
  });
}

if ('IntersectionObserver' in window && !reducedMotion) {
  const stats = document.querySelector('.stats');
  if (stats) {
    counters.forEach(element => {
      element.textContent = `0${element.dataset.suffix || ''}`;
    });

    const counterObserver = new IntersectionObserver(entries => {
      if (!entries.some(entry => entry.isIntersecting)) return;
      counterObserver.disconnect();

      counters.forEach(element => {
        const target = Number(element.dataset.count);
        const suffix = element.dataset.suffix || '';
        const startedAt = performance.now();
        const duration = 1200;

        function countUp(now) {
          const progress = Math.min((now - startedAt) / duration, 1);
          const easedProgress = 1 - Math.pow(1 - progress, 3);
          element.textContent = `${Math.round(easedProgress * target)}${suffix}`;
          if (progress < 1) requestAnimationFrame(countUp);
        }

        requestAnimationFrame(countUp);
      });
    }, { threshold: 0.25 });
    counterObserver.observe(stats);
  } else {
    setFinalCounterValues();
  }
} else {
  setFinalCounterValues();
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

function updateLikeButtons(isLiked) {
  likeButtons.forEach(button => {
    button.setAttribute('aria-pressed', String(isLiked));
    button.setAttribute('aria-label', `Like my portfolio, ${isLiked ? 1 : 0} like${isLiked ? '' : 's'} saved on this device`);
  });
  likeCounts.forEach(count => {
    count.textContent = isLiked ? '1' : '0';
  });
}

function celebrateLike(button) {
  if (reducedMotion) return;
  window.clearTimeout(petalCleanup);
  petalLayer.replaceChildren();
  const bounds = button.getBoundingClientRect();
  const burst = document.createElement('span');
  burst.className = 'like-burst';
  burst.style.setProperty('--burst-x', `${bounds.left + bounds.width / 2}px`);
  burst.style.setProperty('--burst-y', `${bounds.top + bounds.height / 2}px`);
  [0, 1, 2].forEach(index => {
    const ring = document.createElement('span');
    ring.className = 'like-burst-ring';
    ring.style.animationDelay = `${index * 0.12}s`;
    burst.appendChild(ring);
  });
  petalLayer.appendChild(burst);

  const petalColors = ['#ff6b8a', '#ff91a4', '#ffb454', '#ffe066', '#7bdcb5', '#74c0fc', '#c792ea'];
  const petalShapes = ['80% 10% 75% 15%', '75% 20% 85% 15%', '85% 15% 70% 20%'];
  for (let index = 0; index < 50; index += 1) {
    const isPetal = index < 34;
    const particle = document.createElement('span');
    const spin = Math.round(Math.random() * 900 - 450);
    particle.className = isPetal ? 'falling-petal' : 'falling-sparkle';
    particle.style.left = `${Math.random() * 100}%`;
    particle.style.setProperty('--particle-color', petalColors[index % petalColors.length]);
    const drift = Math.round(Math.random() * 260 - 130);
    particle.style.setProperty('--drift', `${drift}px`);
    particle.style.setProperty('--drift-half', `${Math.round(drift / 2)}px`);
    particle.style.setProperty('--spin-half', `${Math.round(spin / 2)}deg`);
    particle.style.setProperty('--spin', `${spin}deg`);
    particle.style.animationDuration = `${3.2 + Math.random() * 1.1}s`;
    particle.style.animationDelay = `${Math.random() * 0.6}s`;
    if (isPetal) {
      particle.style.borderRadius = petalShapes[index % petalShapes.length];
      particle.style.width = `${9 + Math.round(Math.random() * 8)}px`;
      particle.style.height = `${14 + Math.round(Math.random() * 9)}px`;
    } else {
      const size = 4 + Math.round(Math.random() * 5);
      particle.style.width = `${size}px`;
      particle.style.height = `${size}px`;
    }
    petalLayer.appendChild(particle);
  }

  petalCleanup = window.setTimeout(() => {
    petalLayer.replaceChildren();
  }, 5000);
}

updateLikeButtons(savedLike);
likeButtons.forEach(button => {
  button.addEventListener('click', () => {
    const isLiked = button.getAttribute('aria-pressed') !== 'true';
    localStorage.setItem('portfolioLiked', String(isLiked));
    updateLikeButtons(isLiked);
    if (isLiked) celebrateLike(button);
  });
});

window.addEventListener('storage', event => {
  if (event.key !== 'portfolioLiked') return;
  updateLikeButtons(event.newValue === 'true');
});
