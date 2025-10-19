const field = document.getElementById('field');
const sidebar = document.getElementById('sidebar');
const addBtn = document.getElementById('addBtn');
const exportBtn = document.getElementById('exportBtn');
const playerCount = document.getElementById('playerCount');

let players = [];
let activeId = null;

function createPlayer(data = {}) {
  const id = 'p_' + Math.random().toString(36).slice(2, 9);
  const player = {
    id,
    x: data.x || 100,
    y: data.y || 100,
    name: data.name || 'Player',
    number: data.number || '9',
    color: data.color || '#ff0000',
    size: data.size || 60
  };
  players.push(player);
  renderPlayer(player);
  updateCount();
}

function renderPlayer(p) {
  const el = document.createElement('div');
  el.className = 'player';
  el.style.left = p.x + 'px';
  el.style.top = p.y + 'px';
  el.style.width = p.size + 'px';
  el.dataset.id = p.id;

  el.innerHTML = `
    <div class="name">${p.name}</div>
    <div class="number">${p.number}</div>
    ${shirtSVG(p.color)}
  `;

  el.onpointerdown = (e) => startDrag(e, p.id);
  el.ondblclick = () => openEditor(p.id);

  field.appendChild(el);
  p._el = el;
}

function shirtSVG(color) {
  return `
    <svg viewBox="0 0 100 100">
      <path d="M10,10 L40,10 L50,30 L60,10 L90,10 L80,90 L20,90 Z" fill="${color}" stroke="black" stroke-width="2"/>
    </svg>
  `;
}

function startDrag(e, id) {
  const p = players.find(x => x.id === id);
  const rect = field.getBoundingClientRect();
  const offsetX = e.clientX - rect.left - p.x;
  const offsetY = e.clientY - rect.top - p.y;

  function move(ev) {
    p.x = ev.clientX - rect.left - offsetX;
    p.y = ev.clientY - rect.top - offsetY;
    p._el.style.left = p.x + 'px';
    p._el.style.top = p.y + 'px';
  }

  function up() {
    document.removeEventListener('pointermove', move);
    document.removeEventListener('pointerup', up);
  }

  document.addEventListener('pointermove', move);
  document.addEventListener('pointerup', up);
}

function openEditor(id) {
  activeId = id;
  const p = players.find(x => x.id === id);
  document.getElementById('playerName').value = p.name;
  document.getElementById('playerNumber').value = p.number;
  document.getElementById('playerColor').value = p.color;
  document.getElementById('playerSize').value = p.size;
  sidebar.classList.add('show');
}

function saveEditor() {
  const p = players.find(x => x.id === activeId);
  p.name = document.getElementById('playerName').value;
  p.number = document.getElementById('playerNumber').value;
  p.color = document.getElementById('playerColor').value;
  p.size = parseInt(document.getElementById('playerSize').value);
  p._el.remove();
  renderPlayer(p);
  closeEditor();
}

function closeEditor() {
  sidebar.classList.remove('show');
  activeId = null;
}

function deletePlayer() {
  const idx = players.findIndex(x => x.id === activeId);
  if (idx >= 0) {
    players[idx]._el.remove();
    players.splice(idx, 1);
    updateCount();
  }
  closeEditor();
}

function updateCount() {
  playerCount.textContent = 'Players: ' + players.length;
}

addBtn.onclick = () => createPlayer();
exportBtn.onclick = () => {
  html2canvas(field).then(canvas => {
    const link = document.createElement('a');
    link.download = 'football_team.png';
    link.href = canvas.toDataURL();
    link.click();
  });
};

document.getElementById('saveBtn').onclick = saveEditor;
document.getElementById('cancelBtn').onclick = closeEditor