// The SVG crops the two parts of the existing transparent logo without redrawing them.
const greetings = {
  christmas: ['Frohe Weihnachten!', 'Wir wünschen Euch und Euren Liebsten besinnliche Feiertage und viel Zeit füreinander.'],
  eve: ['Guten Rutsch!', 'Kommt gut ins neue Jahr! Wir wünschen Euch Glück, Gesundheit und viele schöne Momente für 2027.'],
  january: ['Frohes neues Jahr!', 'Wir wünschen Euch Glück, Gesundheit und viele schöne Momente. Auf ein Wiedersehen in der Schnittkaue!']
};

const repeat = (n, fn) => Array.from({length: n}, (_, i) => fn(i)).join('');
const star = (x, y, size, color = '#ffdb91') =>
  `<path transform="translate(${x} ${y}) scale(${size / 10})" fill="${color}"
     d="M0 -12 Q1 -1 8 0 Q1 1 0 12 Q-1 1 -8 0 Q-1 -1 0 -12"/>`;

function sky(winter) {
  // Seed the scene so it stays still on rotation and resize.
  let seed = 49;
  const rand = () => (seed = seed * 16807 % 2147483647) / 2147483647;
  const dust = repeat(180, () => {
    const x = rand()*480, y = rand()*300;
    if (Math.abs(x-240) < (y > 210 ? 120 : 41)) return '';
    return `<circle cx="${x}" cy="${y}" r="${rand()**3*1.6+.35}" fill="${winter ? '#e5faff' : '#ffe5ae'}" opacity="${.19+rand()*.65}"/>`;
  });
  const forest = repeat(3, layer => {
    const trees = repeat(36, i => {
      const x = i*14 + rand()*7;
      const h = (Math.abs(x-240)/240)**2 * (65+rand()*120) + rand()*28 - layer*30;
      if (h < 20) return '';
      return `<path transform="translate(${x} 301) scale(${h/100})"
        d="M0 -100 L-6 -73 -3 -74 -11 -56 -6 -58 -16 -37 -10 -40 -21 -16 -14 -18 -25 0 H25 L14 -18 21 -16 10 -40 16 -37 6 -58 11 -56 3 -74 6 -73Z"/>`;
    });
    return `<g fill="${['#325e5c','#173f40','#0a2427'][layer]}" opacity=".58">${trees}</g>`;
  });
  return (winter ? `<g mask="url(#sk-fade)">${forest}</g>` : '') + dust +
    [[53,87,6],[102,171,8],[387,194,5],[340,46,5],[432,149,9],[151,57,4],[73,236,4],[369,256,7]]
      .map(s => star(...s)).join('');
}

function spruce() {
  const edge = 'M240 48 Q219 85 185 104 L205 102 Q187 126 155 144 L181 140 Q160 166 122 190 Q148 197 174 194';
  const colors = ['#fa7072','#ffd36b','#57eacc','#77baff','#ff98bf'];
  // Coordinates follow the three looping strands. Stagger the colors on each row.
  const strings = [
    [194,100,240,74,286,100,7],
    [162,140,237,157,313,126,10],
    [135,185,223,218,341,176,14]
  ];
  const bulbs = strings.map(([x,y,a,b,u,v,count],row) =>
    `<path d="M${x} ${y}Q${a} ${b} ${u} ${v}" stroke="#c6a066" stroke-width="1.3" fill="none"/>` +
    repeat(count, i => {
      const t = (i+.35)/(count-.3), k = 1-t;
      const px = k*k*x + 2*k*t*a + t*t*u, py = k*k*y + 2*k*t*b + t*t*v;
      const c = colors[(i + row*2) % colors.length];
      return `<g transform="translate(${px} ${py}) rotate(${Math.sin(i*7+row)*27})">
        <path stroke="#cba673" stroke-width="3" d="M0 0v5"/>
        <g class="sk-bulb" style="color:${c};animation-delay:-${(i*7+row)%13/10}s">
          <circle cy="7" r="14" fill="currentColor" mask="url(#sk-soft)"/>
          <ellipse cy="7" rx="3.3" ry="4.3" fill="currentColor"/>
          <ellipse cx="-.7" cy="6" rx="1.1" ry="2" fill="#ffffec"/>
        </g></g>`;
    })).join('');
  return `<g fill="none" stroke="url(#sk-gold)" stroke-linejoin="round" stroke-linecap="round" stroke-width="2">
      <path d="${edge}"/><path transform="translate(480 0) scale(-1 1)" d="${edge}"/>
    </g>${bulbs}
    <circle cx="240" cy="39" r="42" fill="url(#sk-halo)"/>
    <path d="M240 19L244 32L258 32L247 41L251 54L240 46L229 54L233 41L222 32L236 32Z" fill="url(#sk-gold)"/>
    ${star(240,37,9,'#fffbe8')}`;
}

function firework(x, y, radius, color, delay) {
  const sparks = repeat(44, i => {
    const angle = i*2.4, length = radius*(.48 + .52*(.5+.5*Math.cos(i*13.72)));
    const dx = Math.cos(angle)*length, dy = Math.sin(angle)*length;
    const end = dy+length*.19;
    return `<path d="M${dx*.18} ${dy*.18} Q${dx*.7} ${dy*.65} ${dx} ${end}"
      stroke="${i%4 ? color : '#fff1c3'}" stroke-width="${i%3 ? 1 : 1.7}" stroke-dasharray="${i%2 ? '1 4' : '19 3 2 4 1 5'}"/>
      <circle cx="${dx}" cy="${end}" r="${i%3 ? 1.2 : 2}" fill="${color}"/>`;
  });
  return `<g transform="translate(${x} ${y})">
    <g class="sk-burst" style="animation-delay:${delay}s,${2.3+delay}s" fill="none" stroke-linecap="round">
      <circle r="${radius}" fill="url(#sk-halo)" opacity=".55"/>${sparks}${star(0,0,14,'#fff6db')}
    </g></g>`;
}

function illustration(winter) {
  return `<svg class="sk-art" viewBox="0 0 480 300" aria-hidden="true">
    <defs>
      <linearGradient id="sk-gold" x2="1" y2=".6">
        <stop stop-color="#b7813c"/><stop offset=".46" stop-color="#fff3bc"/><stop offset="1" stop-color="#d89e52"/>
      </linearGradient>
      <linearGradient id="sk-trees" x2="0" y2="1">
        <stop offset=".76" stop-color="white"/><stop offset="1" stop-color="black"/>
      </linearGradient>
      <mask id="sk-fade"><rect width="480" height="300" fill="url(#sk-trees)"/></mask>
      <radialGradient id="sk-glow">
        <stop stop-color="white" stop-opacity=".85"/><stop offset="1" stop-color="white" stop-opacity="0"/>
      </radialGradient>
      <mask id="sk-soft" maskContentUnits="objectBoundingBox"><circle cx=".5" cy=".5" r=".5" fill="url(#sk-glow)"/></mask>
      <radialGradient id="sk-halo">
        <stop stop-color="#ffc465" stop-opacity=".65"/><stop offset="1" stop-color="#dc9441" stop-opacity="0"/>
      </radialGradient>
    </defs>
    ${sky(winter)}
    ${winter ? '' : firework(117,119,83,'#ffb490',-.56) + firework(351,95,88,'#f9d38c',-1) +
      firework(226,49,47,'#9ccfff',-.34) + firework(394,206,43,'#e398ae',-1.42)}
    <svg x="190" y="106" width="100" height="80" viewBox="240 50 128 110">
      <image href="assets/logo.png" width="600" height="409.2"/>
    </svg>
    ${winter ? spruce() : ''}
    <svg x="87" y="220" width="306" height="73" viewBox="45 184 510 145">
      <image href="assets/logo.png" width="600" height="409.2"/>
    </svg>
  </svg>`;
}

export function showGreeting(phase) {
  const [title, message] = greetings[phase];
  const modal = document.createElement('dialog');
  modal.className = 'sk-greeting';
  modal.dataset.phase = phase;
  modal.setAttribute('aria-labelledby', 'sk-title');
  modal.setAttribute('aria-describedby', 'sk-message');
  modal.innerHTML = `<div class="sk-card">
    <button class="sk-close" type="button" aria-label="Gruß schließen" autofocus>
      <svg width="20" height="20" viewBox="0 0 20 20" aria-hidden="true"><path stroke="currentColor" stroke-width="1.5" d="M3 3L17 17M3 17L17 3"/></svg>
    </button>
    ${illustration(phase === 'christmas')}
    <div class="sk-words">
      <h2 id="sk-title">${title}</h2>
      <p id="sk-message">${message}</p>
      <div class="sk-sign">Euer Schnittkaue-Team</div>
      <button class="sk-return" type="button">Zur Website</button>
    </div>
  </div>`;
  document.body.append(modal);
  modal.addEventListener('click', event => {
    if (event.target === modal || event.target.closest('button')) modal.close();
  });
  modal.addEventListener('close', () => modal.remove(), {once:true});
  modal.showModal();
}
