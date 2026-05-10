const navToggle = document.querySelector('.nav-toggle');
const navPanel = document.querySelector('.nav-panel');
const navLinks = Array.from(document.querySelectorAll('.nav-panel a'));
const header = document.getElementById('site-header');
const subtitleRotator = document.getElementById('subtitle-rotator');
const profileShell = document.getElementById('profile-shell');
const form = document.getElementById('contact-form');
const formStatus = document.getElementById('form-status');
const submitButton = form?.querySelector('.submit-btn');
const submitLabel = form?.querySelector('.btn-label');
const sections = Array.from(document.querySelectorAll('main section[id]'));

const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* Theme toggle: reads stored preference or system setting and applies theme */
const themeToggleBtn = document.getElementById('theme-toggle');
const applyTheme = (theme) => {
  if (theme === 'light') {
    document.body.classList.add('light-theme');
    if (themeToggleBtn) themeToggleBtn.textContent = '🌞';
    if (themeToggleBtn) themeToggleBtn.setAttribute('aria-pressed', 'true');
  } else {
    document.body.classList.remove('light-theme');
    if (themeToggleBtn) themeToggleBtn.textContent = '🌙';
    if (themeToggleBtn) themeToggleBtn.setAttribute('aria-pressed', 'false');
  }
};

const getStoredTheme = () => localStorage.getItem('theme');
const setStoredTheme = (t) => localStorage.setItem('theme', t);

const initTheme = () => {
  const stored = getStoredTheme();
  if (stored) {
    applyTheme(stored);
    return;
  }
  const prefersLight = window.matchMedia && window.matchMedia('(prefers-color-scheme: light)').matches;
  applyTheme(prefersLight ? 'light' : 'dark');
};

if (themeToggleBtn) {
  themeToggleBtn.addEventListener('click', () => {
    const isLight = document.body.classList.toggle('light-theme');
    const newTheme = isLight ? 'light' : 'dark';
    setStoredTheme(newTheme);
    applyTheme(newTheme);
  });
}

initTheme();

const closeMenu = () => {
  navPanel?.classList.remove('open');
  navToggle?.setAttribute('aria-expanded', 'false');
};

navToggle?.addEventListener('click', () => {
  const isOpen = navPanel.classList.toggle('open');
  navToggle.setAttribute('aria-expanded', String(isOpen));
});

navLinks.forEach((link) => {
  link.addEventListener('click', (event) => {
    const href = link.getAttribute('href');
    if (!href || !href.startsWith('#')) {
      return;
    }

    event.preventDefault();
    const target = document.querySelector(href);
    target?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    closeMenu();
  });
});

window.addEventListener('click', (event) => {
  if (navPanel && navToggle && !navPanel.contains(event.target) && !navToggle.contains(event.target)) {
    closeMenu();
  }
});

window.addEventListener('resize', () => {
  if (window.innerWidth > 768) {
    closeMenu();
  }
});

const updateHeaderAndNav = () => {
  const scrolled = window.scrollY > 20;
  header?.classList.toggle('scrolled', scrolled);

  const marker = window.scrollY + window.innerHeight * 0.34;
  let activeSectionId = sections[0]?.id ?? '';

  sections.forEach((section) => {
    if (marker >= section.offsetTop - 24) {
      activeSectionId = section.id;
    }
  });

  navLinks.forEach((link) => {
    const isActive = link.getAttribute('href') === `#${activeSectionId}`;
    link.classList.toggle('active', isActive);
  });
};

window.addEventListener('scroll', updateHeaderAndNav, { passive: true });
window.addEventListener('load', updateHeaderAndNav);
updateHeaderAndNav();

const titles = ['AI Engineer', 'ML Developer', 'AR Builder', 'Security Researcher'];

const startTypewriter = () => {
  if (!subtitleRotator) {
    return;
  }

  let titleIndex = 0;
  let charIndex = 0;
  let deleting = false;

  const tick = () => {
    const currentTitle = titles[titleIndex];
    const nextText = deleting ? currentTitle.slice(0, charIndex - 1) : currentTitle.slice(0, charIndex + 1);
    subtitleRotator.textContent = nextText || currentTitle;

    if (!deleting && charIndex === currentTitle.length) {
      deleting = true;
      setTimeout(tick, 1200);
      return;
    }

    if (deleting && charIndex === 0) {
      deleting = false;
      titleIndex = (titleIndex + 1) % titles.length;
      setTimeout(tick, 240);
      return;
    }

    charIndex += deleting ? -1 : 1;
    setTimeout(tick, deleting ? 52 : 96);
  };

  tick();
};

startTypewriter();

const initFallbackReveal = () => {
  const targets = Array.from(document.querySelectorAll('.reveal-card, .section-heading'));

  if (!('IntersectionObserver' in window)) {
    targets.forEach((element) => {
      element.style.opacity = '1';
      element.style.transform = 'none';
    });
    return;
  }

  const observer = new IntersectionObserver(
    (entries, io) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.style.opacity = '1';
          entry.target.style.transform = 'none';
          io.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.18, rootMargin: '0px 0px -80px 0px' }
  );

  targets.forEach((element) => observer.observe(element));
};

const initGsapAnimations = () => {
  if (!window.gsap || !window.ScrollTrigger) {
    initFallbackReveal();
    return;
  }

  gsap.registerPlugin(ScrollTrigger);

  if (!reducedMotion) {
    const heroTimeline = gsap.timeline({ defaults: { ease: 'power3.out' } });
    heroTimeline
      .from('.eyebrow', { opacity: 0, y: 18, duration: 0.5 })
      .from('.hero-title', { opacity: 0, x: -80, duration: 0.9 }, '-=0.1')
      .from('.subtitle', { opacity: 0, x: -40, duration: 0.7 }, '-=0.4')
      .from('.lead', { opacity: 0, y: 18, duration: 0.7 }, '-=0.4')
      .from('.hero-actions .btn', { opacity: 0, y: 22, stagger: 0.12, duration: 0.6 }, '-=0.2')
      .from('.hero-status span', { opacity: 0, y: 16, stagger: 0.06, duration: 0.45 }, '-=0.1')
      .from('.profile-shell', { opacity: 0, x: 90, rotateY: -26, duration: 1.05 }, '-=1.0');
  }

  const sectionBlocks = document.querySelectorAll('[data-animate-section]');
  sectionBlocks.forEach((section) => {
    const heading = section.querySelector('.section-heading');
    const cards = section.querySelectorAll('.reveal-card');

    gsap.from(heading, {
      scrollTrigger: { trigger: section, start: 'top 78%' },
      y: 28,
      duration: 0.8,
      ease: 'power3.out',
    });

    gsap.from(cards, {
      scrollTrigger: { trigger: section, start: 'top 74%' },
      y: 48,
      duration: 0.8,
      stagger: 0.12,
      ease: 'power3.out',
    });
  });

  initFallbackReveal();

  gsap.from('.project-card', {
    scrollTrigger: { trigger: '#projects', start: 'top 72%' },
    opacity: 0,
    y: 60,
    duration: 0.85,
    stagger: 0.2,
    ease: 'power3.out',
  });

  gsap.from('.timeline-item', {
    scrollTrigger: { trigger: '#experience', start: 'top 72%' },
    opacity: 0,
    x: (index) => (index % 2 === 0 ? -130 : 130),
    duration: 0.9,
    stagger: 0.18,
    ease: 'power3.out',
  });

  gsap.from('.badge-card', {
    scrollTrigger: { trigger: '#achievements', start: 'top 75%' },
    opacity: 0,
    scale: 0.8,
    duration: 0.85,
    stagger: 0.16,
    ease: 'back.out(1.6)',
  });

  gsap.from('.contact-copy, .contact-form-wrap', {
    scrollTrigger: { trigger: '#contact', start: 'top 75%' },
    opacity: 0,
    y: 42,
    duration: 0.8,
    stagger: 0.14,
    ease: 'power3.out',
  });

  ScrollTrigger.refresh();
};

initGsapAnimations();

const initThreeScene = () => {
  if (!window.THREE) {
    return;
  }

  const canvas = document.getElementById('three-canvas');
  if (!canvas) {
    return;
  }

  const scene = new THREE.Scene();
  scene.fog = new THREE.Fog(0x050a0e, 22, 180);

  const camera = new THREE.PerspectiveCamera(55, window.innerWidth / window.innerHeight, 0.1, 1000);
  camera.position.set(0, 0, 72);

  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.setSize(window.innerWidth, window.innerHeight, false);

  const controls = window.OrbitControls ? new THREE.OrbitControls(camera, renderer.domElement) : null;
  if (controls) {
    controls.enableZoom = false;
    controls.enablePan = false;
    controls.enableDamping = true;
    controls.autoRotate = true;
    controls.autoRotateSpeed = 0.2;
    controls.rotateSpeed = 0.35;
  }

  const particleCount = 2000;
  const particleGeometry = new THREE.BufferGeometry();
  const particlePositions = new Float32Array(particleCount * 3);
  const particleColors = new Float32Array(particleCount * 3);
  const particleVelocities = new Float32Array(particleCount * 3);

  const randomBetween = (min, max) => min + Math.random() * (max - min);

  for (let index = 0; index < particleCount; index += 1) {
    const positionIndex = index * 3;
    particlePositions[positionIndex] = randomBetween(-90, 90);
    particlePositions[positionIndex + 1] = randomBetween(-60, 60);
    particlePositions[positionIndex + 2] = randomBetween(-80, 80);

    const accentRoll = Math.random();
    if (accentRoll > 0.72) {
      particleColors[positionIndex] = 0;
      particleColors[positionIndex + 1] = 0.960784;
      particleColors[positionIndex + 2] = 1;
    } else if (accentRoll > 0.35) {
      particleColors[positionIndex] = 0;
      particleColors[positionIndex + 1] = 0.784313;
      particleColors[positionIndex + 2] = 0.549019;
    } else {
      particleColors[positionIndex] = 1;
      particleColors[positionIndex + 1] = 1;
      particleColors[positionIndex + 2] = 1;
    }

    particleVelocities[positionIndex] = randomBetween(-0.01, 0.01);
    particleVelocities[positionIndex + 1] = randomBetween(-0.007, 0.007);
    particleVelocities[positionIndex + 2] = randomBetween(-0.006, 0.006);
  }

  particleGeometry.setAttribute('position', new THREE.BufferAttribute(particlePositions, 3));
  particleGeometry.setAttribute('color', new THREE.BufferAttribute(particleColors, 3));

  const particleMaterial = new THREE.PointsMaterial({
    size: 0.22,
    vertexColors: true,
    transparent: true,
    opacity: 0.9,
    depthWrite: false,
  });

  const particles = new THREE.Points(particleGeometry, particleMaterial);
  scene.add(particles);

  const shapes = new THREE.Group();
  scene.add(shapes);

  const wireMaterial = new THREE.MeshBasicMaterial({
    color: 0x00c88c,
    wireframe: true,
    transparent: true,
    opacity: 0.7,
  });

  const cyanWireMaterial = new THREE.MeshBasicMaterial({
    color: 0x00f5ff,
    wireframe: true,
    transparent: true,
    opacity: 0.42,
  });

  const orangeWireMaterial = new THREE.MeshBasicMaterial({
    color: 0xff6a56,
    wireframe: true,
    transparent: true,
    opacity: 0.38,
  });

  const icosahedron = new THREE.Mesh(new THREE.IcosahedronGeometry(8.4, 0), wireMaterial);
  icosahedron.position.set(-26, 14, -24);

  const octahedron = new THREE.Mesh(new THREE.OctahedronGeometry(6.5, 0), cyanWireMaterial);
  octahedron.position.set(18, -10, -18);

  const torus = new THREE.Mesh(new THREE.TorusGeometry(7.2, 1.55, 12, 42), orangeWireMaterial);
  torus.position.set(2, 7, -36);

  shapes.add(icosahedron, octahedron, torus);

  const pointer = { x: 0, y: 0 };
  window.addEventListener('pointermove', (event) => {
    pointer.x = event.clientX / window.innerWidth - 0.5;
    pointer.y = event.clientY / window.innerHeight - 0.5;
  });

  const clock = new THREE.Clock();
  let frame = 0;

  const animate = () => {
    frame = window.requestAnimationFrame(animate);
    const elapsed = clock.getElapsedTime();

    const positionAttribute = particleGeometry.getAttribute('position');
    for (let index = 0; index < particleCount; index += 1) {
      const positionIndex = index * 3;
      particlePositions[positionIndex] += particleVelocities[positionIndex];
      particlePositions[positionIndex + 1] += particleVelocities[positionIndex + 1];
      particlePositions[positionIndex + 2] += particleVelocities[positionIndex + 2];

      if (particlePositions[positionIndex] > 100) particlePositions[positionIndex] = -100;
      if (particlePositions[positionIndex] < -100) particlePositions[positionIndex] = 100;
      if (particlePositions[positionIndex + 1] > 70) particlePositions[positionIndex + 1] = -70;
      if (particlePositions[positionIndex + 1] < -70) particlePositions[positionIndex + 1] = 70;
      if (particlePositions[positionIndex + 2] > 100) particlePositions[positionIndex + 2] = -100;
      if (particlePositions[positionIndex + 2] < -100) particlePositions[positionIndex + 2] = 100;
    }

    positionAttribute.needsUpdate = true;

    particles.rotation.y = elapsed * 0.03;
    particles.rotation.x = Math.sin(elapsed * 0.2) * 0.02;
    particles.position.x = pointer.x * 4.5;
    particles.position.y = -pointer.y * 3.2;

    icosahedron.rotation.x += 0.0035;
    icosahedron.rotation.y += 0.0045;
    octahedron.rotation.x -= 0.0032;
    octahedron.rotation.y += 0.0042;
    torus.rotation.x += 0.003;
    torus.rotation.y -= 0.0041;

    shapes.position.x = pointer.x * 7;
    shapes.position.y = -pointer.y * 5.2;
    shapes.rotation.z = Math.sin(elapsed * 0.08) * 0.06;

    if (controls) {
      controls.update();
    }

    renderer.render(scene, camera);
  };

  animate();

  const onResize = () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight, false);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  };

  window.addEventListener('resize', onResize);

  return () => {
    window.cancelAnimationFrame(frame);
    window.removeEventListener('resize', onResize);
  };
};

initThreeScene();

if (profileShell) {
  const profileCard = profileShell.querySelector('.profile-card');

  const resetTilt = () => {
    if (!profileCard) {
      return;
    }
    profileCard.style.transform = 'rotateX(0deg) rotateY(0deg)';
  };

  profileShell.addEventListener('pointermove', (event) => {
    if (!profileCard || reducedMotion) {
      return;
    }

    const rect = profileShell.getBoundingClientRect();
    const x = (event.clientX - rect.left) / rect.width;
    const y = (event.clientY - rect.top) / rect.height;
    const tiltX = (0.5 - y) * 12;
    const tiltY = (x - 0.5) * 16;

    profileCard.style.transform = `rotateX(${tiltX}deg) rotateY(${tiltY}deg)`;
  });

  profileShell.addEventListener('pointerleave', resetTilt);
}

form?.addEventListener('submit', async (event) => {
  event.preventDefault();

  if (!submitButton || !submitLabel || !formStatus) {
    return;
  }

  submitButton.classList.add('is-loading');
  submitButton.disabled = true;
  submitLabel.textContent = 'Sending...';
  formStatus.textContent = 'Preparing your message...';

  await new Promise((resolve) => window.setTimeout(resolve, 1100));

  submitButton.classList.remove('is-loading');
  submitButton.classList.add('is-success');
  submitLabel.textContent = '✓ Sent';
  formStatus.textContent = '✓ Message sent!';
  form.reset();

  window.setTimeout(() => {
    submitButton.classList.remove('is-success');
    submitButton.disabled = false;
    submitLabel.textContent = 'Send Message';
  }, 2200);
});
