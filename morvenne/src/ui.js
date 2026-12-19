// Interface : HUD, messages, sous-titres, documents, journal, coffre, choix, menus
import { DOCS, NOTES, KEYS, OBJECTIVES } from './story.js';
import { BIND_LABELS, keyName } from './config.js';
import { drawingTex } from './textures.js';

const $ = (id) => document.getElementById(id);

export class UI {
  constructor(input, settings) {
    this.input = input; this.settings = settings;
    this.modal = null; // gestionnaire clavier du panneau ouvert
    this.subT = 0;
    // le clavier des panneaux passe avant celui du jeu (phase de capture)
    addEventListener('keydown', (e) => {
      if (!this.modal || this.input.capture) return;
      e.preventDefault(); e.stopImmediatePropagation();
      if (!e.repeat) this.modal(this.nav(e.code));
    }, true);
  }
  // Traduit une touche en action de navigation
  nav(code) {
    const b = this.settings.binds;
    if (code === 'ArrowUp' || code === b.forward) return 'up';
    if (code === 'ArrowDown' || code === b.back) return 'down';
    if (code === 'ArrowLeft' || code === b.left) return 'left';
    if (code === 'ArrowRight' || code === b.right) return 'right';
    if (code === b.interact || code === 'Enter' || code === 'Space') return 'ok';
    if (code === b.journal || code === 'Escape' || code === 'Backspace') return 'cancel';
    if (code.startsWith('Digit') || code.startsWith('Numpad')) return 'd' + code.slice(-1);
    return null;
  }
  keyLabel(action) { const c = this.settings.binds[action]; return this.input.label(c) || keyName(c); }

  show(id) { $(id).classList.add('on'); }
  hide(id) { $(id).classList.remove('on'); }
  hideAll() { for (const el of document.querySelectorAll('.screen')) el.classList.remove('on'); }

  // ---------- Messages ----------
  toast(msg, dur = 3) {
    const el = document.createElement('div'); el.className = 'toast'; el.textContent = msg;
    const box = $('toasts'); box.appendChild(el);
    while (box.children.length > 3) box.removeChild(box.firstChild);
    setTimeout(() => { el.style.opacity = 0; setTimeout(() => el.remove(), 900); }, dur * 1000);
  }
  subtitle(text, dur = 3) {
    if (!this.settings.subtitles) return;
    const el = $('subtitle'); el.textContent = text; el.style.opacity = 1;
    clearTimeout(this.subTimer); this.subTimer = setTimeout(() => (el.style.opacity = 0), dur * 1000);
  }
  prompt(text) {
    const el = $('prompt');
    if (!text) { el.style.opacity = 0; return; }
    const html = `<b>${this.keyLabel('interact')}</b>${text}`;
    if (el.innerHTML !== html) el.innerHTML = html;
    el.style.opacity = 1;
  }
  hud(p) {
    $('oilFill').style.width = (p.oil * 100).toFixed(1) + '%';
    $('lanternIcon').classList.toggle('off', !p.lanternLit);
    $('stamina').style.opacity = p.stamina < 0.98 ? 0.6 : 0;
    $('stamina').style.width = (150 * p.stamina) + 'px';
    $('crouchIcon').style.display = p.crouch ? 'block' : 'none';
    const hm = $('hideMask');
    if (p.hidden) {
      hm.className = 'on ' + p.hidden;
      $('breathFill').style.width = (p.breath * 100) + '%';
      $('breathFill').style.background = p.holding ? '#c0d0f0' : p.gasp ? '#7a1418' : '#6a7a90';
      $('hideTip').textContent = `Maintenez [${this.keyLabel('breath')}] pour retenir votre souffle · [${this.keyLabel('interact')}] sortir`;
    } else hm.className = '';
  }

  // ---------- Panneaux modaux ----------
  open(id, handler) { this.show(id); this.modal = handler; }
  close(id) { this.hide(id); this.modal = null; }

  read(title, text, drawing) {
    return new Promise(res => {
      const p = $('paper'); p.innerHTML = '';
      const h = document.createElement('h3'); h.textContent = title; p.appendChild(h);
      if (drawing !== undefined) p.appendChild(drawingTex(drawing).image);
      p.appendChild(document.createTextNode(text)); p.scrollTop = 0;
      const done = () => { $('reader').onclick = null; this.close('reader'); res(); };
      $('reader').onclick = done;
      this.open('reader', (a) => {
        if (a === 'up') p.scrollTop -= 60; else if (a === 'down') p.scrollTop += 60;
        else if (a === 'ok' || a === 'cancel') done();
      });
    });
  }

  journal(S, flagsView) {
    return new Promise(res => {
      let tab = 0, sel = 0;
      const render = () => {
        document.querySelectorAll('#journal .tabs div').forEach((d, i) => d.classList.toggle('on', i === tab));
        const body = $('jbody'); body.innerHTML = '';
        const f = flagsView();
        if (tab === 0) {
          for (const o of OBJECTIVES) {
            if (o.show && !o.show(f)) continue;
            const div = document.createElement('div'); div.className = 'obj' + (o.done && o.done(f) ? ' done' : '');
            div.textContent = '— ' + o.text + (o.count ? ` (${f.notes}/4)` : '');
            body.appendChild(div);
          }
        } else if (tab === 1) {
          const head = document.createElement('div'); head.className = 'hint'; head.textContent = `Documents trouvés : ${S.docs.length}/8`; body.appendChild(head);
          for (let i = 1; i <= 8; i++) {
            const div = document.createElement('div'); const has = S.docs.includes(i);
            div.className = 'doc' + (has ? '' : ' missing') + (sel === i - 1 ? ' sel' : '');
            div.textContent = has ? `${i}. ${DOCS[i].title} — ${DOCS[i].where}` : `${i}. ???`;
            if (has) div.onclick = () => { sel = i - 1; openDoc(); };
            body.appendChild(div);
          }
        } else {
          const items = [...S.keys.map(k => KEYS[k]), ...S.notes.map(n => NOTES[n].name)];
          if (!items.length) body.innerHTML = '<div class="hint">Rien pour l\'instant.</div>';
          for (const it of items) { const d = document.createElement('div'); d.className = 'obj'; d.textContent = '• ' + it; body.appendChild(d); }
        }
      };
      const handler = (a) => {
        if (a === 'left') tab = (tab + 2) % 3; else if (a === 'right') tab = (tab + 1) % 3;
        else if (a === 'up' && tab === 1) sel = (sel + 7) % 8; else if (a === 'down' && tab === 1) sel = (sel + 1) % 8;
        else if (a === 'ok' && tab === 1) return openDoc();
        else if (a === 'cancel' || a === 'ok') { this.close('journal'); return res(); }
        render();
      };
      const openDoc = () => {
        const i = sel + 1; if (!S.docs.includes(i)) return;
        this.hide('journal'); this.modal = null;
        this.read(DOCS[i].title, DOCS[i].text, DOCS[i].drawing).then(() => { this.open('journal', handler); render(); });
      };
      document.querySelectorAll('#journal .tabs div').forEach((d, i) => (d.onclick = () => { tab = i; render(); }));
      this.open('journal', handler); render();
    });
  }

  safe(n) {
    return new Promise(res => {
      const v = new Array(n).fill(0); let sel = 0;
      const box = $('digits');
      const render = () => {
        box.innerHTML = '';
        v.forEach((d, i) => {
          const el = document.createElement('div'); el.className = 'digit' + (i === sel ? ' sel' : ''); el.textContent = d;
          el.onclick = () => { sel = i; v[i] = (v[i] + 1) % 10; render(); };
          box.appendChild(el);
        });
      };
      this.open('safe', (a) => {
        if (a === 'left') sel = (sel + n - 1) % n; else if (a === 'right') sel = (sel + 1) % n;
        else if (a === 'up') v[sel] = (v[sel] + 1) % 10; else if (a === 'down') v[sel] = (v[sel] + 9) % 10;
        else if (a && a[0] === 'd') { v[sel] = +a[1]; sel = Math.min(n - 1, sel + 1); }
        else if (a === 'ok') { this.close('safe'); return res(v.join('')); }
        else if (a === 'cancel') { this.close('safe'); return res(null); }
        render();
      });
      render();
    });
  }

  choice(text, opts) {
    return new Promise(res => {
      let sel = 0; $('choiceText').textContent = text;
      const box = $('choiceOpts');
      const render = () => {
        box.innerHTML = '';
        opts.forEach((o, i) => { const b = document.createElement('button'); b.textContent = o; b.className = i === sel ? 'sel' : ''; b.style.display = 'block'; b.style.margin = '8px auto'; b.onclick = () => { this.close('choice'); res(i); }; box.appendChild(b); });
      };
      this.open('choice', (a) => {
        if (a === 'up') sel = (sel + opts.length - 1) % opts.length; else if (a === 'down') sel = (sel + 1) % opts.length;
        else if (a === 'ok') { this.close('choice'); return res(sel); }
        else if (a === 'cancel') { this.close('choice'); return res(opts.length - 1); }
        render();
      });
      render();
    });
  }

  prologue(cards) {
    return new Promise(res => {
      let i = -1; const el = $('prologueText');
      const next = () => {
        i++;
        if (i >= cards.length) { $('prologue').onclick = null; this.close('prologue'); return res(); }
        el.classList.remove('on');
        setTimeout(() => { el.textContent = cards[i]; el.classList.add('on'); }, i ? 500 : 50);
      };
      $('prologue').onclick = next;
      this.open('prologue', (a) => { if (a === 'ok' || a === 'cancel') next(); });
      next();
    });
  }

  // ---------- Options ----------
  buildBinds(onChange) {
    const box = $('binds'); box.innerHTML = '';
    for (const [act, lab] of Object.entries(BIND_LABELS)) {
      const row = document.createElement('div'); row.className = 'opt';
      const s = document.createElement('span'); s.textContent = lab;
      const b = document.createElement('button'); b.className = 'keybtn'; b.textContent = this.keyLabel(act);
      b.onclick = () => {
        b.textContent = '…';
        this.input.capture = (code) => {
          if (code !== 'Escape') { this.settings.binds[act] = code; onChange(); }
          this.buildBinds(onChange);
        };
      };
      row.append(s, b); box.appendChild(row);
    }
  }
  controlsText() {
    const k = (a) => this.keyLabel(a);
    return `<b>${k('forward')} ${k('left')} ${k('back')} ${k('right')}</b> se déplacer · souris : regarder<br>
      <b>${k('sprint')}</b> courir (bruyant) · <b>${k('crouch')}</b> ou <b>C</b> s'accroupir / se relever (silencieux)<br>
      <b>${k('interact')}</b> interagir, se cacher, sortir de cachette<br>
      <b>${k('lantern')}</b> allumer / éteindre la lanterne<br>
      <b>${k('journal')}</b> journal (objectifs, documents, objets)<br>
      <b>${k('breath')}</b> (maintenir, caché) retenir son souffle<br>
      <b>Échap</b> pause`;
  }
}
