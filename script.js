const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const sleep = ms => new Promise(r => setTimeout(r, ms));
const esc = s => s.replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

// Rotating word in the hero headline
const rotator = document.getElementById('rotator');
if (rotator && !reduceMotion) {
  const words = ['AI support assistants', 'payment systems', 'async pipelines', 'reliable APIs', 'insurance platforms'];
  let wi = 0;
  setInterval(() => {
    rotator.classList.add('out');
    setTimeout(() => {
      wi = (wi + 1) % words.length;
      rotator.textContent = words[wi];
      rotator.classList.remove('out');
    }, 300);
  }, 2400);
}

// Terminal: types an intro, then accepts commands
const term = document.getElementById('term');
const termInput = document.getElementById('term-input');
if (term) {
  const prompt = '<span class="p">❯</span> ';
  const intro = [
    { cmd: 'whoami' },
    { out: '<span class="c">ali-emadi-valiki</span>: backend engineer, 6+ yrs' },
  ];

  const blogLink = document.querySelector('.nav a[href$="/blog/"]');
  const link = (href, text, ext) => `<a href="${href}"${ext ? ' target="_blank" rel="noopener"' : ''}>${text}</a>`;
  const resumeHref = 'Resume.pdf';

  const commands = {
    help: () => [
      'available commands:',
      '  <span class="c">whoami</span>     who is this',
      '  <span class="c">projects</span>   what I am building',
      '  <span class="c">stack</span>      tools I use',
      `  <span class="c">blog</span>       ${blogLink ? 'read my writing' : 'my writing (coming soon)'}`,
      '  <span class="c">contact</span>    get in touch',
      '  <span class="c">resume</span>     download my résumé',
      '  <span class="c">clear</span>      clear the screen',
    ],
    whoami: () => ['<span class="c">ali-emadi-valiki</span>: backend engineer, 6+ yrs', 'python backends for SaaS, finance and insurance'],
    projects: () => [
      `<span class="ok">callingow/</span>       AI assistant for support, sales &amp; marketing → ${link('#callingow', 'see more')}`,
      `<span class="ok">agah-insurance/</span>  five python services for an insurance platform → ${link('#work', 'see more')}`,
    ],
    stack: () => ['<span class="v">python</span> · <span class="v">mongodb</span> · flask · redis · elasticsearch · celery', 'docker · ansible · aws lambda · pytest'],
    blog: () => {
      if (!blogLink) return ['the first post is on its way. check back soon.'];
      setTimeout(() => { location.href = blogLink.href; }, 400);
      return ['opening the blog…'];
    },
    contact: () => [
      `email     ${link('mailto:ali.emadivaliki@gmail.com', 'ali.emadivaliki@gmail.com')}`,
      `linkedin  ${link('https://linkedin.com/in/ali-emadi-valiki/', 'in/ali-emadi-valiki', true)}`,
      `github    ${link('https://github.com/valikii', 'valikii', true)}`,
    ],
    resume: () => {
      const a = document.createElement('a');
      a.href = resumeHref; a.download = '';
      document.body.appendChild(a); a.click(); a.remove();
      return ['<span class="ok">downloading Resume.pdf ✓</span>'];
    },
    ls: args => args.includes('-a') || args.includes('-la') || args.includes('-al')
      ? ['projects/  Resume.pdf  .secrets', '<span class="v">.secrets</span>: nice try.']
      : ['projects/  Resume.pdf'],
    cat: args => {
      const f = args[0] || '';
      if (f.includes('stack')) return commands.stack();
      if (f.includes('secret')) return ['permission denied. it is a secret for a reason.'];
      if (f.toLowerCase().includes('resume')) return ['binary file. try <span class="c">resume</span> instead.'];
      return [f ? `cat: ${esc(f)}: no such file` : 'cat: missing file name'];
    },
    ping: args => [(args[0] || '').includes('callingow') ? '<span class="ok">callingow.ir is live ✓</span>' : `ping: ${esc(args[0] || 'missing host')}: try callingow.ir`],
    sudo: args => {
      if (args.join(' ').startsWith('hire')) {
        setTimeout(() => { location.href = 'mailto:ali.emadivaliki@gmail.com?subject=Let%27s%20work%20together'; }, 600);
        return ['<span class="ok">permission granted ✓</span> opening your mail client…'];
      }
      return ['nice try. but you could <span class="c">sudo hire ali</span>.'];
    },
    cd: () => ['this is a website, not a server. but I can build you one.'],
    exit: () => ['there is no exit. only <span class="c">contact</span>.'],
    echo: args => [esc(args.join(' '))],
    date: () => [new Date().toString()],
  };
  const names = Object.keys(commands);

  let log = '';
  let current = '';
  let ready = false;
  const history = [];
  let hi = 0;

  const render = () => {
    term.innerHTML = log + (ready ? prompt + `<span class="c">${esc(current)}</span>` : '') + '<span class="cur"></span>';
    term.scrollTop = term.scrollHeight;
  };

  const run = raw => {
    const line = raw.trim();
    log += prompt + `<span class="c">${esc(raw)}</span>\n`;
    if (!line) return;
    history.push(line); hi = history.length;
    const [name, ...args] = line.split(/\s+/);
    const cmd = name.toLowerCase();
    if (cmd === 'clear') { log = ''; return; }
    const fn = commands[cmd];
    const out = fn ? fn(args) : [`command not found: ${esc(name)}. type <span class="c">help</span>`];
    log += out.join('\n') + '\n';
  };

  const intoReady = () => {
    if (ready) return;
    log = intro.map(s => s.cmd ? prompt + `<span class="c">${s.cmd}</span>` : s.out).join('\n') + '\n'
      + '<span class="hint">type <span class="c">help</span> and press enter</span>\n';
    ready = true;
    render();
  };

  async function typeIntro() {
    if (reduceMotion) return intoReady();
    for (const step of intro) {
      if (ready) return;
      if (step.cmd) {
        log += prompt; render(); await sleep(450);
        for (const ch of step.cmd) {
          if (ready) return;
          log += `<span class="c">${ch}</span>`; render(); await sleep(45 + Math.random() * 60);
        }
        log += '\n'; await sleep(250);
        if (ready) return;
      } else {
        log += step.out + '\n'; render(); await sleep(180);
      }
    }
    intoReady();
  }
  typeIntro();

  if (termInput) {
    const terminal = term.closest('.terminal');
    terminal.addEventListener('click', e => {
      if (e.target.closest('a')) return;
      intoReady();
      termInput.focus({ preventScroll: true });
    });
    termInput.addEventListener('focus', () => terminal.classList.add('focused'));
    termInput.addEventListener('blur', () => terminal.classList.remove('focused'));
    termInput.addEventListener('input', () => {
      intoReady();
      current = termInput.value; render();
    });
    termInput.addEventListener('keydown', e => {
      intoReady();
      if (e.key === 'Enter') {
        e.preventDefault();
        run(current); current = ''; termInput.value = ''; render();
      } else if (e.key === 'ArrowUp' && history.length) {
        e.preventDefault();
        hi = Math.max(0, hi - 1); current = termInput.value = history[hi]; render();
      } else if (e.key === 'ArrowDown' && history.length) {
        e.preventDefault();
        hi = Math.min(history.length, hi + 1); current = termInput.value = history[hi] || ''; render();
      } else if (e.key === 'Tab' && current.trim() && !current.includes(' ')) {
        const match = names.filter(n => n.startsWith(current.trim().toLowerCase()));
        if (match.length === 1) { e.preventDefault(); current = termInput.value = match[0] + ' '; render(); }
      } else if (e.key === 'l' && e.ctrlKey) {
        e.preventDefault(); log = ''; render();
      }
    });
  }
}

// Scroll reveal + count-up
const countUp = el => {
  const target = +el.dataset.count, suffix = el.dataset.suffix || '';
  if (reduceMotion) return;
  const start = performance.now(), dur = 1400;
  const tick = now => {
    const t = Math.min((now - start) / dur, 1);
    el.textContent = Math.round(target * (1 - Math.pow(1 - t, 3))) + suffix;
    if (t < 1) requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
};

const io = new IntersectionObserver(entries => {
  for (const e of entries) {
    if (!e.isIntersecting) continue;
    e.target.classList.add('in');
    e.target.querySelectorAll('[data-count]').forEach(countUp);
    io.unobserve(e.target);
  }
}, { threshold: 0.15 });
document.querySelectorAll('.reveal').forEach(el => io.observe(el));

// Cursor spotlight on cards
document.querySelectorAll('.spot').forEach(card => {
  card.addEventListener('pointermove', e => {
    const r = card.getBoundingClientRect();
    card.style.setProperty('--x', `${e.clientX - r.left}px`);
    card.style.setProperty('--y', `${e.clientY - r.top}px`);
  });
});
