// Serveur HTTP (sert le client compilé) + WebSocket (salons)
import http from 'http';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { WebSocketServer } from 'ws';
import { Room } from './room.js';
import { CODE_ALPHABET, CODE_LEN, MAX_PLAYERS, PLAYER_COLORS } from '../shared/constants.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DIST = path.resolve(__dirname, '../dist');
const PORT = +process.env.PORT || 3000;

const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.png': 'image/png', '.svg': 'image/svg+xml', '.ico': 'image/x-icon' };

const server = http.createServer((req, res) => {
  const url = decodeURIComponent((req.url || '/').split('?')[0]);
  if (url === '/health') { res.writeHead(200); res.end('ok'); return; }
  let file = path.normalize(path.join(DIST, url));
  if (!file.startsWith(DIST)) { res.writeHead(403); res.end(); return; }
  if (!fs.existsSync(file) || fs.statSync(file).isDirectory()) file = path.join(DIST, 'index.html');
  if (!fs.existsSync(file)) { res.writeHead(500); res.end('Client non compilé : lancez "npm start" (ou "npm run build").'); return; }
  res.writeHead(200, { 'Content-Type': MIME[path.extname(file)] || 'application/octet-stream', 'Cache-Control': file.endsWith('index.html') ? 'no-cache' : 'public, max-age=3600' });
  fs.createReadStream(file).pipe(res);
});

const rooms = new Map();
const newCode = () => {
  let c;
  do { c = Array.from({ length: CODE_LEN }, () => CODE_ALPHABET[(Math.random() * CODE_ALPHABET.length) | 0]).join(''); } while (rooms.has(c));
  return c;
};
const cleanName = n => String(n || '').replace(/[<>"]/g, '').trim().slice(0, 16) || 'Joueur';
const cleanColor = c => (/^#[0-9a-fA-F]{6}$/.test(c) ? c : PLAYER_COLORS[0]);

const wss = new WebSocketServer({ server, path: '/ws', maxPayload: 16 * 1024 });

wss.on('connection', ws => {
  ws.alive = true;
  ws.on('pong', () => { ws.alive = true; });
  let room = null, player = null;
  const err = (m, code) => ws.send(JSON.stringify({ t: 'err', m, code }));

  ws.on('message', raw => {
    let m;
    try { m = JSON.parse(raw); } catch { return; }
    if (!m || typeof m.t !== 'string') return;
    if (room && player) { room.onMessage(player, m); if (m.t === 'leave') { room = null; player = null; } return; }

    if (m.t === 'create') {
      const code = newCode();
      room = new Room(code, c => rooms.delete(c));
      rooms.set(code, room);
      player = room.addPlayer(ws, cleanName(m.name), cleanColor(m.color));
      console.log(`[salon ${code}] créé par ${player.name}`);
    } else if (m.t === 'join') {
      const code = String(m.code || '').toUpperCase().trim();
      const r = rooms.get(code);
      if (!r) return err(`Code de salon inconnu : « ${code} »`, 'unknown');
      if (r.players.size >= MAX_PLAYERS) return err(`Le salon ${code} est plein (${MAX_PLAYERS} joueurs maximum)`, 'full');
      room = r;
      player = r.addPlayer(ws, cleanName(m.name), cleanColor(m.color));
    } else if (m.t === 'resume') {
      const r = rooms.get(String(m.code || '').toUpperCase());
      const p = r && r.resume(ws, String(m.token || ''));
      if (!p) return err('Impossible de reprendre la partie (salon fermé ou délai dépassé)', 'resume');
      room = r; player = p;
    }
  });

  ws.on('close', () => { if (room && player && player.ws === ws) room.disconnect(player); });
});

// détection des connexions mortes
setInterval(() => {
  for (const ws of wss.clients) {
    if (!ws.alive) { ws.terminate(); continue; }
    ws.alive = false;
    try { ws.ping(); } catch {}
  }
}, 10000);

server.listen(PORT, () => {
  console.log(`Cité Libre — serveur prêt : http://localhost:${PORT}`);
});
