(() => {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const root = document.documentElement;
  const fine = matchMedia('(pointer: fine)');
  const pulse = (detail = {}) => dispatchEvent(new CustomEvent('portfolio:pulse', { detail }));

  // Soft cursor field that trails the pointer and lights nearby surfaces.
  const field = document.createElement('div');
  field.className = 'cursor-field';
  field.setAttribute('aria-hidden', 'true');
  document.body.append(field);

  let px = innerWidth * .7, py = innerHeight * .2;
  let tx = px, ty = py, frame = 0, boost = 0, last = 0;

  function paint(now) {
    if (!last) last = now;
    const dt = Math.min(32, now - last);
    last = now;
    px += (tx - px) * Math.min(1, dt * .018);
    py += (ty - py) * Math.min(1, dt * .018);
    boost = Math.max(0, boost - dt * .0024);
    root.style.setProperty('--px', `${px}px`);
    root.style.setProperty('--py', `${py}px`);
    root.style.setProperty('--cursor-boost', boost.toFixed(3));
    field.style.transform = `translate(${px}px, ${py}px)`;
    frame = requestAnimationFrame(paint);
  }

  function syncLoop() {
    cancelAnimationFrame(frame);
    frame = last = 0;
    if (reduced.matches || document.hidden || !fine.matches) {
      field.hidden = true;
      root.style.removeProperty('--cursor-boost');
      return;
    }
    field.hidden = false;
    frame = requestAnimationFrame(paint);
  }

  function burst(x, y, strength = 1) {
    if (reduced.matches) return;
    const ripple = document.createElement('span');
    ripple.className = 'action-ripple';
    ripple.style.left = `${x}px`;
    ripple.style.top = `${y}px`;
    ripple.style.setProperty('--ripple-scale', (1.1 + strength * .55).toFixed(2));
    document.body.append(ripple);
    ripple.addEventListener('animationend', () => ripple.remove(), { once: true });
    boost = Math.min(1.8, boost + .55 * strength);
    pulse({ x, y, strength });
  }

  addEventListener('pointermove', event => {
    if (reduced.matches || event.pointerType !== 'mouse') return;
    tx = event.clientX;
    ty = event.clientY;
    root.style.setProperty('--mx', `${event.clientX}px`);
    root.style.setProperty('--my', `${event.clientY}px`);
  }, { passive: true });

  addEventListener('pointerdown', event => {
    if (reduced.matches || event.button) return;
    const interactive = event.target.closest('a, button, .card, .filter, .tag, input, textarea, .chat-fab');
    burst(event.clientX, event.clientY, interactive ? 1.25 : .7);
    if (interactive) {
      interactive.classList.add('is-pressed');
      const clear = () => interactive.classList.remove('is-pressed');
      interactive.addEventListener('pointerup', clear, { once: true });
      interactive.addEventListener('pointerleave', clear, { once: true });
    }
  }, { passive: true });

  // Magnetic pull on primary controls.
  document.querySelectorAll('.btn, .navlink, .chat-fab, .filter, .back-top').forEach(el => {
    el.classList.add('magnet');
    el.addEventListener('pointermove', event => {
      if (reduced.matches || event.pointerType !== 'mouse') return;
      const r = el.getBoundingClientRect();
      const x = (event.clientX - r.left) / r.width - .5;
      const y = (event.clientY - r.top) / r.height - .5;
      el.style.setProperty('--mx', `${(x + .5) * 100}%`);
      el.style.setProperty('--my', `${(y + .5) * 100}%`);
      el.style.setProperty('--pull-x', `${(x * 10).toFixed(2)}px`);
      el.style.setProperty('--pull-y', `${(y * 8).toFixed(2)}px`);
      el.style.setProperty('--spin', `${(x * 7).toFixed(2)}deg`);
    });
    el.addEventListener('pointerleave', () => {
      el.style.setProperty('--pull-x', '0px');
      el.style.setProperty('--pull-y', '0px');
      el.style.setProperty('--spin', '0deg');
    });
  });

  // Deeper 4D card tilt with lift and local light.
  document.querySelectorAll('.card').forEach(card => {
    card.classList.add('live-card');
    card.addEventListener('pointermove', event => {
      if (reduced.matches || event.pointerType !== 'mouse') return;
      const r = card.getBoundingClientRect();
      const x = (event.clientX - r.left) / r.width;
      const y = (event.clientY - r.top) / r.height;
      card.style.setProperty('--mx', `${x * 100}%`);
      card.style.setProperty('--my', `${y * 100}%`);
      card.style.setProperty('--rx', `${((.5 - y) * 14).toFixed(2)}deg`);
      card.style.setProperty('--ry', `${((x - .5) * 16).toFixed(2)}deg`);
      card.style.setProperty('--rz', `${((x - .5) * 3).toFixed(2)}deg`);
      card.style.setProperty('--lift', '18px');
      card.classList.add('is-hot');
    });
    card.addEventListener('pointerleave', () => {
      card.style.setProperty('--rx', '0deg');
      card.style.setProperty('--ry', '0deg');
      card.style.setProperty('--rz', '0deg');
      card.style.setProperty('--lift', '0px');
      card.classList.remove('is-hot');
    });
  });

  // Section scroll staging: depth shift + active spotlight.
  const sections = [...document.querySelectorAll('main > section, .hero')];
  const sectionIO = new IntersectionObserver(entries => {
    entries.forEach(({ target, isIntersecting, intersectionRatio }) => {
      target.classList.toggle('in-view', isIntersecting);
      target.style.setProperty('--section-vis', intersectionRatio.toFixed(3));
    });
  }, { threshold: [.15, .35, .55, .75, .9] });
  sections.forEach(section => sectionIO.observe(section));

  addEventListener('scroll', () => {
    if (reduced.matches) return;
    const max = document.documentElement.scrollHeight - innerHeight;
    const p = max > 0 ? scrollY / max : 0;
    root.style.setProperty('--scroll-p', p.toFixed(4));
    root.style.setProperty('--scroll-y', `${scrollY}px`);
  }, { passive: true });

  // Form fields bloom on focus.
  document.querySelectorAll('input, textarea').forEach(fieldEl => {
    fieldEl.addEventListener('focus', () => {
      fieldEl.parentElement?.classList.add('field-live');
      pulse({ strength: .4 });
    });
    fieldEl.addEventListener('blur', () => fieldEl.parentElement?.classList.remove('field-live'));
  });

  // Chat and disclosure toggles get an extra kick.
  document.querySelectorAll('#chatFab, #chatClose, #experienceToggle, #projectsToggle, #certsToggle, #mobileToggle')
    .forEach(button => button.addEventListener('click', event => {
      const r = button.getBoundingClientRect();
      burst(r.left + r.width / 2, r.top + r.height / 2, 1.4);
      if (event.currentTarget === button) pulse({ strength: 1.1, source: button.id });
    }));

  document.querySelectorAll('#certFilters .filter').forEach(filter => {
    filter.addEventListener('click', () => {
      const r = filter.getBoundingClientRect();
      burst(r.left + r.width / 2, r.top + r.height / 2, 1);
    });
  });

  reduced.addEventListener('change', syncLoop);
  fine.addEventListener('change', syncLoop);
  document.addEventListener('visibilitychange', syncLoop);
  syncLoop();
})();
