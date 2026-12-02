const KEY_BAZA = 'kartochki_baza';

// ВСЕ ЕЛЕМЕНТЫ
const tabManage = document.getElementById('tab-manage');
const tabTrain = document.getElementById('tab-train');
const manageView = document.getElementById('manage-view');
const trainView = document.getElementById('train-view');

const kolodaFormTitle = document.getElementById('koloda-form-title');
const kolodaForm = document.getElementById('koloda-form');
const kolodaNameInput = document.getElementById('koloda-name');
const kolodaSubmitBtn = document.getElementById('koloda-submit');
const kolodaCancelBtn = document.getElementById('koloda-cancel');
const kolodaErr = document.getElementById('koloda-err');
const kolodyList = document.getElementById('kolody-list');

const kartTitle = document.getElementById('kart-title');
const noKolodaBox = document.getElementById('no-koloda');
const kartWorkBox = document.getElementById('kart-work');
const kartForm = document.getElementById('kart-form');
const kartFormTitle = document.getElementById('kart-form-title');
const kartVoprosInput = document.getElementById('kart-vopros');
const kartOtvetInput = document.getElementById('kart-otvet');
const kartSubmitBtn = document.getElementById('kart-submit');
const kartCancelBtn = document.getElementById('kart-cancel');
const kartErr = document.getElementById('kart-err');
const kartList = document.getElementById('kart-list');

const trenSetupBox = document.getElementById('tren-setup');
const trenSelect = document.getElementById('tren-select');
const trenHint = document.getElementById('tren-hint');
const trenActiveBox = document.getElementById('tren-active');
const trenFinishBox = document.getElementById('tren-finish');

const tKoloda = document.getElementById('t-koloda');
const tProjdeno = document.getElementById('t-projdeno');
const tOstalos = document.getElementById('t-ostalos');
const tPovtor = document.getElementById('t-povtor');
const tVopros = document.getElementById('t-vopros');
const tOtvet = document.getElementById('t-otvet');

const btnShow = document.getElementById('btn-show');
const btnZnayu = document.getElementById('btn-znayu');
const btnNeznayu = document.getElementById('btn-neznayu');
const fProjdeno = document.getElementById('f-projdeno');
const fProcent = document.getElementById('f-procent');

// ТУТ УЖЕ ДРУГОЕ
let kolody = JSON.parse(localStorage.getItem(KEY_BAZA) || 'null') || [
  {
    nazvanie: 'Английские слова',
    kartochki: [
      { vopros: 'Apple', otvet: 'Яблоко', znayu: false },
      { vopros: 'Book', otvet: 'Книга', znayu: false },
      { vopros: 'Memory', otvet: 'Память', znayu: false }
    ]
  }
];

let tekKoloda = kolody.length > 0 ? 0 : -1;
let editKolodaIdx = -1;
let editKartIdx = -1;
let tren = { kolodaIdx: -1, ochered: [], projdeno: 0 };

function esc(text) {
  const div = document.createElement('div');
  div.textContent = text;
  return div.innerHTML;
}

function save() {
  localStorage.setItem(KEY_BAZA, JSON.stringify(kolody));
}

function getStat(koloda) {
  let znayuCount = 0;
  for (let i = 0; i < koloda.kartochki.length; i++) {
    if (koloda.kartochki[i].znayu) znayuCount++;
  }
  const vsego = koloda.kartochki.length;
  const procent = vsego === 0 ? 0 : Math.round((znayuCount / vsego) * 100);
  return { vsego: vsego, znayuCount: znayuCount, procent: procent };
}

function showErr(box, msg) {
  box.textContent = msg;
  box.classList.toggle('hidden', !msg);
}

function openTab(tab) {
  const isManage = tab === 'manage';
  manageView.classList.toggle('hidden', !isManage);
  trainView.classList.toggle('hidden', isManage);
  tabManage.classList.toggle('btn-dark', isManage);
  tabTrain.classList.toggle('btn-dark', !isManage);
  if (!isManage && tren.kolodaIdx === -1) resetTren();
  renderAll();
}

function renderAll() {
  renderKolody();
  renderKartochki();
  renderSpisokTren();
}

function renderKolody() {
  kolodyList.innerHTML = '';

  if (kolody.length === 0) {
    kolodyList.innerHTML = '<div class="hint">Колод пока нет. Создайте первую колоду выше</div>';
    return;
  }

  for (let i = 0; i < kolody.length; i++) {
    const stat = getStat(kolody[i]);
    const div = document.createElement('button');
    div.onclick = () => openKoloda(i);
    div.className = 'card-unit' + (i === tekKoloda ? ' active' : '');
    div.innerHTML = `
      <div class="deck-top">
        <div>
          <strong>${esc(kolody[i].nazvanie)}</strong>
          <div class="muted">Карточек: ${stat.vsego} | Знаю: ${stat.procent}% (${stat.znayuCount} из ${stat.vsego})</div>
        </div>
        <div class="row">
          <button type="button" class="btn btn-dark btn-sm" onclick="fastTren(${i})">Тренировать</button>
          <button type="button" class="btn btn-sm" onclick="editKoloda(${i})">Редактировать</button>
          <button type="button" class="btn btn-sm" onclick="delKoloda(${i})">Удалить</button>
        </div>
      </div>
    `;
    kolodyList.appendChild(div);
  }
}

function renderKartochki() {
  const koloda = kolody[tekKoloda];
  noKolodaBox.classList.toggle('hidden', !!koloda);
  kartWorkBox.classList.toggle('hidden', !koloda);

  if (!koloda) {
    kartTitle.textContent = 'Карточки колоды';
    return;
  }

  const stat = getStat(koloda);
  kartTitle.textContent = `Колода: "${koloda.nazvanie}" | Карточек: ${stat.vsego} / Знаю: ${stat.procent}%`;

  kartList.innerHTML = '';

  if (koloda.kartochki.length === 0) {
    kartList.innerHTML = '<div class="hint">В колоде пока нет карточек. Добавьте первую карточку выше</div>';
    return;
  }

  for (let i = 0; i < koloda.kartochki.length; i++) {
    const kart = koloda.kartochki[i];
    const div = document.createElement('div');
    div.className = 'card-unit';
    div.innerHTML = `
      <span class="tag ${kart.znayu ? 'tag-dark' : ''}">${kart.znayu ? 'Знаю' : 'Не знаю'}</span>
      <div><strong>Слово:</strong> ${esc(kart.vopros)}</div>
      <div style="margin-bottom: 8px;"><strong>Перевод:</strong> ${esc(kart.otvet)}</div>
      <div class="row">
        <button type="button" class="btn btn-sm" onclick="editKart(${i})">Редактировать</button>
        <button type="button" class="btn btn-sm" onclick="delKart(${i})">Удалить</button>
      </div>
    `;
    kartList.appendChild(div);
  }
}

function openKoloda(idx) {
  tekKoloda = idx;
  cancelKartEdit();
  renderAll();
}

function editKoloda(idx) {
  editKolodaIdx = idx;
  kolodaFormTitle.textContent = 'Редактировать колоду';
  kolodaNameInput.value = kolody[idx].nazvanie;
  kolodaSubmitBtn.textContent = 'Сохранить';
  kolodaCancelBtn.classList.remove('hidden');
  showErr(kolodaErr, '');
  kolodaNameInput.focus();
}

function cancelKolodaEdit() {
  editKolodaIdx = -1;
  kolodaFormTitle.textContent = 'Новая колода';
  kolodaNameInput.value = '';
  kolodaSubmitBtn.textContent = 'Создать колоду';
  kolodaCancelBtn.classList.add('hidden');
  showErr(kolodaErr, '');
}

function delKoloda(idx) {
  if (!confirm(`Удалить колоду "${kolody[idx].nazvanie}" и все её карточки?`)) return;
  kolody.splice(idx, 1);
  if (tekKoloda === idx) tekKoloda = -1;
  else if (tekKoloda > idx) tekKoloda--;
  if (tren.kolodaIdx === idx) resetTren();
  cancelKolodaEdit();
  save();
  renderAll();
}

kolodaForm.addEventListener('submit', function (e) {
  e.preventDefault();
  const name = kolodaNameInput.value.trim();
  if (!name) return showErr(kolodaErr, 'Введите название колоды');

  if (editKolodaIdx >= 0) {
    kolody[editKolodaIdx].nazvanie = name;
  } else {
    kolody.push({ nazvanie: name, kartochki: [] });
    tekKoloda = kolody.length - 1;
  }
  cancelKolodaEdit();
  save();
  renderAll();
});

function editKart(idx) {
  editKartIdx = idx;
  const kart = kolody[tekKoloda].kartochki[idx];
  kartFormTitle.textContent = 'Редактировать карточку';
  kartVoprosInput.value = kart.vopros;
  kartOtvetInput.value = kart.otvet;
  kartSubmitBtn.textContent = 'Сохранить изменения';
  kartCancelBtn.classList.remove('hidden');
  showErr(kartErr, '');
  kartVoprosInput.focus();
}

function cancelKartEdit() {
  editKartIdx = -1;
  kartFormTitle.textContent = 'Добавить карточку';
  kartVoprosInput.value = '';
  kartOtvetInput.value = '';
  kartSubmitBtn.textContent = 'Добавить карточку';
  kartCancelBtn.classList.add('hidden');
  showErr(kartErr, '');
}

function delKart(idx) {
  if (!confirm('Удалить эту карточку?')) return;
  kolody[tekKoloda].kartochki.splice(idx, 1);
  cancelKartEdit();
  save();
  renderAll();
}

kartForm.addEventListener('submit', function (e) {
  e.preventDefault();
  if (!kolody[tekKoloda]) return;
  const vopros = kartVoprosInput.value.trim();
  const otvet = kartOtvetInput.value.trim();
  if (!vopros || !otvet) return showErr(kartErr, 'Заполните оба поля слово и перевод');

  if (editKartIdx >= 0) {
    kolody[tekKoloda].kartochki[editKartIdx].vopros = vopros;
    kolody[tekKoloda].kartochki[editKartIdx].otvet = otvet;
  } else {
    kolody[tekKoloda].kartochki.push({ vopros: vopros, otvet: otvet, znayu: false });
  }
  cancelKartEdit();
  save();
  renderAll();
});

function renderSpisokTren() {
  const prev = trenSelect.value;
  trenSelect.innerHTML = '';

  if (kolody.length === 0) {
    trenSelect.innerHTML = '<option value="">Нет доступных колод</option>';
    return;
  }

  for (let i = 0; i < kolody.length; i++) {
    const stat = getStat(kolody[i]);
    const opt = document.createElement('option');
    opt.value = i;
    opt.textContent = `${kolody[i].nazvanie} (карточек: ${stat.vsego} | знаю: ${stat.procent}%)`;
    trenSelect.appendChild(opt);
  }

  if (prev !== '' && kolody[prev]) trenSelect.value = prev;
  else if (tekKoloda >= 0) trenSelect.value = tekKoloda;
}

function resetTren() {
  tren = { kolodaIdx: -1, ochered: [], projdeno: 0 };
  trenSetupBox.classList.remove('hidden');
  trenActiveBox.classList.add('hidden');
  trenFinishBox.classList.add('hidden');
  trenHint.classList.add('hidden');
}

function fastTren(idx) {
  openTab('train');
  trenSelect.value = idx;
  startTren();
}

function startTren() {
  const idx = Number(trenSelect.value);
  const koloda = kolody[idx];
  resetTren();

  if (!koloda || kolody.length === 0) {
    trenHint.textContent = 'Сначала создайте колоду во вкладке "Колоды и карточки"';
    return trenHint.classList.remove('hidden');
  }
  if (koloda.kartochki.length === 0) {
    trenHint.textContent = `В колоде "${koloda.nazvanie}" нет карточек. Добавьте карточки чтобы начать тренировку`;
    return trenHint.classList.remove('hidden');
  }

  tren = { kolodaIdx: idx, ochered: [], projdeno: 0 };
  for (let i = 0; i < koloda.kartochki.length; i++) {
    tren.ochered.push({ kart: koloda.kartochki[i], povtor: false });
  }

  trenSetupBox.classList.add('hidden');
  trenFinishBox.classList.add('hidden');
  trenActiveBox.classList.remove('hidden');
  showKart();
}

function showKart() {
  const koloda = kolody[tren.kolodaIdx];
  if (!koloda) return resetTren();
  if (tren.ochered.length === 0) {
    const stat = getStat(koloda);
    trenActiveBox.classList.add('hidden');
    trenFinishBox.classList.remove('hidden');
    fProjdeno.textContent = tren.projdeno;
    fProcent.textContent = `${stat.procent}% (${stat.znayuCount} из ${stat.vsego})`;
    renderAll();
    return;
  }
  const tek = tren.ochered[0];
  tKoloda.textContent = koloda.nazvanie;
  tProjdeno.textContent = tren.projdeno;
  tOstalos.textContent = tren.ochered.length;
  tPovtor.classList.toggle('hidden', !tek.povtor);
  tVopros.textContent = tek.kart.vopros;
  tOtvet.textContent = tek.kart.otvet;

  const flashCard = document.getElementById('flash-card');
  if (flashCard) flashCard.classList.remove('is-flipped');
  
  btnShow.classList.remove('hidden');
  btnZnayu.classList.add('hidden');
  btnNeznayu.classList.add('hidden');
}

function showOtvet() {
  const flashCard = document.getElementById('flash-card');
  if (flashCard) flashCard.classList.add('is-flipped');
  
  btnShow.classList.add('hidden');
  btnZnayu.classList.remove('hidden');
  btnNeznayu.classList.remove('hidden');
}

function otvetil(znal) {
  const tek = tren.ochered.shift();
  tek.kart.znayu = znal;
  if (!znal) tren.ochered.push({ kart: tek.kart, povtor: true });
  tren.projdeno++;
  save();
  renderAll();
  showKart();
}

save();
renderAll();