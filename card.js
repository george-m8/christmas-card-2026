// Christmas card terminal: take an order, print a twinkly tree, then the message.

const REDUCED_MOTION = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// The three "heartfelt" card fillings. {THING} becomes their favourite thing.
const MESSAGES = [
  'Hope your Christmas is full of {THING}. Not a little bit of {THING}. An unreasonable, structurally concerning amount of {THING}. {THING} in the stocking, {THING} on the table, {THING} as far as the eye can see. You deserve nothing less.',
  'We wrote to Santa and asked for one thing: that your Christmas be absolutely overflowing with {THING}. He said that was "a bit much". We said you ARE a bit much, and that is exactly why we love you.',
  'May your Christmas be merry, your mince pies be warm, and your heart be so full of {THING} that scientists come to study you. Glowing reports only. Literally, you will be glowing.',
];

// Glyph pools for the tree: letters, numbers and assorted nonsense.
const LEAVES = 'AEKMNRSVWXYZaekmnsvwxz0123456789#%&$@§¶ΔΣΩπµ∂≈¤¥£€×÷±=+~^*<>{}[]?!;:';
const SPARKLE_CYCLE = ['.', '·', '+', '*', '✦', '*', '+', '·'];
const LIGHT_GLYPHS = ['o', 'O', '0', '@', 'ø', '°'];
const LIGHT_COLOURS = ['red', 'green', 'gold'];
const STAR_CYCLE = ['★', '✶', '✷', '✦', '*', '✦', '✷', '✶'];

// Three tiers of branches, each a list of row widths
const TIERS = [
  [3, 5, 7, 9],
  [5, 7, 9, 11, 13, 15],
  [9, 11, 13, 15, 17, 19, 21],
];

const pick = (list) => list[Math.floor(Math.random() * list.length)];
const wait = (ms) => new Promise((resolve) => setTimeout(resolve, REDUCED_MOTION ? 0 : ms));

// ---------- Printer effect ----------

// Reveal an element in little jerks, like a receipt printer feeding paper.
function printEl(el, { step = 14, interval = 70 } = {}) {
  return new Promise((resolve) => {
    el.hidden = false;
    if (REDUCED_MOTION) {
      el.classList.add('printed');
      el.style.maxHeight = 'none';
      return resolve();
    }

    el.classList.add('printing');
    const target = el.scrollHeight;
    let height = 0;

    const timer = setInterval(() => {
      height = Math.min(height + step, target);
      el.style.maxHeight = height + 'px';
      keepBottomInView();

      if (height >= target) {
        clearInterval(timer);
        el.classList.remove('printing');
        el.classList.add('printed');
        el.style.maxHeight = 'none';
        setTimeout(resolve, 80);
      }
    }, interval);
  });
}

async function printAll(els, opts) {
  for (const el of els) {
    await printEl(el, opts);
  }
}

// Once the receipt is taller than the screen, follow the paper as it prints.
function keepBottomInView() {
  const overflow = document.documentElement.scrollHeight - window.innerHeight;
  if (overflow > window.scrollY) {
    window.scrollTo({ top: overflow, behavior: REDUCED_MOTION ? 'auto' : 'smooth' });
  }
}

// Collapse the order form away before the card prints.
function tearOff(el) {
  return new Promise((resolve) => {
    el.style.maxHeight = el.scrollHeight + 'px';
    el.style.overflow = 'hidden';
    void el.offsetHeight; // commit the start height so the transition runs
    el.classList.add('tearing');
    setTimeout(() => {
      el.hidden = true;
      resolve();
    }, REDUCED_MOTION ? 0 : 520);
  });
}

// ---------- Tree ----------

function cell(text, className) {
  const span = document.createElement('span');
  span.textContent = text;
  if (className) span.className = className;
  return span;
}

function leaf() {
  const roll = Math.random();
  const tone = roll < 0.15 ? ' green' : roll < 0.4 ? ' soft' : '';
  return cell(pick(LEAVES), 'leaf' + tone);
}

function buildTree(container) {
  const rows = [];
  const addRow = (cells) => {
    const row = document.createElement('div');
    row.className = 'tree-row print';
    cells.forEach((c) => row.appendChild(c));
    container.appendChild(row);
    rows.push(row);
  };

  addRow([cell('★', 'star')]);

  TIERS.forEach((tier) => {
    tier.forEach((width) => {
      const cells = [];
      for (let i = 0; i < width; i++) {
        const isEdge = width > 1 && (i === 0 || i === width - 1);
        if (isEdge) {
          cells.push(cell(i === 0 ? '/' : '\\', 'edge'));
          continue;
        }
        const roll = Math.random();
        if (roll < 0.14) {
          const light = cell(pick(LIGHT_GLYPHS), 'light ' + pick(LIGHT_COLOURS));
          if (Math.random() < 0.5) light.classList.add('on');
          cells.push(light);
        } else if (roll < 0.24) {
          const sparkle = cell('·', 'sparkle');
          sparkle.dataset.phase = Math.floor(Math.random() * SPARKLE_CYCLE.length);
          cells.push(sparkle);
        } else {
          cells.push(leaf());
        }
      }
      addRow(cells);
    });
  });

  addRow([...'|#|'].map((ch) => cell(ch, 'trunk')));
  addRow([...'|#|'].map((ch) => cell(ch, 'trunk')));
  addRow([...'~-~=~-~=~-~=~-~'].map((ch) => cell(ch, 'ground')));

  return rows;
}

function startTwinkling(container) {
  if (REDUCED_MOTION) return;

  const star = container.querySelector('.star');
  const lights = [...container.querySelectorAll('.light')];
  const sparkles = [...container.querySelectorAll('.sparkle')];
  const leaves = [...container.querySelectorAll('.leaf')];
  let tick = 0;

  setInterval(() => {
    tick++;
    star.textContent = STAR_CYCLE[tick % STAR_CYCLE.length];

    sparkles.forEach((s) => {
      const phase = (Number(s.dataset.phase) + tick) % SPARKLE_CYCLE.length;
      s.textContent = SPARKLE_CYCLE[phase];
    });

    // Flip a handful of lights on/off, now and then swapping their bulb shape
    for (let i = 0; i < Math.ceil(lights.length / 5); i++) {
      const light = pick(lights);
      light.classList.toggle('on');
      if (Math.random() < 0.3) light.textContent = pick(LIGHT_GLYPHS);
    }

    // A few needles shimmer into different glyphs
    for (let i = 0; i < 4; i++) {
      pick(leaves).textContent = pick(LEAVES);
    }
  }, 220);
}

// ---------- Message ----------

// Build the message with DOM nodes so the user's text is never treated as HTML.
function fillMessage(el, thing) {
  const template = pick(MESSAGES);
  template.split('{THING}').forEach((part, i) => {
    if (i > 0) {
      const strong = document.createElement('strong');
      strong.textContent = thing;
      el.appendChild(strong);
    }
    el.appendChild(document.createTextNode(part));
  });
}

// ---------- Flow ----------

async function playCard(name, thing) {
  const intake = document.getElementById('intake');
  const card = document.getElementById('card');
  const tree = document.getElementById('tree');
  const message = document.getElementById('message');

  await tearOff(intake);

  document.getElementById('greeting-name').textContent = name;
  card.hidden = false;
  const rows = buildTree(tree);
  await printAll(rows, { step: 10, interval: 45 });
  startTwinkling(tree);
  await printEl(document.getElementById('greeting'));

  // Let them enjoy the tree before the receipt feeds on
  await wait(2200);

  fillMessage(document.getElementById('message-text'), thing);
  message.hidden = false;
  await printAll(message.querySelectorAll('.print'), { step: 12, interval: 70 });
  await wait(400);
  await printEl(document.getElementById('signoff'));
}

document.addEventListener('DOMContentLoaded', async () => {
  const form = document.getElementById('card-form');
  const nameInput = document.getElementById('name');
  const thingInput = document.getElementById('thing');
  const error = document.getElementById('form-error');

  let submitted = false;
  form.addEventListener('submit', (event) => {
    event.preventDefault();
    if (submitted) return;

    const name = nameInput.value.trim();
    const thing = thingInput.value.trim();
    if (!name || !thing) {
      error.textContent = !name ? '! need a name for the card' : '! need a favourite thing';
      (!name ? nameInput : thingInput).focus();
      return;
    }

    submitted = true;
    error.textContent = '';
    nameInput.blur();
    thingInput.blur();
    playCard(name, thing);
  });

  await wait(300);
  await printEl(document.querySelector('.receipt-header'));
  await printEl(form);
  nameInput.focus({ preventScroll: true });
});
