'use strict';
// 로비의 전화를 쓰면 열리는, 친구와 만나는 화면. 방을 열면 다섯 글자가 나오고, 친구가 그 글자를 넣거나 링크를 열면 바로 시작한다
const lobby = { open: false, box: document.getElementById('lobby') }, LETTERS = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
const part = s => lobby.box.querySelector(s), linkOf = code => location.href.split('#')[0] + '#r=' + code;
const NOTES = { '': '', wait: '친구를 기다리는 중', find: '연결 중', ready: '연결되었습니다', on: '친구와 연결되어 있습니다', lost: '연결이 끊어졌습니다', old: '게임 버전이 다릅니다. 새로고침 후 다시 시도하세요', blocked: '이 환경에서는 온라인 플레이를 사용할 수 없습니다', none: '방을 찾을 수 없습니다. 코드를 확인하세요', copied: '링크를 복사했습니다' };
function lobbyNote(k) { part('.note').textContent = NOTES[k]; lobby.box.classList.toggle('busy', k === 'wait' || k === 'find'); }
// 방: 기다리는 중(host), 이미 함께(pair), 그 밖에는 만들기와 참가
function lobbyFace(k) { for (const c of ['host', 'pair']) lobby.box.classList.toggle(c, c === k); }
function openLobby(note) {
  hush(); lobby.open = true; lobby.box.hidden = false; const waiting = net.wire && net.host && !net.mate; lobbyFace(net.mate ? 'pair' : waiting ? 'host' : ''); lobbyNote(note || (net.mate ? 'on' : waiting ? 'wait' : '')); if (!waiting) part('input').value = '';
}
function closeLobby() { lobby.open = false; lobby.box.hidden = true; if (!net.wire) clearTimeout(lobby.timer); }
async function connect(code, host) {
  sfx.start(); clearTimeout(lobby.timer); lobbyNote(host ? 'wait' : 'find'); lobbyFace(host ? 'host' : ''); part('.code').textContent = host ? code : '';
  try { await joinNet(code, host); } catch { lobbyFace(''); lobbyNote('blocked'); return; }
  // 만남 서버에 하나도 못 닿으면 막힌 곳이고, 닿았는데 상대가 없으면 글자가 틀린 것이다
  lobby.timer = setTimeout(() => { if (net.mate || !net.wire) return; if (!net.wire.relays()) { quitNet(); lobbyFace(''); lobbyNote('blocked'); } else if (!host) lobbyNote('none'); }, 20000);
}
part('.make').onclick = () => connect([...crypto.getRandomValues(new Uint8Array(5))].map(v => LETTERS[v % LETTERS.length]).join(''), true);
part('form').onsubmit = e => { e.preventDefault(); const code = part('input').value.toUpperCase().replace(/[^A-Z0-9]/g, ''); if (code.length === 5) { part('input').blur(); connect(code, false); } else part('input').focus(); };
part('.copy').onclick = async () => { const t = linkOf(net.code); try { await navigator.clipboard.writeText(t); lobbyNote('copied'); } catch { prompt('링크', t); } };
// 방을 연 채로 닫으면 로비를 돌아다니며 기다린다
part('.shut').onclick = () => { if (!net.host && !net.mate) quitNet(); closeLobby(); };
for (const c of ['.stop', '.part']) part(c).onclick = () => { quitNet(); lobbyFace(''); lobbyNote(''); };
addEventListener('keydown', e => { if (lobby.open && e.code === 'Escape') part('.shut').click(); });
// 받은 링크로 들어오면 곧바로 그 방을 찾는다
{ const at = /^#r=([A-Z0-9]{5})$/i.exec(location.hash); if (at) addEventListener('load', () => { openLobby(); part('input').value = at[1].toUpperCase(); connect(at[1].toUpperCase(), false); }); }
