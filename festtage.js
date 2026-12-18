// The SVG crops the two parts of the existing transparent logo without redrawing them.
const greetings = {
  christmas: ['Frohe Weihnachten!', 'Wir wünschen Euch und Euren Liebsten besinnliche Feiertage und viel Zeit füreinander.'],
  eve: ['Guten Rutsch!', 'Kommt gut ins neue Jahr! Wir wünschen Euch Glück, Gesundheit und viele schöne Momente für 2027.'],
  january: ['Frohes neues Jahr!', 'Wir wünschen Euch Glück, Gesundheit und viele schöne Momente. Auf ein Wiedersehen in der Schnittkaue!']
};

const repeat = (n, fn) => Array.from({length: n}, (_, i) => fn(i)).join('');

function spruce() {
  const colors = ['#ff3455','#ffc545','#03e0b0','#159dff','#ff3faa'];
  // Each wire follows a quadratic curve. The second runs behind the white tower.
  const strings = [
    [202,87,244,99,277,81,6],
    [174,136,246,151,304,124,10],
    [151,178,224,202,326,172,13]
  ];
  const bulbs = strings.map(([x,y,a,b,u,v,count],row) =>
    `<path d="M${x} ${y}Q${a} ${b} ${u} ${v}" stroke="#111" stroke-width="1.8" fill="none"/>` +
    repeat(count, i => {
      const t = (i+.35)/(count-.3), k = 1-t;
      const px = k*k*x + 2*k*t*a + t*t*u, py = k*k*y + 2*k*t*b + t*t*v;
      if (row === 1 && Math.abs(px - 240) < 33) return '';
      const c = colors[(i + row*2) % colors.length];
      return `<g transform="translate(${px} ${py}) rotate(${Math.sin(i*7+row)*24})">
        <path stroke="#111" stroke-width="4" d="M0 0v5"/>
        <g class="sk-bulb" style="color:${c};animation-delay:-${(i*7+row)%13/10}s">
          <circle cy="7" r="13" fill="currentColor" mask="url(#sk-soft)"/>
          <ellipse cy="7" rx="3.6" ry="4.6" fill="currentColor"/>
          <ellipse cx="-.7" cy="6" rx="1.2" ry="2.2" fill="#fff"/>
        </g></g>`;
    })).join('');
  return `<path fill="#095438" d="M240 41 L294 100 H275 L321 150 H296 L350 204 H130 L184 150 H159 L205 100 H186Z"/>
    ${bulbs}
    <path d="M240 18L244 30L257 30L247 38L250 50L240 43L230 50L233 38L223 30L236 30Z" fill="#fff"/>`;
}

function firework(x, y, radius, color, highlight, delay) {
  // Alternate long curved trails and shorter dotted rays, with a luminous core.
  const rays = repeat(42, i => {
    const angle = i*2.4;
    const length = radius*(.48 + .52*(.5+.5*Math.cos(i*13.72)));
    const dx = Math.cos(angle)*length, dy = Math.sin(angle)*length;
    const end = dy+length*.18;
    const trail = `M${dx*.1} ${dy*.1} Q${dx*.68} ${dy*.64} ${dx} ${end}`;
    return `<path d="${trail}" stroke="${i%5 ? color : highlight}" stroke-width="${i%3 ? 1.4 : 2}"
      stroke-dasharray="${i%2 ? '1 5' : '24 3 6 4 1 4'}"/>
      <circle cx="${dx}" cy="${end}" r="${i%3 ? 1.35 : 2.2}" fill="${i%3 ? highlight : color}"/>`;
  });
  return `<g transform="translate(${x} ${y})">
    <g class="sk-burst" style="animation-delay:${delay}s,${2.3+delay}s" fill="none" stroke-linecap="round">
      <circle r="${radius}" fill="${color}" opacity=".36" mask="url(#sk-soft)"/>
      <g style="filter:drop-shadow(0 0 2.5px ${color})">${rays}</g>
      <circle r="${radius*.26}" fill="${highlight}" mask="url(#sk-soft)"/>
      <circle r="3" fill="white"/>
    </g></g>`;
}

function illustration(winter) {
  const pink = ['#ff008e','#ff8ad7'], blue = ['#007aff','#48edff'];
  return `<svg class="sk-art" viewBox="0 0 480 300" aria-hidden="true">
    <defs>
      <radialGradient id="sk-glow">
        <stop stop-color="white"/><stop offset="1" stop-color="white" stop-opacity="0"/>
      </radialGradient>
      <mask id="sk-soft" maskContentUnits="objectBoundingBox"><circle cx=".5" cy=".5" r=".5" fill="url(#sk-glow)"/></mask>
    </defs>
    ${winter ? spruce() :
      firework(128,115,85,...pink,-.56) + firework(343,94,78,...blue,-1) +
      firework(230,56,45,...blue,-.34) + firework(374,184,47,...pink,-1.42)}
    <svg x="190" y="106" width="100" height="80" viewBox="240 50 128 110">
      <image href="assets/logo.png" width="600" height="409.2"/>
    </svg>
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
