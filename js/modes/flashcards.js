// Spaced-repetition flashcards (SM-2) across all unlocked worlds.
import { rich } from '../engine/tex.js';
import { store } from '../engine/store.js';
import { sfx } from '../engine/sfx.js';

export function runFlashcards(root, worlds, { onExit, cram = false }) {
  const all = worlds.flatMap((w) => w.flashcards.map((c) => ({ ...c, world: w })));
  // reviews that are due come first, then cards never studied (so the dashboard's "N due" are the first N here)
  let queue = all.filter((c) => store.isDue(c.id)).sort((a, b) => !!store.card(b.id) - !!store.card(a.id));
  if (cram && !queue.length) queue = [...all].sort(() => Math.random() - 0.5);
  let done = 0;

  function render() {
    if (!queue.length) {
      root.innerHTML = `<div class="result"><div class="big">🧠</div><h2>${done ? 'Session complete!' : 'Nothing due right now'}</h2>
        <p>${done ? `You reviewed ${done} card${done > 1 ? 's' : ''}. ` : ''}Cards come back just before you would forget them (spaced repetition).</p>
        <p class="muted">${all.length} cards in your unlocked worlds.</p>
        <div class="rbtns">${all.length ? '<button class="btn ghost cram">Review all anyway</button>' : ''}<button class="btn primary back">Back to map</button></div></div>`;
      root.querySelector('.back').onclick = onExit;
      const cram = root.querySelector('.cram'); if (cram) cram.onclick = () => { queue = [...all].sort(() => Math.random() - 0.5); render(); };
      return;
    }
    const c = queue[0];
    root.innerHTML = `
      <div class="runner" style="--wc:${c.world.color}">
        <header class="rhead"><button class="icon-btn quit">✕</button><div class="bar"><div class="fill" style="width:${(done / (done + queue.length)) * 100}%"></div></div><div class="hud"><span class="xp-chip">${queue.length} left</span></div></header>
        <main class="stage">
          <div class="fc-world">${c.world.icon} ${c.world.name}</div>
          <div class="flashcard"><div class="fc-inner">
            <div class="fc-face front">${rich(c.front)}<div class="fc-hint">tap to flip</div></div>
            <div class="fc-face back">${rich(c.back)}</div>
          </div></div>
        </main>
        <footer class="fb"><div class="fbmsg"></div><div class="fbbtns"><button class="btn primary flip">Show answer</button></div></footer>
      </div>`;
    root.querySelector('.quit').onclick = onExit;
    const card = root.querySelector('.flashcard');
    const flip = () => {
      if (card.classList.contains('flipped')) return;
      sfx('flip'); card.classList.add('flipped');
      root.querySelector('.fbmsg').innerHTML = '<div class="fbx muted">How well did you remember it?</div>';
      root.querySelector('.fbbtns').innerHTML = [['Again', 1, 'bad'], ['Hard', 3, 'warn'], ['Good', 4, 'okay'], ['Easy', 5, 'good']]
        .map(([l, q, cls]) => `<button class="btn grade ${cls}" data-q="${q}">${l}</button>`).join('');
      root.querySelectorAll('.grade').forEach((b) => (b.onclick = () => {
        const q = +b.dataset.q; store.gradeCard(c.id, q); queue.shift();
        if (q < 3) queue.splice(Math.min(3, queue.length), 0, c); else { done++; store.addXP(2); }
        render();
      }));
    };
    card.onclick = flip; root.querySelector('.flip').onclick = flip;
  }
  render();
}
