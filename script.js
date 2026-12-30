const STORAGE_KEY = "daa_students_data";
const ROWS_PER_PAGE = 50;
const MAX_STORAGE_ITEMS = 500;

const DEFAULT_STUDENTS = [
  { nim: "240621001", nama: "Adi Pratama", jurusan: "Teknik Informatika" },
  { nim: "240621002", nama: "Budi Santoso", jurusan: "Sistem Informasi" },
  { nim: "240621003", nama: "Citra Lestari", jurusan: "Teknik Informatika" },
  { nim: "240621004", nama: "Dewi Anggraini", jurusan: "Ilmu Komputer" },
  { nim: "240621005", nama: "Eko Saputra", jurusan: "Sistem Informasi" },
  { nim: "240621006", nama: "Fajar Nugroho", jurusan: "Teknik Informatika" },
  { nim: "240621007", nama: "Gita Permata", jurusan: "Ilmu Komputer" },
  { nim: "240621008", nama: "Hendra Wijaya", jurusan: "Teknik Informatika" },
  { nim: "240621009", nama: "Indah Kusuma", jurusan: "Sistem Informasi" },
  { nim: "240621010", nama: "Joko Susilo", jurusan: "Teknik Informatika" }
];

function escapeHtml(text) {
  const div = document.createElement("div");
  div.textContent = text;
  return div.innerHTML;
}

function setActivePreset(activeId) {
  ["btnDefault", "btnGen1k", "btnGen10k", "btnGen100k"].forEach((id) => {
    document.getElementById(id).classList.toggle("active", id === activeId);
  });
}

function updateSearchPlaceholder() {
  const key = document.getElementById("searchBy").value;
  const input = document.getElementById("searchQuery");
  if (key === "nim") {
    input.placeholder = "Masukkan NIM...";
  } else {
    input.placeholder = "Masukkan Nama lengkap...";
  }
}

function saveToStorage() {
  if (students.length <= MAX_STORAGE_ITEMS) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(students));
  } else {
    localStorage.removeItem(STORAGE_KEY);
  }
}

function loadFromStorage() {
  const saved = localStorage.getItem(STORAGE_KEY);
  if (saved) {
    try {
      const parsed = JSON.parse(saved);
      if (Array.isArray(parsed) && parsed.length > 0) {
        return parsed;
      }
    } catch (e) {
      return [...DEFAULT_STUDENTS];
    }
  }
  return [...DEFAULT_STUDENTS];
}

let students = loadFromStorage();
let currentPage = 1;

function getTotalPages() {
  return Math.max(1, Math.ceil(students.length / ROWS_PER_PAGE));
}

function renderTable() {
  const tbody = document.getElementById("studentTableBody");
  const totalCount = document.getElementById("totalCount");
  const tableNote = document.getElementById("tableNote");
  const pageInfo = document.getElementById("pageInfo");
  const jumpInput = document.getElementById("jumpPageInput");

  const totalPages = getTotalPages();
  currentPage = Math.min(Math.max(1, currentPage), totalPages);

  totalCount.textContent = students.length.toLocaleString("id-ID");
  tbody.innerHTML = "";

  if (students.length === 0) {
    tableNote.textContent = "Belum ada data mahasiswa.";
    tbody.innerHTML = `
      <tr>
        <td colspan="5" class="empty-state">
          Belum ada data mahasiswa. Tambahkan data baru atau pilih salah satu preset <strong>Data Uji</strong> di atas.
        </td>
      </tr>
    `;
  } else {
    const startIndex = (currentPage - 1) * ROWS_PER_PAGE;
    const endIndex = Math.min(startIndex + ROWS_PER_PAGE, students.length);
    const storageNote = students.length <= MAX_STORAGE_ITEMS
      ? " Data tersimpan otomatis di browser (localStorage)."
      : " Dataset besar disimpan di memori sementara (RAM).";

    tableNote.textContent = `Menampilkan data ${(startIndex + 1).toLocaleString("id-ID")}–${endIndex.toLocaleString("id-ID")} dari ${students.length.toLocaleString("id-ID")} data.${storageNote}`;

    for (let i = startIndex; i < endIndex; i++) {
      const mhs = students[i];
      const tr = document.createElement("tr");
      tr.innerHTML = `
        <td class="center">${(i + 1).toLocaleString("id-ID")}</td>
        <td class="nim-cell">${escapeHtml(mhs.nim)}</td>
        <td>${escapeHtml(mhs.nama)}</td>
        <td>${escapeHtml(mhs.jurusan)}</td>
        <td class="center">
          <button type="button" class="btn btn-danger-ghost" onclick="deleteStudent(${i})">Hapus</button>
        </td>
      `;
      tbody.appendChild(tr);
    }
  }

  pageInfo.textContent = `Halaman ${currentPage.toLocaleString("id-ID")} dari ${totalPages.toLocaleString("id-ID")}`;
  jumpInput.max = totalPages;
  jumpInput.value = "";

  document.getElementById("btnFirstPage").disabled = currentPage === 1;
  document.getElementById("btnPrevPage").disabled = currentPage === 1;
  document.getElementById("btnNextPage").disabled = currentPage === totalPages;
  document.getElementById("btnLastPage").disabled = currentPage === totalPages;
}

function deleteStudent(index) {
  students.splice(index, 1);
  setActivePreset(null);
  saveToStorage();
  renderTable();
}

function linearSearch(data, key, query) {
  const target = query.trim().toLowerCase();
  const start = performance.now();
  let comparisons = 0;
  let foundIndex = -1;

  for (let i = 0; i < data.length; i++) {
    comparisons++;
    if (data[i][key].toLowerCase() === target) {
      foundIndex = i;
      break;
    }
  }

  const end = performance.now();
  return {
    name: "Linear Search",
    approach: "Sequential (Brute Force)",
    found: foundIndex !== -1,
    item: foundIndex !== -1 ? data[foundIndex] : null,
    comparisons,
    timeMs: end - start,
    timeComplexity: "O(n)",
    spaceComplexity: "O(1)"
  };
}

function binarySearch(sortedData, key, query) {
  const target = query.trim().toLowerCase();
  const start = performance.now();
  let left = 0;
  let right = sortedData.length - 1;
  let comparisons = 0;
  let foundIndex = -1;

  while (left <= right) {
    const mid = Math.floor((left + right) / 2);
    const midVal = sortedData[mid][key].toLowerCase();
    comparisons++;

    if (midVal === target) {
      foundIndex = mid;
      break;
    } else if (midVal < target) {
      left = mid + 1;
    } else {
      right = mid - 1;
    }
  }

  const end = performance.now();
  return {
    name: "Binary Search",
    approach: "Divide and Conquer",
    found: foundIndex !== -1,
    item: foundIndex !== -1 ? sortedData[foundIndex] : null,
    comparisons,
    timeMs: end - start,
    timeComplexity: "O(log n)",
    spaceComplexity: "O(1)"
  };
}

function renderResults(linearRes, binaryRes, sortTimeMs) {
  const section = document.getElementById("resultsSection");
  const banner = document.getElementById("foundBanner");
  const cardsContainer = document.getElementById("comparisonCards");
  const summaryBody = document.getElementById("summaryTableBody");

  section.style.display = "block";
  cardsContainer.innerHTML = "";
  summaryBody.innerHTML = "";

  const ratio = binaryRes.comparisons > 0
    ? linearRes.comparisons / binaryRes.comparisons
    : 1;
  const insightHtml = ratio >= 1.5
    ? `<span class="insight-pill">Binary Search ${ratio >= 10 ? Math.round(ratio).toLocaleString("id-ID") : ratio.toFixed(1)}× lebih hemat langkah</span>`
    : "";

  const foundItem = binaryRes.item || linearRes.item;
  if (foundItem) {
    banner.className = "found-banner success";
    banner.innerHTML = `
      <div>
        <strong>Data Ditemukan:</strong> ${escapeHtml(foundItem.nama)}
        (NIM: <span class="nim-cell">${escapeHtml(foundItem.nim)}</span> — ${escapeHtml(foundItem.jurusan)})
      </div>
      ${insightHtml}
    `;
  } else {
    banner.className = "found-banner not-found";
    banner.innerHTML = `
      <div>
        <strong>Data Tidak Ditemukan:</strong> Tidak ada mahasiswa yang cocok dengan kata kunci tersebut.
      </div>
      ${insightHtml}
    `;
  }

  const results = [
    { data: linearRes, isPrimary: false },
    { data: binaryRes, isPrimary: true }
  ];

  results.forEach(({ data, isPrimary }) => {
    const card = document.createElement("div");
    card.className = "algo-card" + (isPrimary ? " highlight" : "");
    const badge = isPrimary
      ? `<span class="badge badge-fast">Divide &amp; Conquer</span>`
      : `<span class="badge badge-normal">Sequential</span>`;

    const statusBadge = data.found
      ? `<span class="badge badge-found">Ditemukan</span>`
      : `<span class="badge badge-missing">Tidak Ditemukan</span>`;

    const extraMetric = isPrimary
      ? `
        <div class="metric-item">
          <span class="metric-label">Waktu Sorting Awal</span>
          <span class="metric-val">${sortTimeMs.toFixed(4)} ms</span>
        </div>
      `
      : `
        <div class="metric-item">
          <span class="metric-label">Kebutuhan Data Terurut</span>
          <span class="metric-val">Tidak perlu</span>
        </div>
      `;

    card.innerHTML = `
      <div class="algo-card-head">
        <h3>${data.name}</h3>
        ${badge}
      </div>

      <div class="hero-metric">
        <span class="hero-label">Jumlah Langkah Perbandingan</span>
        <div class="hero-value">${data.comparisons.toLocaleString("id-ID")} kali</div>
      </div>

      <div class="metrics-grid">
        <div class="metric-item">
          <span class="metric-label">Waktu Pencarian</span>
          <span class="metric-val">${data.timeMs.toFixed(4)} ms</span>
        </div>
        <div class="metric-item">
          <span class="metric-label">Kompleksitas Waktu</span>
          <span class="metric-val"><span class="code-chip">${data.timeComplexity}</span></span>
        </div>
        <div class="metric-item">
          <span class="metric-label">Status Pencarian</span>
          <span class="metric-val">${data.found ? "Ditemukan" : "Tidak Ditemukan"}</span>
        </div>
        ${extraMetric}
      </div>
    `;
    cardsContainer.appendChild(card);

    summaryBody.innerHTML += `
      <tr>
        <td><strong>${data.name}</strong></td>
        <td>${data.approach}</td>
        <td class="center">${statusBadge}</td>
        <td class="num"><strong>${data.comparisons.toLocaleString("id-ID")}</strong></td>
        <td class="num">${data.timeMs.toFixed(4)} ms</td>
        <td class="center"><span class="code-chip">${data.timeComplexity}</span></td>
        <td class="center"><span class="code-chip">${data.spaceComplexity}</span></td>
      </tr>
    `;
  });

  section.scrollIntoView({ behavior: "smooth", block: "start" });
}

function generateStudents(count, presetBtnId) {
  const firstNames = ["Adi", "Budi", "Citra", "Dewi", "Eko", "Fajar", "Gita", "Hendra", "Indah", "Joko", "Kartika", "Lukman", "Maya", "Nanda", "Putra", "Rina", "Sari", "Taufik", "Utami", "Wahyu"];
  const lastNames = ["Pratama", "Santoso", "Lestari", "Wijaya", "Saputra", "Nugroho", "Kusuma", "Hidayat", "Permata", "Susilo", "Ramadhan", "Maulana", "Puspita", "Setiawan", "Firmansyah"];
  const majors = ["Teknik Informatika", "Sistem Informasi", "Ilmu Komputer", "Teknik Komputer"];

  const generated = [];
  for (let i = 1; i <= count; i++) {
    const nim = String(240000000 + i);
    const fn = firstNames[i % firstNames.length];
    const ln = lastNames[Math.floor(i / firstNames.length) % lastNames.length];
    const nama = `${fn} ${ln} ${i}`;
    const jurusan = majors[i % majors.length];
    generated.push({ nim, nama, jurusan });
  }

  students = generated;
  currentPage = 1;
  setActivePreset(presetBtnId);
  saveToStorage();
  renderTable();
  document.getElementById("resultsSection").style.display = "none";
}

document.getElementById("searchBy").addEventListener("change", updateSearchPlaceholder);

document.getElementById("searchForm").addEventListener("submit", (e) => {
  e.preventDefault();
  const key = document.getElementById("searchBy").value;
  const query = document.getElementById("searchQuery").value.trim();

  if (!query || students.length === 0) return;

  const linearRes = linearSearch(students, key, query);

  const sortStart = performance.now();
  const sortedCopy = [...students].sort((a, b) =>
    a[key].toLowerCase().localeCompare(b[key].toLowerCase())
  );
  const sortEnd = performance.now();

  const binaryRes = binarySearch(sortedCopy, key, query);
  renderResults(linearRes, binaryRes, sortEnd - sortStart);
});

document.getElementById("addStudentForm").addEventListener("submit", (e) => {
  e.preventDefault();
  const nim = document.getElementById("inputNim").value.trim();
  const nama = document.getElementById("inputNama").value.trim();
  const jurusan = document.getElementById("inputJurusan").value.trim();

  if (!nim || !nama || !jurusan) return;

  students.push({ nim, nama, jurusan });
  currentPage = getTotalPages();
  setActivePreset(null);
  saveToStorage();
  renderTable();
  e.target.reset();
});

document.getElementById("btnDefault").addEventListener("click", () => {
  students = [...DEFAULT_STUDENTS];
  currentPage = 1;
  setActivePreset("btnDefault");
  saveToStorage();
  renderTable();
  document.getElementById("resultsSection").style.display = "none";
});

document.getElementById("btnGen1k").addEventListener("click", () => generateStudents(1000, "btnGen1k"));
document.getElementById("btnGen10k").addEventListener("click", () => generateStudents(10000, "btnGen10k"));
document.getElementById("btnGen100k").addEventListener("click", () => generateStudents(100000, "btnGen100k"));

document.getElementById("btnWorstCase").addEventListener("click", () => {
  if (students.length === 0) return;
  const key = document.getElementById("searchBy").value;
  const lastStudent = students[students.length - 1];
  const input = document.getElementById("searchQuery");
  input.value = lastStudent[key];
  input.focus();
});

document.getElementById("btnFirstPage").addEventListener("click", () => {
  currentPage = 1;
  renderTable();
});

document.getElementById("btnPrevPage").addEventListener("click", () => {
  if (currentPage > 1) {
    currentPage--;
    renderTable();
  }
});

document.getElementById("btnNextPage").addEventListener("click", () => {
  if (currentPage < getTotalPages()) {
    currentPage++;
    renderTable();
  }
});

document.getElementById("btnLastPage").addEventListener("click", () => {
  currentPage = getTotalPages();
  renderTable();
});

document.getElementById("jumpPageForm").addEventListener("submit", (e) => {
  e.preventDefault();
  const targetPage = parseInt(document.getElementById("jumpPageInput").value, 10);
  if (!isNaN(targetPage)) {
    currentPage = Math.min(Math.max(1, targetPage), getTotalPages());
    renderTable();
  }
});

updateSearchPlaceholder();
renderTable();