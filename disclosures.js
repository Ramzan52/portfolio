(() => {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const ease = 'cubic-bezier(.22, 1, .36, 1)';

  function createList(grid) {
    const cards = [...grid.children];
    const viewport = document.createElement('div');
    viewport.className = 'disclosure-viewport';
    grid.before(viewport);
    viewport.append(grid);
    grid.dataset.ready = '';
    if (grid.classList.contains('more')) grid.classList.add('show');
    let animations = [];
    let revision = 0;

    function show(next, animate = true) {
      const current = cards.filter(card => !card.hidden);
      const currentSet = new Set(current);
      const target = new Set(next);
      const from = viewport.hidden ? 0 : viewport.getBoundingClientRect().height;
      const opacity = animations.length
        ? new Map(current.map(card => [card, Number(getComputedStyle(card).opacity)]))
        : new Map();
      const step = ++revision;
      animations.forEach(animation => animation.cancel());
      animations = [];

      const applyTarget = () => {
        cards.forEach(card => {
          card.hidden = !target.has(card);
          card.inert = card.hidden;
        });
        viewport.hidden = !next.length;
      };
      const finish = () => {
        if (step !== revision) return;
        applyTarget();
        viewport.removeAttribute('data-animating');
        animations.forEach(animation => animation.cancel());
        animations = [];
      };
      cards.forEach(card => {
        if (target.has(card)) card.classList.add('in');
      });
      applyTarget();
      if (!animate || reduced.matches || !viewport.animate) {
        finish();
        return;
      }

      const to = viewport.hidden ? 0 : viewport.getBoundingClientRect().height;
      // When collapsing, keep outgoing cards painted until the animation
      // finishes, but remove their controls from keyboard and assistive navigation.
      const shrinking = next.length < current.length && next.every((card, i) => card === current[i]);
      const outgoing = shrinking ? current.filter(card => !target.has(card)) : [];
      outgoing.forEach(card => { card.hidden = false; });
      viewport.hidden = !next.length && !outgoing.length;

      if (Math.abs(to - from) > 1) {
        viewport.dataset.animating = '';
        animations.push(viewport.animate(
          [{ height: `${from}px` }, { height: `${to}px` }],
          { duration: 420, easing: ease, fill: 'both' }
        ));
      } else {
        viewport.removeAttribute('data-animating');
      }
      outgoing.forEach(card => {
        animations.push(card.animate(
          [{ opacity: opacity.get(card) ?? 1, translate: '0 0' }, { opacity: 0, translate: '0 -9px' }],
          { duration: 210, easing: 'ease-out', fill: 'both' }
        ));
      });
      next.filter(card => !currentSet.has(card) || opacity.get(card) < .99).forEach((card, index) => {
        animations.push(card.animate(
          [{ opacity: opacity.get(card) ?? 0, translate: '0 12px', scale: '.985' }, { opacity: 1, translate: '0 0', scale: '1' }],
          { duration: 310, delay: Math.min(index, 4) * 24, easing: ease, fill: 'both' }
        ));
      });

      if (animations.length) Promise.allSettled(animations.map(animation => animation.finished)).then(finish);
      else finish();
    }

    reduced.addEventListener('change', () => {
      if (reduced.matches && animations.length) animations.forEach(animation => animation.finish());
    });
    return { cards, viewport, show };
  }

  function updateButton(button, open, label) {
    button.setAttribute('aria-expanded', String(open));
    button.firstChild.textContent = label;
    button.lastChild.textContent = open ? '−' : '+';
  }

  function prepareButton(button, grid) {
    const label = document.createElement('span');
    const icon = document.createElement('span');
    icon.className = 'disclosure-icon';
    icon.setAttribute('aria-hidden', 'true');
    button.replaceChildren(label, icon);
    button.classList.add('disclosure-toggle');
    button.setAttribute('aria-controls', grid.id);
    button.type = 'button';
  }

  function bindDisclosure(gridId, buttonId, moreLabel, lessLabel) {
    const grid = document.getElementById(gridId);
    const button = document.getElementById(buttonId);
    const { cards, viewport, show } = createList(grid);
    prepareButton(button, grid);
    viewport.before(button);
    let open = false;
    updateButton(button, open, moreLabel);
    show([], false);
    button.addEventListener('click', () => {
      open = !open;
      updateButton(button, open, open ? lessLabel : moreLabel);
      show(open ? cards : []);
    });
  }

  bindDisclosure('moreExperience', 'experienceToggle', 'View all experience', 'Show fewer roles');
  bindDisclosure('moreProjects', 'projectsToggle', 'View all projects', 'Show fewer projects');

  const grid = document.querySelector('#certGrid');
  const button = document.querySelector('#certsToggle');
  const filters = [...document.querySelectorAll('#certFilters [data-filter]')];
  const count = document.querySelector('#certCount');
  const { cards, viewport, show } = createList(grid);
  const controls = document.createElement('div');
  controls.className = 'cert-controls';
  viewport.before(controls);
  controls.append(count, button);
  prepareButton(button, grid);
  count.setAttribute('role', 'status');
  let filter = 'all';
  let open = false;

  function applyCerts(animate) {
    const matched = cards.filter(card => filter === 'all' || card.dataset.issuer === filter);
    const next = open ? matched : matched.slice(0, 5);
    filters.forEach(control => {
      const active = control.dataset.filter === filter;
      control.classList.toggle('active', active);
      control.setAttribute('aria-pressed', String(active));
    });
    button.hidden = matched.length <= 5;
    updateButton(button, open, open ? 'Show recent 5' : `View all ${matched.length} certifications`);
    count.textContent = `Showing ${next.length} of ${matched.length} certifications`;
    show(next, animate);
  }

  filters.forEach(control => control.addEventListener('click', () => {
    if (control.dataset.filter === filter) return;
    filter = control.dataset.filter;
    open = false;
    applyCerts(true);
  }));
  button.addEventListener('click', () => {
    open = !open;
    applyCerts(true);
  });
  applyCerts(false);
})();
