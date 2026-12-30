'use strict';
// 둘이 하기의 방 화면. 방을 열면 다섯 글자가 나오고, 친구가 그 글자를 넣거나 링크를 열면 바로 시작한다
const lobby = { open: false, box: document.getElementById('lobby') }, LETTERS = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
const part = s => lobby.box.querySelector(s), linkOf = code => location.href.split('#')[0] + '#r=' + code;
const NOTES = { wait: '', find: '은신처를 찾는 중', ready: '합류했습니다', lost: '동료와 연락이 끊겼습니다', old: '게임 버전이 서로 다릅니다. 새로고침해 주세요', blocked: '이 주소에서는 2인 잠입을 할 수 없습니다', none: '은신처를 찾지 못했습니다. 초대 코드를 확인해 주세요', copied: '초대장을 복사했습니다' };
function lobbyNote(k) { part('.note').textContent = NOTES[k]; lobby.box.classList.toggle('busy', k === 'wait' || k === 'find'); }
function openLobby(note) { if (role !== 'solo') return; lobby.open = true; lobby.box.hidden = false; lobby.box.classList.remove('host'); lobbyNote(note || 'copied'); if (!note) part('.note').textContent = ''; lobby.box.classList.remove('busy'); part('input').value = ''; }
function closeLobby() { lobby.open = false; lobby.box.hidden = true; clearTimeout(lobby.timer); }
async function connect(code, host) {
  sfx.start(); clearTimeout(lobby.timer); lobbyNote(host ? 'wait' : 'find'); lobby.box.classList.toggle('host', host); part('.code').textContent = host ? code : '';
  try { await joinNet(code, host); } catch { lobby.box.classList.remove('host'); lobbyNote('blocked'); return; }
  // 만남 서버에 하나도 못 닿으면 막힌 곳이고, 닿았는데 상대가 없으면 글자가 틀린 것이다
  lobby.timer = setTimeout(() => { if (!lobby.open || net.mate || !net.wire) return; if (!net.wire.relays()) { quitNet(); lobby.box.classList.remove('host'); lobbyNote('blocked'); } else if (!host) lobbyNote('none'); }, 20000);
}
part('.make').onclick = () => connect([...crypto.getRandomValues(new Uint8Array(5))].map(v => LETTERS[v % LETTERS.length]).join(''), true);
part('form').onsubmit = e => { e.preventDefault(); const code = part('input').value.toUpperCase().replace(/[^A-Z0-9]/g, ''); if (code.length === 5) { part('input').blur(); connect(code, false); } else part('input').focus(); };
part('.copy').onclick = async () => { const t = linkOf(net.code); try { await navigator.clipboard.writeText(t); lobbyNote('copied'); } catch { prompt('', t); } };
part('.shut').onclick = () => { quitNet(); closeLobby(); };
addEventListener('keydown', e => { if (lobby.open && e.code === 'Escape') part('.shut').click(); });
// 받은 링크로 들어오면 곧바로 그 방을 찾는다
{ const at = /^#r=([A-Z0-9]{5})$/i.exec(location.hash); if (at) addEventListener('load', () => { openLobby(); part('input').value = at[1].toUpperCase(); connect(at[1].toUpperCase(), false); }); }
