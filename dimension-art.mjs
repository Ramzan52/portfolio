const tau = 2 * Math.PI;
const range = (n, fn) => Array.from({ length: n }, (_, i) => fn(i));
const ring = (count, fn) => range(count, i => fn(i * tau / count, i));
const loop = (points, offset = 0) => points.map((_, i) => [i + offset, (i + 1) % points.length + offset]);
const chain = points => points.slice(1).map((_, i) => [i, i + 1]);

// Thematic topologies — each section gets a silhouette that reads as its topic.
const codeFrame = [
  [-1.1, -.85, -.2, .3], [1.1, -.85, -.2, -.1], [1.1, .85, .2, .2], [-1.1, .85, .2, -.2],
  [-.55, -.35, .4, .5], [.55, -.35, .4, -.4], [.55, .35, -.3, .35], [-.55, .35, -.3, -.25],
];
const codeEdges = [...loop(range(4, i => i)), ...loop(range(4, i => i), 4), [0, 4], [1, 5], [2, 6], [3, 7]];

const agentHub = [[0, 0, .15, -.2]];
const agentRing = ring(8, (t, i) => [Math.cos(t), Math.sin(t) * .72, .35 * Math.sin(t * 2), .45 * Math.cos(i)]);
const agentTools = ring(4, (t, i) => [1.55 * Math.cos(t), 1.1 * Math.sin(t), -.25, .2 * (i % 2 ? 1 : -1)]);
const aboutPoints = [...agentHub, ...agentRing, ...agentTools];
const aboutEdges = [
  ...range(8, i => [0, 1 + i]),
  ...loop(agentRing, 1),
  ...range(4, i => [1 + i * 2, 9 + i]),
];

const roles = range(6, i => {
  const t = i / 5;
  return [-1.5 + t * 3, .9 - t * 1.7, .25 * Math.sin(t * tau), .35 * Math.cos(t * 3)];
});
const roleMarks = roles.flatMap(([x, y, z, w]) => [
  [x, y, z, w],
  [x + .18, y - .12, z + .1, w - .08],
]);
const expEdges = [
  ...range(5, i => [i * 2, (i + 1) * 2]),
  ...range(6, i => [i * 2, i * 2 + 1]),
];

const screens = [-.7, 0, .7].flatMap((depth, layer) => {
  const w = .85 - layer * .08;
  const h = .55 - layer * .05;
  return [[-w, -h, depth, .2], [w, -h, depth, -.1], [w, h, depth, .15], [-w, h, depth, -.2]];
});
const projectEdges = [
  ...loop(range(4, i => i)),
  ...loop(range(4, i => i), 4),
  ...loop(range(4, i => i), 8),
  [0, 4], [4, 8], [2, 6], [6, 10],
];

const badgeOuter = ring(10, t => [.95 * Math.cos(t), .95 * Math.sin(t), .1, .3 * Math.sin(t * 2)]);
const badgeInner = ring(5, t => [.45 * Math.cos(t), .45 * Math.sin(t), .4, -.25]);
const ribbon = [[-.2, 1.15, -.2, .2], [.2, 1.15, -.2, -.1], [0, 1.55, .15, .05]];
const certPoints = [...badgeOuter, ...badgeInner, ...ribbon];
const certEdges = [
  ...loop(badgeOuter),
  ...loop(badgeInner, 10),
  ...range(5, i => [i * 2, 10 + i]),
  [15, 16], [16, 17], [17, 15],
];

const pulse = ring(28, t => [1.35 * Math.cos(t), .35 * Math.sin(t * 2), .55 * Math.sin(t), .4 * Math.cos(t * 2)]);
const reply = ring(18, t => [.85 * Math.cos(t + .4), .55 * Math.sin(t), -.4 * Math.cos(t), -.3 * Math.sin(t)]);
const contactPoints = [...pulse, ...reply, [0, 0, 0, 0]];
const contactEdges = [...loop(pulse), ...loop(reply, 28), [0, 46], [14, 46], [28, 46]];

const mark = ring(12, t => [.8 * Math.cos(t), .8 * Math.sin(t), .25 * Math.cos(t * 2), .35 * Math.sin(t)]);

export const artwork = {
  hero: {
    label: 'Code + AI',
    image: null,
    colors: ['#9ff6df', '#d7c2ff'], center: [84, 84], size: 28, swing: .9,
    backdrop: '<rect class="art-panel" x="18" y="22" width="132" height="108" rx="14"/><path class="art-mark" d="M42 54h28M42 72h48M42 90h36"/><path class="art-guide" d="M126 48v60M134 56v44"/>',
    view: '0 0 168 168', points: codeFrame, edges: codeEdges, faces: [[0, 1, 2, 3], [4, 5, 6, 7]], dots: [0, 2, 4, 6]
  },
  about: {
    label: 'AI systems',
    image: 'images/section-about.jpg',
    colors: ['#8ef5d8', '#b7b4ff'], center: [160, 78], size: 58, swing: .62,
    backdrop: '<text class="art-label" x="24" y="34">AI agents</text><path class="art-guide" d="M28 48h40M252 110h40"/>',
    points: aboutPoints, edges: aboutEdges, dots: [0, 1, 3, 5, 7, 9, 11, 12]
  },
  experience: {
    label: 'Career path',
    image: 'images/section-experience.jpg',
    colors: ['#ffc199', '#c9b4ff'], center: [160, 78], size: 62, swing: .5,
    backdrop: '<text class="art-label" x="24" y="34">Career path</text><path class="art-guide" d="M40 120H280"/>',
    points: roleMarks, edges: expEdges, dots: [0, 2, 4, 6, 8, 10]
  },
  projects: {
    label: 'Product surfaces',
    image: 'images/section-projects.jpg',
    colors: ['#d0baff', '#ffb3e0'], center: [160, 78], size: 60, swing: .68,
    backdrop: '<text class="art-label" x="24" y="34">Product surfaces</text><path class="art-guide" d="M36 108h48M236 48h48"/>',
    points: screens, edges: projectEdges,
    faces: [[0, 1, 2, 3], [4, 5, 6, 7], [8, 9, 10, 11]], dots: [0, 5, 10]
  },
  certifications: {
    label: 'Credentials',
    image: 'images/section-certs.jpg',
    colors: ['#ffe1a4', '#ffb089'], center: [160, 70], size: 52, swing: .55,
    backdrop: '<text class="art-label" x="24" y="34">Credentials</text><path class="art-guide" d="M48 118h64M208 118h64"/>',
    points: certPoints, edges: certEdges, faces: [range(10, i => i)], dots: [0, 2, 5, 8, 15]
  },
  contact: {
    label: 'Lets connect',
    image: 'images/section-contact.jpg',
    colors: ['#ffbd99', '#ffb0dc'], center: [160, 78], size: 58, swing: .7,
    backdrop: '<text class="art-label" x="24" y="34">Lets connect</text><path class="art-guide" d="M40 78h240"/>',
    points: contactPoints, edges: contactEdges, dots: [0, 7, 14, 21, 28, 37, 46]
  },
  footer: {
    label: 'RA',
    image: null,
    colors: ['#a8ebe8', '#c3b6ff'], center: [60, 60], size: 28, swing: .65,
    backdrop: '<circle class="art-halo" cx="60" cy="60" r="48"/><text class="art-label" x="60" y="66" text-anchor="middle">RA</text>',
    view: '0 0 120 120', points: mark, edges: loop(mark), dots: [0, 3, 6, 9]
  }
};
