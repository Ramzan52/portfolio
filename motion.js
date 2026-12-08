import { artwork } from './dimension-art.mjs';

(() => {
  const scene = document.querySelector('#neuralScene');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const svgNS = 'http://www.w3.org/2000/svg';
  const mounts = [
    ['hero', scene.querySelector('.neural-frame')],
    ['about', document.querySelector('#about > .wrap')],
    ['experience', document.querySelector('#experience > .wrap')],
    ['projects', document.querySelector('#projects > .wrap')],
    ['certifications', document.querySelector('#certifications > .wrap')],
    ['contact', document.querySelector('.contact-side')],
    ['footer', document.querySelector('.footer-inner')]
  ];

  function node(name, attributes) {
    const element = document.createElementNS(svgNS, name);
    for (const [key, value] of Object.entries(attributes)) element.setAttribute(key, value);
    return element;
  }

  const fields = mounts.map(([kind, mount], index) => {
    const art = artwork[kind];
    const svg = node('svg', {
      class: `dimension-art dimension-${kind}`,
      viewBox: art.view || '0 0 320 152',
      'aria-hidden': 'true',
      focusable: 'false'
    });
    const [primary, secondary] = art.colors;
    svg.style.setProperty('--art-ink', primary);
    const gradient = node('linearGradient', {
      id: `art-${kind}`,
      gradientUnits: 'userSpaceOnUse',
      x1: 0,
      x2: art.center[0] * 2,
      y1: art.center[1] * 2,
      y2: 0
    });
    gradient.append(
      node('stop', { offset: 0, 'stop-color': primary }),
      node('stop', { offset: 1, 'stop-color': secondary })
    );
    const defs = node('defs', {});
    defs.append(gradient);
    const base = node('g', { class: 'art-backdrop' });
    base.innerHTML = art.backdrop;
    const fill = `url(#art-${kind})`;
    const faces = (art.faces || []).map(() => node('path', { class: 'art-facet', fill }));
    const lines = [.5, .95].map(opacity => node('path', { class: 'art-edge', fill: 'none', stroke: fill, opacity }));
    const dots = art.dots.map(() => node('circle', { class: 'art-node', fill }));
    svg.append(defs, base, ...faces, ...lines, ...dots);

    const shell = document.createElement('figure');
    shell.className = `art-shell art-shell-${kind}`;
    shell.setAttribute('aria-hidden', 'true');
    if (art.image) {
      const img = document.createElement('img');
      img.src = art.image;
      img.alt = '';
      img.loading = 'lazy';
      img.decoding = 'async';
      img.className = 'art-photo';
      shell.append(img);
    }
    if (art.label) {
      const caption = document.createElement('figcaption');
      caption.className = 'art-caption';
      caption.textContent = art.label;
      shell.append(caption);
    }
    shell.append(svg);

    if (['about', 'experience', 'projects', 'certifications'].includes(kind)) {
      const head = mount.querySelector('.section-heading');
      head.append(shell);
      head.classList.add('has-art');
    } else if (kind === 'contact') {
      mount.append(shell);
    } else {
      mount.prepend(shell);
    }

    return { svg, shell, art, faces, lines, dots, phase: index * .41, energy: 0, hover: 0 };
  });

  function draw(field, time, progress) {
    const { art, phase, energy, hover } = field;
    const [cx, cy] = art.center;
    const kick = energy + hover * .9;
    const a = .38 + art.swing * (.26 * Math.sin(time + phase) + .85 * progress + kick * .55);
    const b = .35 + art.swing * (.21 * Math.cos(time * .78 + phase) - .62 * progress + kick * .42);
    const c = kick * .35 + Math.sin(time * 1.4 + phase) * .08;
    const [ca, sa, cb, sb, cc, sc] = [
      Math.cos(a), Math.sin(a), Math.cos(b), Math.sin(b), Math.cos(c), Math.sin(c)
    ];
    const points = art.points.map(([x, y, z, w]) => {
      const X = x * ca - w * sa;
      const W = x * sa + w * ca;
      const Y = y * cb - z * sb;
      const Z = y * sb + z * cb;
      const Y2 = Y * cc - W * sc;
      const W2 = Y * sc + W * cc;
      const scale = art.size * (1 + kick * .08) * 5 / (5 - W2) * 6 / (6 - Z);
      return { x: cx + X * scale, y: cy + Y2 * scale, depth: Z + W2 };
    });
    const coord = ({ x, y }) => `${x.toFixed(1)} ${y.toFixed(1)}`;
    art.faces?.forEach((face, i) => field.faces[i].setAttribute('d', `M${face.map(p => coord(points[p])).join('L')}Z`));
    const layers = ['', ''];
    art.edges.forEach(([from, to]) => {
      const p = points[from], q = points[to];
      layers[+(p.depth + q.depth >= 0)] += `M${coord(p)}L${coord(q)}`;
    });
    field.lines.forEach((line, i) => line.setAttribute('d', layers[i]));
    art.dots.forEach((index, i) => {
      const { x, y, depth } = points[index];
      field.dots[i].setAttribute('cx', x.toFixed(1));
      field.dots[i].setAttribute('cy', y.toFixed(1));
      field.dots[i].setAttribute('r', (2.1 + (i % 5 === 0 ? 1.85 : .4) + depth * .48 + kick * .9).toFixed(1));
    });
    field.shell.style.setProperty('--art-glow', (0.35 + kick * .55).toFixed(2));
    field.shell.style.transform = `rotateX(${(hover * -5).toFixed(2)}deg) rotateY(${(hover * 7).toFixed(2)}deg) scale(${(1 + kick * .03).toFixed(3)})`;
  }

  const visible = new Set();
  const byElement = new Map(fields.map(field => [field.svg, field]));
  let frame = 0, last = 0, elapsed = 0;
  const stop = () => {
    cancelAnimationFrame(frame);
    frame = last = 0;
  };

  function animate(now) {
    if (!last || now - last >= 1000 / 36) {
      if (last) elapsed += Math.min(60, now - last);
      last = now;
      const y = scrollY;
      const screen = Math.max(1, innerHeight);
      const boost = Number(getComputedStyle(document.documentElement).getPropertyValue('--cursor-boost')) || 0;
      visible.forEach(field => {
        const { top, height, left, width } = field.shell.getBoundingClientRect();
        const progress = Math.min(1, Math.max(-1, 1 - 2 * (top + height / 2) / screen));
        const mx = Number(getComputedStyle(document.documentElement).getPropertyValue('--mx').replace('px', '')) || 0;
        const my = Number(getComputedStyle(document.documentElement).getPropertyValue('--my').replace('px', '')) || 0;
        const near = Math.max(0, 1 - Math.hypot(mx - (left + width / 2), my - (top + height / 2)) / 420);
        field.hover += (near - field.hover) * .18;
        field.energy = Math.max(0, field.energy * .94 + boost * .08 * (0.35 + near));
        draw(field, elapsed * (.0009 + boost * .0008), progress);
      });
      if (visible.has(fields[0])) {
        const progress = Math.min(1, Math.max(0, y / (screen * .85)));
        scene.style.setProperty('--scene-shift', `${progress * 7}%`);
        scene.style.setProperty('--scene-zoom', 1.04 + progress * .18 + boost * .04);
      }
    }
    frame = requestAnimationFrame(animate);
  }

  const resetTilt = () => {
    scene.style.removeProperty('--scene-x');
    scene.style.removeProperty('--scene-y');
  };

  function syncMotion() {
    if (!visible.size || reduced.matches || document.hidden) stop();
    else if (!frame) frame = requestAnimationFrame(animate);
    if (reduced.matches) {
      resetTilt();
      scene.style.removeProperty('--scene-shift');
      scene.style.removeProperty('--scene-zoom');
      fields.forEach(field => {
        field.energy = field.hover = 0;
        field.shell.style.removeProperty('--art-glow');
        field.shell.style.removeProperty('transform');
        draw(field, 0, 0);
      });
    }
  }

  scene.addEventListener('pointermove', event => {
    if (reduced.matches || event.pointerType !== 'mouse') return;
    const { left, top, width, height } = scene.getBoundingClientRect();
    scene.style.setProperty('--scene-x', `${(0.5 - (event.clientY - top) / height) * 12}deg`);
    scene.style.setProperty('--scene-y', `${((event.clientX - left) / width - 0.5) * 14}deg`);
  }, { passive: true });
  scene.addEventListener('pointerleave', resetTilt);

  addEventListener('portfolio:pulse', event => {
    if (reduced.matches) return;
    const strength = event.detail?.strength ?? 1;
    const x = event.detail?.x ?? innerWidth / 2;
    const y = event.detail?.y ?? innerHeight / 2;
    fields.forEach(field => {
      const r = field.shell.getBoundingClientRect();
      const falloff = Math.max(0.2, 1 - Math.hypot(x - (r.left + r.width / 2), y - (r.top + r.height / 2)) / 900);
      field.energy = Math.min(2.4, field.energy + strength * falloff);
    });
    syncMotion();
  });

  const observer = new IntersectionObserver(entries => {
    entries.forEach(({ target, isIntersecting }) => {
      const field = byElement.get(target);
      if (isIntersecting) visible.add(field);
      else visible.delete(field);
    });
    syncMotion();
  });

  fields.forEach(field => {
    draw(field, 0, 0);
    observer.observe(field.svg);
  });
  reduced.addEventListener('change', syncMotion);
  document.addEventListener('visibilitychange', syncMotion);
})();
