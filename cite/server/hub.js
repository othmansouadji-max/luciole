// Gestion des connexions et des salons, commune au serveur Node (WebSocket)
// et au mode pair-à-pair (le navigateur de l'hôte fait tourner ce code).
import { Room } from './room.js';
import { CODE_ALPHABET, CODE_LEN, MAX_PLAYERS, PLAYER_COLORS } from '../shared/constants.js';

const cleanName = n => String(n || '').replace(/[<>"]/g, '').trim().slice(0, 16) || 'Joueur';
const cleanColor = c => (/^#[0-9a-fA-F]{6}$/.test(c) ? c : PLAYER_COLORS[0]);
const validCode = c => typeof c === 'string' && c.length === CODE_LEN && [...c].every(ch => CODE_ALPHABET.includes(ch));

export function newCode(taken = () => false) {
  let c;
  do { c = Array.from({ length: CODE_LEN }, () => CODE_ALPHABET[(Math.random() * CODE_ALPHABET.length) | 0]).join(''); } while (taken(c));
  return c;
}

export function createHub({ allowCode = false, log = () => {} } = {}) {
  const rooms = new Map();

  // sock : { readyState, send(string), close() }
  function connect(sock) {
    let room = null, player = null;
    const err = (m, code) => sock.send(JSON.stringify({ t: 'err', m, code }));
    return {
      message(m) {
        if (!m || typeof m.t !== 'string') return;
        if (room && player) { room.onMessage(player, m); if (m.t === 'leave') { room = null; player = null; } return; }
        if (m.t === 'create') {
          const code = allowCode && validCode(m.code) && !rooms.has(m.code) ? m.code : newCode(c => rooms.has(c));
          room = new Room(code, c => rooms.delete(c));
          rooms.set(code, room);
          player = room.addPlayer(sock, cleanName(m.name), cleanColor(m.color), m.profile);
          log(`[salon ${code}] créé par ${player.name}`);
        } else if (m.t === 'join') {
          const code = String(m.code || '').toUpperCase().trim();
          const r = rooms.get(code);
          if (!r) return err(`Code de salon inconnu : « ${code} »`, 'unknown');
          if (r.players.size >= MAX_PLAYERS) return err(`Le salon ${code} est plein (${MAX_PLAYERS} joueurs maximum)`, 'full');
          room = r;
          player = r.addPlayer(sock, cleanName(m.name), cleanColor(m.color), m.profile);
        } else if (m.t === 'resume') {
          const r = rooms.get(String(m.code || '').toUpperCase());
          const p = r && r.resume(sock, String(m.token || ''), m.id | 0);
          if (!p) return err('Impossible de reprendre la partie (salon fermé ou délai dépassé)', 'resume');
          room = r; player = p;
        }
      },
      close() { if (room && player && player.ws === sock) room.disconnect(player); },
    };
  }

  // nouvel hôte pair-à-pair : recrée le salon à partir du dernier état connu
  function restoreRoom(code, rows, state, selfId) {
    const room = new Room(code, c => rooms.delete(c));
    room.restore(rows, state, selfId);
    rooms.set(code, room);
    return room;
  }

  return { rooms, connect, restoreRoom };
}
