'use strict';

/* ---------------- Helpers ---------------- */
const $ = (sel) => document.querySelector(sel);
const $$ = (sel) => [...document.querySelectorAll(sel)];

function toast(msg) {
  const el = $('#toast');
  el.textContent = msg;
  el.classList.add('show');
  clearTimeout(toast._t);
  toast._t = setTimeout(() => el.classList.remove('show'), 2400);
}

/* ---------------- Data ---------------- */
const TABLE_STATUS = {
  ready: 'Siap digunakan',
  occupied: 'Terisi',
  inspect: 'Perlu diperiksa',
  clean: 'Sedang dibersihkan',
};
const TABLE_NEXT = { ready: 'occupied', occupied: 'inspect', inspect: 'clean', clean: 'ready' };
const TABLE_ACTION = {
  ready: 'Simulasikan pelanggan datang',
  occupied: 'Tandai pelanggan telah pergi',
  inspect: 'Mulai proses pembersihan',
  clean: 'Konfirmasi meja siap',
};
const TABLE_LAYOUTS = [
  [[18, 27], [43, 27], [68, 27], [18, 73], [43, 73], [68, 73], [88, 35], [88, 67]],
  [[18, 25], [43, 25], [68, 25], [18, 72], [43, 72], [68, 72], [88, 35], [88, 67]],
  [[20, 28], [45, 28], [70, 28], [20, 72], [45, 72], [70, 72], [88, 38], [88, 68]],
];

const INITIAL_TABLE_STATUS = ['occupied', 'ready', 'inspect', 'occupied', 'clean', 'occupied', 'ready', 'inspect'];
const TABLES = [];
for (let floor = 1; floor <= 3; floor++) {
  for (let n = 1; n <= 8; n++) {
    TABLES.push({
      id: `L${floor}-${String(n).padStart(2, '0')}`,
      floor,
      status: INITIAL_TABLE_STATUS[(n + floor - 2) % INITIAL_TABLE_STATUS.length],
      changed: n % 3 === 0 ? '5 menit lalu' : '2 menit lalu',
    });
  }
}

const FLOOR_ACTIVITY = [
  { text: 'Meja L1-05 perlu diperiksa', meta: 'Perubahan status meja · 2 menit lalu', tone: 'orange' },
  { text: 'Meja L2-03 mulai dibersihkan', meta: 'Perubahan status meja · 6 menit lalu', tone: 'purple' },
  { text: 'Meja L1-01 pelanggan datang', meta: 'Perubahan status meja · 9 menit lalu', tone: 'green' },
];

/* ---------------- State ---------------- */
let activeFloor = 'Lantai 1';
let selectedTableId = null;

/* ---------------- Floor plan ---------------- */
function floorTables() {
  return TABLES.filter((t) => t.floor === Number(activeFloor.slice(-1)));
}

function renderFloorMap() {
  const nodes = $('#tableNodes');
  const floorNo = Number(activeFloor.slice(-1));
  const layout = TABLE_LAYOUTS[floorNo - 1];
  nodes.innerHTML = '';

  floorTables().forEach((t, i) => {
    const [x, y] = layout[i];
    const b = document.createElement('button');
    b.className = `table-node ${t.status}${selectedTableId === t.id ? ' selected' : ''}`;
    b.style.left = x + '%';
    b.style.top = y + '%';
    b.innerHTML = `<b>${t.id}</b><small>${TABLE_STATUS[t.status]}</small>`;
    b.setAttribute('aria-label', `${t.id}, ${TABLE_STATUS[t.status]}`);
    b.addEventListener('click', () => {
      selectedTableId = t.id;
      renderFloorMap();
      renderTableDetail();
    });
    nodes.appendChild(b);
  });

  $('#mapTitle').textContent = `${activeFloor.toUpperCase()} · AREA MAKAN`;
  const camera = $('#cameraState');
  camera.classList.toggle('offline', floorNo === 3);
  camera.innerHTML = floorNo === 3 ? '<i></i> Data tertunda' : '<i></i> Kamera online';
}

function renderTableDetail() {
  const detail = $('#tableDetail');
  const table = TABLES.find((t) => t.id === selectedTableId);

  if (!table) {
    detail.innerHTML = `
      <div class="detail-empty">
        <div class="detail-icon">⌖</div>
        <b>Pilih meja pada denah</b>
        <p>Informasi kondisi, waktu perubahan status, dan tindakan staf akan muncul di sini.</p>
      </div>`;
    return;
  }

  detail.innerHTML = `
    <div class="detail-kicker">DETAIL MEJA · ${activeFloor.toUpperCase()}</div>
    <div class="detail-title">${table.id}</div>
    <span class="detail-status ${table.status}">${TABLE_STATUS[table.status]}</span>
    <div class="detail-row"><span>Status terakhir berubah</span><b>${table.changed}</b></div>
    <div class="detail-row"><span>Perangkat pemantau</span><b>${table.floor === 3 ? 'Data tertunda' : 'Kamera online'}</b></div>
    <p class="detail-help">${
      table.status === 'inspect' ? 'Sistem mendeteksi meja tidak lagi digunakan. Staf perlu memeriksa kondisi meja secara langsung.'
        : table.status === 'occupied' ? 'Meja sedang terdeteksi digunakan pelanggan.'
        : table.status === 'clean' ? 'Staf sedang menangani meja ini. Konfirmasi setelah pemeriksaan selesai.'
        : 'Meja telah dikonfirmasi siap digunakan.'
    }</p>
    <button class="detail-action" id="tableAction" ${table.floor === 3 ? 'disabled' : ''}>
      ${table.floor === 3 ? 'Verifikasi koneksi kamera' : TABLE_ACTION[table.status]}
    </button>`;

  const action = $('#tableAction');
  if (action && !action.disabled) {
    action.addEventListener('click', () => {
      table.status = TABLE_NEXT[table.status];
      table.changed = 'baru saja';
      FLOOR_ACTIVITY.unshift({
        text: `Meja ${table.id} · ${TABLE_STATUS[table.status]}`,
        meta: 'Perubahan status meja · baru saja',
        tone: table.status === 'inspect' ? 'orange' : table.status === 'clean' ? 'purple' : 'green',
      });
      FLOOR_ACTIVITY.length = Math.min(FLOOR_ACTIVITY.length, 4);
      renderFloorMap();
      renderTableDetail();
      renderFloorActivity();
      toast(`${table.id}: ${TABLE_STATUS[table.status]}`);
    });
  }
}

function renderFloorActivity() {
  $('#floorActivity').innerHTML = FLOOR_ACTIVITY.map((a) => `
    <div class="activity-item">
      <span class="activity-dot ${a.tone}"></span>
      <div><b>${a.text}</b><small>${a.meta}</small></div>
    </div>
  `).join('');
}

/* ---------------- Sidebar ---------------- */
function openSidebar() {
  $('#sidebar').classList.add('open');
  $('#scrim').classList.add('show');
}
function closeSidebar() {
  $('#sidebar').classList.remove('open');
  $('#scrim').classList.remove('show');
}

/* ---------------- Events ---------------- */
$$('.floor-tab').forEach((btn) => {
  btn.addEventListener('click', () => {
    activeFloor = btn.dataset.floor;
    selectedTableId = null;
    $$('.floor-tab').forEach((b) => b.classList.toggle('active', b === btn));
    renderFloorMap();
    renderTableDetail();
  });
});

$('#refreshFloor').addEventListener('click', () => {
  renderFloorMap();
  renderTableDetail();
  toast('Denah dan status meja diperbarui');
});

$('#menuBtn').addEventListener('click', openSidebar);
$('#sidebarClose').addEventListener('click', closeSidebar);
$('#scrim').addEventListener('click', closeSidebar);
$('#workspace').addEventListener('click', () => toast('Demo Restaurant · Cabang Pusat'));

document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') closeSidebar();
});

/* ---------------- Init ---------------- */
(function init() {
  renderFloorMap();
  renderTableDetail();
  renderFloorActivity();
})();
