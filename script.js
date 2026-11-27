/* ==========================================================================
   RUANG PELUANG - MAIN INTERACTIVE LOGIC (SPA, SIMULASI, KUIS, REFLEKSI)
   ========================================================================== */

let namaSiswa = localStorage.getItem('rp_nama_siswa') || 'Pelajar Hebat';

// ==========================================================================
// 1. SISTEM NAVIGASI SPA (SIDEBAR, SUBMENU, TOPBAR, CARD, FOOTER)
// ==========================================================================
function navigateToScreen(targetId) {
    if (!targetId) return;
    const targetScreen = document.getElementById(targetId);
    if (!targetScreen) return;

    // Ganti screen aktif
    document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
    targetScreen.classList.add('active');
    targetScreen.scrollTop = 0;

    // Sinkronisasi status active di Sidebar utama
    const modulScreens = ['screen-2', 'screen-3', 'screen-modul-3', 'screen-modul-4', 'screen-modul-5'];
    document.querySelectorAll('.sidebar-menu .nav-btn').forEach(btn => {
        const btnTarget = btn.getAttribute('data-target');
        const isMatch = btnTarget === targetId || (btnTarget === 'screen-modules' && modulScreens.includes(targetId));
        btn.classList.toggle('active', isMatch);
    });

    // Sinkronisasi Submenu Modul di Sidebar
    document.querySelectorAll('.subnav-btn').forEach(btn => {
        btn.classList.toggle('active', btn.getAttribute('data-target') === targetId);
    });

    // Sinkronisasi Topbar
    document.querySelectorAll('.top-link').forEach(link => {
        const lTarget = link.getAttribute('data-target');
        const isMatch = lTarget === targetId || (lTarget === 'screen-modules' && modulScreens.includes(targetId));
        link.classList.toggle('active', isMatch);
    });

    // Jalankan inisialisasi khusus saat layar tertentu dibuka
    if (targetId === 'screen-3' && !simulasiChartInstance) {
        initSimulasiChart();
        acakIsiStoples();
    }
    if (targetId === 'screen-modul-3' && !komplemenChartInstance) {
        initKomplemenChart();
    }
    if (targetId === 'screen-modul-4' && !daduMatrixInitialized) {
        initMatriksDadu();
    }
    if (targetId === 'screen-modul-5' && !fhChartInstance) {
        initFhChart();
    }
    if (targetId === 'screen-refleksi') {
        muatDataRefleksi();
    }
    if (targetId === 'screen-quiz' && !quizStarted) {
        mulaiKuis();
    }

    renderMathJaxSafe();
}

function renderMathJaxSafe() {
    if (window.MathJax && MathJax.typesetPromise) {
        MathJax.typesetPromise().catch(() => {});
    }
}

document.addEventListener('DOMContentLoaded', () => {
    // Delegasi klik untuk semua elemen yang memiliki atribut data-target
    document.addEventListener('click', (e) => {
        const targetEl = e.target.closest('[data-target]');
        if (targetEl) {
            const targetScreen = targetEl.getAttribute('data-target');
            navigateToScreen(targetScreen);
        }
    });

    // Muat nama siswa jika tersimpan
    updateTampilanNama();

    const btnMulai = document.getElementById('btn-mulai-belajar');
    const inputNama = document.getElementById('input-nama-siswa');
    const errorNama = document.getElementById('error-nama');

    if (localStorage.getItem('rp_nama_siswa') && inputNama) {
        inputNama.value = localStorage.getItem('rp_nama_siswa');
    }

    if (btnMulai) {
        btnMulai.addEventListener('click', () => {
            const val = inputNama.value.trim();
            if (!val) {
                errorNama.style.display = 'block';
                inputNama.classList.add('shake-error');
                setTimeout(() => inputNama.classList.remove('shake-error'), 450);
                return;
            }
            errorNama.style.display = 'none';
            namaSiswa = val;
            localStorage.setItem('rp_nama_siswa', namaSiswa);
            updateTampilanNama();
            navigateToScreen('screen-modules');
        });
    }

    // Inisialisasi fitur interaktif
    initDragAndDropDadu();
    initStoplesBola();
    initKomplemenSlider();
    initMatriksDadu();
    initLabFrekuensiHarapan();
    initRefleksiInteraktif();
    mulaiKuis();
});

function updateTampilanNama() {
    const sapaan = document.getElementById('sapaan-siswa');
    const rekapNama = document.getElementById('rekap-nama-siswa');
    const certNama = document.getElementById('nama-sertifikat');
    if (sapaan) sapaan.textContent = `Halo, ${namaSiswa}! 👋`;
    if (rekapNama) rekapNama.textContent = namaSiswa;
    if (certNama) certNama.textContent = namaSiswa;
}

// ==========================================================================
// 2. SISTEM 3-TAB MODUL, STEP CARD & LATIHAN MANDIRI
// ==========================================================================
document.addEventListener('click', (e) => {
    const tabBtn = e.target.closest('.tab-btn');
    if (tabBtn) {
        const tabContainer = tabBtn.closest('.module-tabs');
        const moduleName = tabContainer.getAttribute('data-module');
        const targetTabId = tabBtn.getAttribute('data-tab');
        switchModuleTab(moduleName, targetTabId);
    }
});

function switchModuleTab(moduleName, targetTabId) {
    const tabContainer = document.querySelector(`.module-tabs[data-module="${moduleName}"]`);
    if (!tabContainer) return;

    const parentScreen = tabContainer.closest('.screen');
    tabContainer.querySelectorAll('.tab-btn').forEach(btn => {
        btn.classList.toggle('active', btn.getAttribute('data-tab') === targetTabId);
    });

    parentScreen.querySelectorAll('.tab-panel').forEach(panel => {
        panel.classList.toggle('active', panel.id === targetTabId);
    });

    // Pastikan chart ter-render rapi saat tab lab dibuka
    if (targetTabId === 'm2-tab-lab' && !simulasiChartInstance) {
        initSimulasiChart();
        acakIsiStoples();
    }
    if (targetTabId === 'm3-tab-lab' && !komplemenChartInstance) {
        initKomplemenChart();
    }
    if (targetTabId === 'm5-tab-lab' && !fhChartInstance) {
        initFhChart();
    }

    renderMathJaxSafe();
}

function toggleStepCard(stepId) {
    const card = document.getElementById(stepId);
    if (card) card.classList.toggle('open');
}

function unlockAndOpenStep(stepId) {
    const card = document.getElementById(stepId);
    if (card) {
        card.classList.add('unlocked', 'open');
        card.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        renderMathJaxSafe();
    }
}

function tampilContohM1(jenis, btnEl) {
    document.querySelectorAll('#m1-contoh-group .pill-btn').forEach(b => b.classList.remove('active'));
    if (btnEl) btnEl.classList.add('active');

    const box = document.getElementById('m1-contoh-box');
    if (!box) return;

    const konten = {
        koin: `<strong>Pelemparan 1 Keping Uang Logam:</strong><br>
               • Ruang Sampel: $S = \\{\\text{Angka}, \\text{Gambar}\\}$ atau $S = \\{A, G\\}$<br>
               • Titik Sampel: $A$ dan $G$ &nbsp;|&nbsp; Banyak anggota: $n(S) = 2$`,
        dadu: `<strong>Pelemparan 1 Buah Dadu Bermata 6:</strong><br>
               • Ruang Sampel: $S = \\{1, 2, 3, 4, 5, 6\\}$<br>
               • Titik Sampel: $1, 2, 3, 4, 5,$ dan $6$ &nbsp;|&nbsp; Banyak anggota: $n(S) = 6$`,
        huruf: `<strong>Pengambilan 1 Kartu Huruf dari Kata "MATA":</strong><br>
               • Ruang Sampel: $S = \\{M, A_1, T, A_2\\}$<br>
               • Banyak anggota: $n(S) = 4$ (huruf A ada 2 kartu berbeda)`
    };

    box.innerHTML = konten[jenis] || konten.koin;
    renderMathJaxSafe();
}

function cekLatihanUmum(prefix, kunciJawaban, pembahasan) {
    const inputEl = document.getElementById(`${prefix}-input`);
    const feedbackEl = document.getElementById(`${prefix}-feedback`);
    if (!inputEl || !feedbackEl) return;

    const val = parseFloat(inputEl.value.replace(',', '.'));
    feedbackEl.style.display = 'block';

    if (isNaN(val)) {
        feedbackEl.style.background = '#FEF2F2';
        feedbackEl.style.color = '#B91C1C';
        feedbackEl.style.border = '1.5px solid #FCA5A5';
        feedbackEl.innerHTML = '⚠️ Masukkan angka jawabanmu terlebih dahulu.';
        return;
    }

    if (Math.abs(val - kunciJawaban) < 0.005) {
        feedbackEl.style.background = '#ECFDF5';
        feedbackEl.style.color = '#065F46';
        feedbackEl.style.border = '1.5px solid #6EE7B7';
        feedbackEl.innerHTML = `✅ <strong>Tepat Sekali!</strong> ${pembahasan}`;
    } else {
        feedbackEl.style.background = '#FEF2F2';
        feedbackEl.style.color = '#991B1B';
        feedbackEl.style.border = '1.5px solid #FCA5A5';
        feedbackEl.innerHTML = `❌ <strong>Belum tepat.</strong> Coba periksa kembali langkah perhitungannya!`;
    }
    renderMathJaxSafe();
}

// ==========================================================================
// 3. MODUL 1 LAB: DRAG & DROP RUANG SAMPEL DADU
// ==========================================================================
function initDragAndDropDadu() {
    const draggables = document.querySelectorAll('.draggable');
    const dropZone = document.getElementById('drop-zone');
    const conclusionBox = document.getElementById('conclusion-box');
    if (!dropZone) return;

    let droppedCount = 0;

    draggables.forEach(item => {
        item.addEventListener('dragstart', (e) => {
            e.dataTransfer.setData('text/plain', item.id);
        });

        // Dukungan klik langsung untuk layar sentuh / HP
        item.addEventListener('click', () => {
            if (item.parentElement.id === 'drag-items') {
                pindahkanKeDropZone(item);
            }
        });
    });

    dropZone.addEventListener('dragover', (e) => {
        e.preventDefault();
        dropZone.classList.add('hovered');
    });

    dropZone.addEventListener('dragleave', () => {
        dropZone.classList.remove('hovered');
    });

    dropZone.addEventListener('drop', (e) => {
        e.preventDefault();
        dropZone.classList.remove('hovered');
        const id = e.dataTransfer.getData('text/plain');
        const draggedEl = document.getElementById(id);
        if (draggedEl && draggedEl.parentElement.id === 'drag-items') {
            pindahkanKeDropZone(draggedEl);
        }
    });

    function pindahkanKeDropZone(el) {
        const placeholder = dropZone.querySelector('.placeholder-text');
        if (placeholder) placeholder.remove();

        dropZone.appendChild(el);
        droppedCount++;

        if (droppedCount >= 6 && conclusionBox) {
            conclusionBox.style.display = 'block';
            renderMathJaxSafe();
        }
    }
}

// ==========================================================================
// 4. MODUL 2 LAB: SIMULASI KOIN EMPIRIK & STOPLES BOLA TEORETIK
// ==========================================================================
let countA = 0;
let countG = 0;
let simulasiChartInstance = null;

function pilihLabM2(mode) {
    const subEmp = document.getElementById('m2-sub-empirik');
    const subTeo = document.getElementById('m2-sub-teoretik');
    const btnEmp = document.getElementById('btn-sub-empirik');
    const btnTeo = document.getElementById('btn-sub-teoretik');

    if (mode === 'empirik') {
        subEmp.style.display = 'flex';
        subTeo.style.display = 'none';
        btnEmp.classList.add('active');
        btnTeo.classList.remove('active');
    } else {
        subEmp.style.display = 'none';
        subTeo.style.display = 'flex';
        btnEmp.classList.remove('active');
        btnTeo.classList.add('active');
        acakIsiStoples();
    }
    renderMathJaxSafe();
}

function initSimulasiChart() {
    const ctx = document.getElementById('simulasiChart');
    if (!ctx) return;
    if (simulasiChartInstance) simulasiChartInstance.destroy();

    simulasiChartInstance = new Chart(ctx, {
        type: 'bar',
        data: {
            labels: ['Angka (A)', 'Gambar (G)'],
            datasets: [{
                label: 'Frekuensi Relatif (fr)',
                data: [0, 0],
                backgroundColor: ['#0EA5E9', '#F59E0B'],
                borderRadius: 10
            }]
        },
        options: {
            responsive: true,
            scales: {
                y: { beginAtZero: true, max: 1 }
            },
            plugins: {
                legend: { display: false }
            }
        }
    });
}

function simulasiLempar(jumlah) {
    const coin = document.getElementById('the-coin');
    if (coin) {
        coin.classList.remove('flip-animation');
        void coin.offsetWidth;
        coin.classList.add('flip-animation');
    }

    for (let i = 0; i < jumlah; i++) {
        if (Math.random() < 0.5) countA++;
        else countG++;
    }

    const total = countA + countG;
    const freqA = total > 0 ? (countA / total) : 0;
    const freqG = total > 0 ? (countG / total) : 0;

    document.getElementById('count-A').textContent = countA;
    document.getElementById('count-G').textContent = countG;
    document.getElementById('freq-A').textContent = freqA.toFixed(3);
    document.getElementById('freq-G').textContent = freqG.toFixed(3);
    document.getElementById('total-N').textContent = total;

    if (!simulasiChartInstance) initSimulasiChart();
    if (simulasiChartInstance) {
        simulasiChartInstance.data.datasets[0].data = [freqA.toFixed(3), freqG.toFixed(3)];
        simulasiChartInstance.update();
    }

    const concl = document.getElementById('simulasi-conclusion');
    if (total >= 30 && concl) {
        concl.style.display = 'block';
    }
}

function resetSimulasi() {
    countA = 0;
    countG = 0;
    document.getElementById('count-A').textContent = '0';
    document.getElementById('count-G').textContent = '0';
    document.getElementById('freq-A').textContent = '0';
    document.getElementById('freq-G').textContent = '0';
    document.getElementById('total-N').textContent = '0';
    if (simulasiChartInstance) {
        simulasiChartInstance.data.datasets[0].data = [0, 0];
        simulasiChartInstance.update();
    }
    const concl = document.getElementById('simulasi-conclusion');
    if (concl) concl.style.display = 'none';
}

// Stoples Bola Teoretik
let targetBolaBiru = 0;
let targetTotalBola = 0;
let bolaBiruTerpilih = 0;

function initStoplesBola() {
    const btnAcak = document.getElementById('btn-acak-bola');
    const btnCek = document.getElementById('btn-cek-teori');

    if (btnAcak) btnAcak.addEventListener('click', acakIsiStoples);
    if (btnCek) {
        btnCek.addEventListener('click', () => {
            const inA = parseInt(document.getElementById('input-nA').value, 10);
            const inS = parseInt(document.getElementById('input-nS').value, 10);
            const fb = document.getElementById('teori-feedback');
            const sol = document.getElementById('teori-solution');

            if (inA === targetBolaBiru && inS === targetTotalBola) {
                fb.style.display = 'block';
                sol.innerHTML = `$$P(\\text{Biru}) = \\frac{n(\\text{Biru})}{n(S)} = \\frac{${targetBolaBiru}}{${targetTotalBola}} = ${(targetBolaBiru / targetTotalBola).toFixed(2)}$$`;
                renderMathJaxSafe();
            } else {
                btnCek.classList.add('shake-error');
                setTimeout(() => btnCek.classList.remove('shake-error'), 400);
                alert(`Belum tepat! Pastikan semua bola biru (${targetBolaBiru}) sudah diklik dan hitung total seluruh bola (${targetTotalBola}) di dalam stoples.`);
            }
        });
    }
    acakIsiStoples();
}

function acakIsiStoples() {
    const container = document.getElementById('ball-container');
    if (!container) return;

    container.innerHTML = '';
    bolaBiruTerpilih = 0;
    document.getElementById('input-nA').value = '';
    document.getElementById('input-nS').value = '';
    const fb = document.getElementById('teori-feedback');
    if (fb) fb.style.display = 'none';

    targetTotalBola = Math.floor(Math.random() * 5) + 8; // 8 - 12 bola
    targetBolaBiru = Math.floor(Math.random() * 4) + 3; // 3 - 6 bola biru

    const warnaList = [];
    for (let i = 0; i < targetBolaBiru; i++) warnaList.push('biru');
    for (let i = targetBolaBiru; i < targetTotalBola; i++) warnaList.push('merah');
    warnaList.sort(() => Math.random() - 0.5);

    const posisi = [
        [45, 210], [80, 212], [115, 210], [150, 212],
        [40, 175], [75, 178], [110, 175], [148, 178],
        [52, 140], [90, 142], [128, 140], [160, 145]
    ];

    warnaList.forEach((warna, idx) => {
        const [cx, cy] = posisi[idx];
        const circle = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
        circle.setAttribute('cx', cx);
        circle.setAttribute('cy', cy);
        circle.setAttribute('r', '15');
        circle.setAttribute('fill', warna === 'biru' ? '#0EA5E9' : '#EF4444');
        circle.classList.add('interactive-ball');

        circle.addEventListener('click', () => {
            if (warna === 'biru') {
                if (!circle.classList.contains('ball-selected')) {
                    circle.classList.add('ball-selected');
                    bolaBiruTerpilih++;
                    document.getElementById('input-nA').value = bolaBiruTerpilih;
                }
            } else {
                circle.classList.add('ball-error');
                setTimeout(() => circle.classList.remove('ball-error'), 400);
            }
        });

        container.appendChild(circle);
    });
}

// ==========================================================================
// 5. MODUL 3 LAB: PELUANG KOMPLEMEN (SLIDER & DONAT)
// ==========================================================================
let komplemenChartInstance = null;

function initKomplemenChart() {
    const ctx = document.getElementById('komplemenChart');
    if (!ctx) return;
    if (komplemenChartInstance) komplemenChartInstance.destroy();

    komplemenChartInstance = new Chart(ctx, {
        type: 'doughnut',
        data: {
            labels: ['Terjadi P(A)', "Komplemen P(A')"],
            datasets: [{
                data: [0.4, 0.6],
                backgroundColor: ['#0EA5E9', '#F59E0B'],
                borderWidth: 2,
                borderColor: '#FFFFFF'
            }]
        },
        options: {
            responsive: true,
            cutout: '62%'
        }
    });
}

function initKomplemenSlider() {
    const slider = document.getElementById('komplemen-slider');
    const valLabel = document.getElementById('slider-val');
    const formulaDisplay = document.getElementById('formula-display');
    if (!slider) return;

    slider.addEventListener('input', () => {
        const pA = parseInt(slider.value, 10) / 100;
        const pAc = 1 - pA;
        if (valLabel) valLabel.textContent = pA.toFixed(2);
        if (formulaDisplay) {
            formulaDisplay.innerHTML = `$$${pA.toFixed(2)} + ${pAc.toFixed(2)} = 1$$`;
            renderMathJaxSafe();
        }
        if (!komplemenChartInstance) initKomplemenChart();
        if (komplemenChartInstance) {
            komplemenChartInstance.data.datasets[0].data = [pA.toFixed(2), pAc.toFixed(2)];
            komplemenChartInstance.update();
        }
    });
}

// ==========================================================================
// 6. MODUL 4 LAB: MATRIKS RUANG SAMPEL 2 DADU (6x6)
// ==========================================================================
let daduMatrixInitialized = false;
let foundPairs = new Set();
let sumCounts = Array(13).fill(0);
let daduChartInstance = null;

function initMatriksDadu() {
    const table = document.getElementById('dadu-matrix');
    if (!table) return;
    daduMatrixInitialized = true;

    let html = '<thead><tr><th>D1\\D2</th>';
    for (let c = 1; c <= 6; c++) html += `<th>${c}</th>`;
    html += '</tr></thead><tbody>';

    for (let r = 1; r <= 6; r++) {
        html += `<tr><th>${r}</th>`;
        for (let c = 1; c <= 6; c++) {
            html += `<td class="matrix-cell" id="cell-${r}-${c}">(${r},${c})</td>`;
        }
        html += '</tr>';
    }
    html += '</tbody>';
    table.innerHTML = html;

    const chartCtx = document.getElementById('daduChart');
    if (chartCtx) {
        if (daduChartInstance) daduChartInstance.destroy();
        daduChartInstance = new Chart(chartCtx, {
            type: 'bar',
            data: {
                labels: ['2', '3', '4', '5', '6', '7', '8', '9', '10', '11', '12'],
                datasets: [{
                    label: 'Frekuensi Jumlah Mata Dadu',
                    data: Array(11).fill(0),
                    backgroundColor: '#0EA5E9',
                    borderRadius: 6
                }]
            },
            options: {
                responsive: true,
                plugins: { legend: { display: false } },
                scales: { y: { beginAtZero: true, ticks: { stepSize: 1 } } }
            }
        });
    }

    const btnLempar = document.getElementById('btn-lempar-dadu');
    const btnReset = document.getElementById('btn-reset-dadu');
    const btnTantangan = document.getElementById('btn-cek-tantangan');

    if (btnLempar) {
        btnLempar.onclick = () => {
            // Lempar hingga menemukan pasangan baru agar siswa tidak jenuh menunggu sel terakhir
            let d1, d2, key;
            if (foundPairs.size < 36) {
                do {
                    d1 = Math.floor(Math.random() * 6) + 1;
                    d2 = Math.floor(Math.random() * 6) + 1;
                    key = `${d1}-${d2}`;
                } while (foundPairs.has(key) && foundPairs.size > 25);
            } else {
                d1 = Math.floor(Math.random() * 6) + 1;
                d2 = Math.floor(Math.random() * 6) + 1;
                key = `${d1}-${d2}`;
            }

            document.getElementById('dadu-1-box').textContent = d1;
            document.getElementById('dadu-2-box').textContent = d2;

            if (!foundPairs.has(key)) {
                foundPairs.add(key);
                const cell = document.getElementById(`cell-${key}`);
                if (cell) cell.classList.add('marked');
                sumCounts[d1 + d2]++;
            }

            document.getElementById('matrix-counter').textContent = `Titik sampel ditemukan: ${foundPairs.size} dari 36`;

            if (daduChartInstance) {
                daduChartInstance.data.datasets[0].data = sumCounts.slice(2);
                daduChartInstance.update();
            }

            if (foundPairs.size >= 36) {
                const box = document.getElementById('pbl-challenge-box');
                if (box) box.style.display = 'block';
            }
        };
    }

    if (btnReset) {
        btnReset.onclick = () => {
            foundPairs.clear();
            sumCounts = Array(13).fill(0);
            document.querySelectorAll('.matrix-cell').forEach(c => c.classList.remove('marked'));
            document.getElementById('matrix-counter').textContent = 'Titik sampel ditemukan: 0 dari 36';
            document.getElementById('dadu-1-box').textContent = '🎲';
            document.getElementById('dadu-2-box').textContent = '🎲';
            const box = document.getElementById('pbl-challenge-box');
            if (box) box.style.display = 'none';
            if (daduChartInstance) {
                daduChartInstance.data.datasets[0].data = Array(11).fill(0);
                daduChartInstance.update();
            }
        };
    }

    if (btnTantangan) {
        btnTantangan.onclick = () => {
            const ans = parseInt(document.getElementById('input-tantangan').value, 10);
            const fb = document.getElementById('tantangan-feedback');
            if (ans === 6) {
                fb.style.color = '#16A34A';
                fb.innerHTML = '✅ Tepat! Pasangannya adalah (1,6), (2,5), (3,4), (4,3), (5,2), dan (6,1), sehingga $P(\\text{Jumlah } 7) = \\frac{6}{36} = \\frac{1}{6}$.';
            } else {
                fb.style.color = '#DC2626';
                fb.innerHTML = '❌ Belum tepat. Perhatikan garis diagonal pada tabel matriks yang jumlahnya 7!';
            }
            renderMathJaxSafe();
        };
    }
}

// ==========================================================================
// 7. MODUL 5: KONSEP BERTAHAP & LAB FREKUENSI HARAPAN
// ==========================================================================
let objekFhAktif = 'dadu';
let fhChartInstance = null;

function cekPolaFh(n, btnEl) {
    document.querySelectorAll('#m5-pola-buttons .pill-btn').forEach(b => b.classList.remove('active'));
    if (btnEl) btnEl.classList.add('active');

    const hasil = n / 6;
    const box = document.getElementById('m5-pola-hasil');
    const btnNext = document.getElementById('btn-ke-step-3');
    if (box) {
        box.style.display = 'block';
        box.innerHTML = `Jika dilempar <strong>$n = ${n}$ kali</strong>, harapan muncul mata dadu 6 adalah:<br>
        $$F_h = \\frac{1}{6} \\times ${n} = \\mathbf{${hasil}\\text{ kali}}$$`;
    }
    if (btnNext) btnNext.style.display = 'inline-flex';
    renderMathJaxSafe();
}

function setObjekFh(jenis, btnEl) {
    objekFhAktif = jenis;
    document.querySelectorAll('#m5-objek-group .pill-btn').forEach(b => b.classList.remove('active'));
    if (btnEl) btnEl.classList.add('active');
    updatePreviewFh();
}

function updatePreviewFh() {
    const slider = document.getElementById('fh-percobaan');
    const valSpan = document.getElementById('val-percobaan');
    const liveBox = document.getElementById('fh-formula-live');
    if (!slider) return;

    const n = parseInt(slider.value, 10);
    if (valSpan) valSpan.textContent = n;

    let pembagi = 6;
    let labelP = '\\frac{1}{6}';
    if (objekFhAktif === 'koin') { pembagi = 2; labelP = '\\frac{1}{2}'; }
    if (objekFhAktif === 'roda') { pembagi = 4; labelP = '\\frac{1}{4}'; }

    const target = (n / pembagi).toFixed(0);
    if (liveBox) {
        liveBox.innerHTML = `$F_h = ${labelP} \\times ${n} = \\mathbf{${target}}$ kali per sisi`;
        renderMathJaxSafe();
    }
}

function initFhChart() {
    const ctx = document.getElementById('fhChart');
    if (!ctx) return;
    if (fhChartInstance) fhChartInstance.destroy();

    fhChartInstance = new Chart(ctx, {
        type: 'bar',
        data: {
            labels: ['Sisi 1', 'Sisi 2', 'Sisi 3', 'Sisi 4', 'Sisi 5', 'Sisi 6'],
            datasets: [
                {
                    label: 'Hasil Percobaan Nyata',
                    data: [0, 0, 0, 0, 0, 0],
                    backgroundColor: '#0EA5E9',
                    borderRadius: 8
                },
                {
                    label: 'Frekuensi Harapan (Fh)',
                    data: [10, 10, 10, 10, 10, 10],
                    type: 'line',
                    borderColor: '#EF4444',
                    borderWidth: 3,
                    pointRadius: 4,
                    fill: false
                }
            ]
        },
        options: {
            responsive: true,
            scales: { y: { beginAtZero: true } }
        }
    });
}

function initLabFrekuensiHarapan() {
    const slider = document.getElementById('fh-percobaan');
    const btnRun = document.getElementById('btn-hitung-fh');

    if (slider) slider.addEventListener('input', updatePreviewFh);
    if (btnRun) {
        btnRun.addEventListener('click', () => {
            const n = parseInt(slider.value, 10);
            let labels = ['Sisi 1', 'Sisi 2', 'Sisi 3', 'Sisi 4', 'Sisi 5', 'Sisi 6'];
            if (objekFhAktif === 'koin') labels = ['Angka (A)', 'Gambar (G)'];
            if (objekFhAktif === 'roda') labels = ['Merah', 'Biru', 'Hijau', 'Kuning'];

            const jumlahSisi = labels.length;
            const hasilNyata = Array(jumlahSisi).fill(0);
            for (let i = 0; i < n; i++) {
                hasilNyata[Math.floor(Math.random() * jumlahSisi)]++;
            }

            const harapan = n / jumlahSisi;
            const garisHarapan = Array(jumlahSisi).fill(harapan);

            if (!fhChartInstance) initFhChart();
            if (fhChartInstance) {
                fhChartInstance.data.labels = labels;
                fhChartInstance.data.datasets[0].data = hasilNyata;
                fhChartInstance.data.datasets[1].data = garisHarapan;
                fhChartInstance.update();
            }

            const out = document.getElementById('fh-output-text');
            if (out) {
                out.innerHTML = `Dari <strong>${n} kali percobaan</strong>, frekuensi harapan teoretis tiap hasil adalah <strong>${harapan} kali</strong> (garis merah). Terlihat bahwa batang hasil percobaan nyata tersebar berdekatan di sekitar nilai harapannya!`;
            }
        });
    }
}

function cekLatihanFh(nomor, kunci) {
    cekLatihanUmum(`m5-lat${nomor}`, kunci,
        nomor === 1
            ? '$F_h(G) = P(G) \\times n = \\frac{1}{2} \\times 150 = 75\\text{ kali}$.'
            : '$F_h = 0,8 \\times 40 = 32\\text{ kali}$.'
    );
}

// ==========================================================================
// 8. PETA KONSEP INTERAKTIF
// ==========================================================================
const dataPetaKonsep = {
    1: {
        title: '1. Ruang Sampel ($S$) & Titik Sampel',
        desc: 'Setiap percobaan acak memiliki himpunan semua hasil yang mungkin disebut <strong>Ruang Sampel ($S$)</strong>, sedangkan setiap anggota tunggalnya disebut <strong>Titik Sampel</strong>.',
        formula: 'Contoh 1 Dadu: $S = \\{1, 2, 3, 4, 5, 6\\} \\implies n(S) = 6$',
        target: 'screen-2',
        btnText: 'Lihat Materi Modul 1 ➡️'
    },
    2: {
        title: '2. Peluang Empirik & Peluang Teoretik',
        desc: '<strong>Peluang Empirik</strong> dihitung dari rasio kemunculan pada percobaan nyata, sedangkan <strong>Peluang Teoretik</strong> membandingkan titik sampel kejadian dengan ruang sampel.',
        formula: '$$P(A) = \\frac{n(A)}{n(S)}$$',
        target: 'screen-3',
        btnText: 'Lihat Materi Modul 2 ➡️'
    },
    3: {
        title: '3. Peluang Komplemen ($A\'$)',
        desc: 'Kejadian $A$ (terjadi) dan $A\'$ (tidak terjadi) saling melengkapi sehingga jumlah peluang keduanya selalu sama dengan 1.',
        formula: '$$P(A) + P(A\') = 1 \\iff P(A\') = 1 - P(A)$$',
        target: 'screen-modul-3',
        btnText: 'Lihat Materi Modul 3 ➡️'
    },
    4: {
        title: '4. Ruang Sampel Dua Objek',
        desc: 'Jika dua percobaan dilakukan bersamaan, total titik sampelnya adalah hasil kali banyak kemungkinan masing-masing objek dan dapat disusun dalam tabel matriks.',
        formula: '$$n(S) = m \\times k \\quad (\\text{Contoh 2 Dadu: } 6 \\times 6 = 36)$$',
        target: 'screen-modul-4',
        btnText: 'Lihat Materi Modul 4 ➡️'
    },
    5: {
        title: '5. Frekuensi Harapan ($F_h$)',
        desc: 'Frekuensi harapan memperkirakan berapa kali suatu kejadian diharapkan muncul apabila percobaan dilakukan sebanyak $n$ kali.',
        formula: '$$F_h(A) = P(A) \\times n$$',
        target: 'screen-modul-5',
        btnText: 'Lihat Materi Modul 5 ➡️'
    }
};

function pilihNodeKonsep(nomor, nodeEl) {
    document.querySelectorAll('.concept-node').forEach(n => n.classList.remove('active'));
    if (nodeEl) nodeEl.classList.add('active');

    const info = dataPetaKonsep[nomor];
    if (!info) return;

    document.getElementById('cd-title').innerHTML = info.title;
    document.getElementById('cd-desc').innerHTML = info.desc;
    document.getElementById('cd-formula').innerHTML = info.formula;
    const btnGo = document.getElementById('cd-btn-go');
    btnGo.setAttribute('data-target', info.target);
    btnGo.innerHTML = info.btnText;

    renderMathJaxSafe();
}

// ==========================================================================
// 9. REFLEKSI SKALA 3-LEVEL & REKAP SKOR
// ==========================================================================
function initRefleksiInteraktif() {
    const scaleList = document.getElementById('refleksi-scale-list');
    const btnSimpan = document.getElementById('btn-simpan-refleksi');

    if (scaleList) {
        scaleList.addEventListener('click', (e) => {
            const pill = e.target.closest('.scale-pill');
            if (!pill) return;

            const row = pill.closest('.ref-scale-row');
            row.querySelectorAll('.scale-pill').forEach(p => p.classList.remove('active'));
            pill.classList.add('active');
        });
    }

    if (btnSimpan) {
        btnSimpan.addEventListener('click', () => {
            const skalaData = {};
            document.querySelectorAll('.ref-scale-row').forEach(row => {
                const mod = row.getAttribute('data-mod');
                const activePill = row.querySelector('.scale-pill.active');
                if (activePill) skalaData[mod] = activePill.getAttribute('data-val');
            });

            const catatan = document.getElementById('input-catatan-refleksi').value;
            localStorage.setItem('rp_refleksi_skala', JSON.stringify(skalaData));
            localStorage.setItem('rp_refleksi_catatan', catatan);

            const status = document.getElementById('status-simpan-refleksi');
            if (status) {
                status.style.display = 'inline';
                setTimeout(() => { status.style.display = 'none'; }, 3000);
            }
        });
    }

    muatDataRefleksi();
}

function muatDataRefleksi() {
    updateTampilanNama();

    const skorTersimpan = localStorage.getItem('rp_skor_kuis');
    const skorEl = document.getElementById('rekap-skor-kuis');
    if (skorEl) {
        skorEl.textContent = skorTersimpan !== null ? `${skorTersimpan} / 100` : 'Belum dikerjakan';
    }

    const skalaTersimpan = JSON.parse(localStorage.getItem('rp_refleksi_skala') || '{}');
    document.querySelectorAll('.ref-scale-row').forEach(row => {
        const mod = row.getAttribute('data-mod');
        const val = skalaTersimpan[mod];
        if (val) {
            row.querySelectorAll('.scale-pill').forEach(p => {
                p.classList.toggle('active', p.getAttribute('data-val') === val);
            });
        }
    });

    const catatanEl = document.getElementById('input-catatan-refleksi');
    if (catatanEl) {
        catatanEl.value = localStorage.getItem('rp_refleksi_catatan') || '';
    }
}

// ==========================================================================
// 10. KUIS EVALUASI (20 SOAL LENGKAP) & SERTIFIKAT
// ==========================================================================
const bankSoalKuis = [
    {
        q: '1. Himpunan semua hasil yang mungkin terjadi dari suatu percobaan acak disebut...',
        options: ['Titik Sampel', 'Ruang Sampel', 'Frekuensi Harapan', 'Kejadian Majemuk'],
        answer: 1
    },
    {
        q: '2. Banyak anggota ruang sampel $n(S)$ pada pelemparan sebuah dadu bermata 6 adalah...',
        options: ['2', '4', '6', '12'],
        answer: 2
    },
    {
        q: '3. Pada pelemparan 1 keping uang logam, titik sampel yang mungkin muncul adalah...',
        options: ['1 dan 2', 'Angka dan Gambar', 'Merah dan Biru', 'Genap dan Ganjil'],
        answer: 1
    },
    {
        q: '4. Dalam sebuah kantong terdapat 12 kelereng bernomor 1 sampai 12. Jika diambil satu secara acak, nilai $n(S)$ adalah...',
        options: ['6', '10', '12', '24'],
        answer: 2
    },
    {
        q: '5. Pada pelemparan sebuah dadu, banyak titik sampel munculnya mata dadu bilangan prima adalah...',
        options: ['2', '3', '4', '5'],
        answer: 1
    },
    {
        q: '6. Sebuah koin dilempar 50 kali dan muncul sisi Angka sebanyak 28 kali. Peluang empirik munculnya sisi Angka adalah...',
        options: ['0,28', '0,50', '0,56', '0,72'],
        answer: 2
    },
    {
        q: '7. Sebuah dadu dilempar sekali. Peluang teoretik munculnya mata dadu faktor dari 6 adalah...',
        options: ['$\\frac{1}{6}$', '$\\frac{2}{6}$', '$\\frac{3}{6}$', '$\\frac{4}{6}$'],
        answer: 3
    },
    {
        q: '8. Dalam kotak terdapat 5 bola merah, 3 bola kuning, dan 2 bola hijau. Peluang terambilnya bola kuning secara acak adalah...',
        options: ['$\\frac{2}{10}$', '$\\frac{3}{10}$', '$\\frac{5}{10}$', '$\\frac{3}{7}$'],
        answer: 1
    },
    {
        q: '9. Jika suatu percobaan dilakukan berulang kali dalam jumlah yang sangat besar, nilai peluang empirik akan mendekati...',
        options: ['0', '1', 'Peluang Teoretik', 'Frekuensi Harapan'],
        answer: 2
    },
    {
        q: '10. Nilai peluang suatu kejadian yang mustahil terjadi adalah...',
        options: ['0', '0,5', '1', '-1'],
        answer: 0
    },
    {
        q: '11. Jika peluang hujan pada sore hari adalah $0,32$, maka peluang tidak hujan pada sore hari adalah...',
        options: ['0,32', '0,58', '0,68', '0,78'],
        answer: 2
    },
    {
        q: '12. Hubungan yang benar antara peluang kejadian $P(A)$ dan komplemennya $P(A\')$ adalah...',
        options: ['$P(A) - P(A\') = 1$', '$P(A) + P(A\') = 1$', '$P(A) \\times P(A\') = 1$', '$P(A) = P(A\')$'],
        answer: 1
    },
    {
        q: '13. Sebuah dadu dilempar sekali. Peluang munculnya mata dadu bukan kelipatan 3 adalah...',
        options: ['$\\frac{1}{6}$', '$\\frac{2}{6}$', '$\\frac{4}{6}$', '$\\frac{5}{6}$'],
        answer: 2
    },
    {
        q: '14. Banyak anggota ruang sampel pada pelemparan dua keping uang logam secara bersamaan adalah...',
        options: ['2', '4', '6', '8'],
        answer: 1
    },
    {
        q: '15. Banyak anggota ruang sampel pada pelemparan sebuah koin dan sebuah dadu secara bersamaan adalah...',
        options: ['6', '8', '12', '36'],
        answer: 2
    },
    {
        q: '16. Pada pelemparan dua buah dadu bersamaan, banyak titik sampel munculnya mata dadu berjumlah 7 adalah...',
        options: ['5', '6', '7', '12'],
        answer: 1
    },
    {
        q: '17. Dua keping uang logam dilempar bersama-sama. Peluang munculnya satu Angka dan satu Gambar adalah...',
        options: ['$\\frac{1}{4}$', '$\\frac{2}{4}$', '$\\frac{3}{4}$', '$1$'],
        answer: 1
    },
    {
        q: '18. Sebuah dadu dilempar sebanyak 120 kali. Frekuensi harapan munculnya mata dadu bernomor genap adalah...',
        options: ['20 kali', '40 kali', '60 kali', '80 kali'],
        answer: 2
    },
    {
        q: '19. Peluang seorang siswa lulus ujian adalah $0,85$. Jika ada 200 siswa yang mengikuti ujian, banyak siswa yang diharapkan lulus adalah...',
        options: ['150 siswa', '170 siswa', '180 siswa', '185 siswa'],
        answer: 1
    },
    {
        q: '20. Dua dadu dilempar bersama sebanyak 72 kali. Frekuensi harapan munculnya mata dadu kembar adalah...',
        options: ['6 kali', '12 kali', '18 kali', '36 kali'],
        answer: 1
    }
];

let currentQuizIdx = 0;
let quizScore = 0;
let quizStarted = false;

function mulaiKuis() {
    quizStarted = true;
    currentQuizIdx = 0;
    quizScore = 0;

    const container = document.getElementById('quiz-container');
    const resultScreen = document.getElementById('quiz-result-screen');
    if (container) container.style.display = 'block';
    if (resultScreen) resultScreen.style.display = 'none';

    tampilkanSoalKuis();
}

function tampilkanSoalKuis() {
    const soal = bankSoalKuis[currentQuizIdx];
    if (!soal) return;

    document.getElementById('quiz-progress').textContent = `Soal ${currentQuizIdx + 1} dari ${bankSoalKuis.length}`;
    document.getElementById('quiz-score-badge').textContent = `Skor: ${quizScore}`;
    document.getElementById('quiz-question').innerHTML = soal.q;
    document.getElementById('quiz-feedback').innerHTML = '';

    const btnNext = document.getElementById('btn-next-quiz');
    btnNext.style.display = 'none';
    btnNext.textContent = currentQuizIdx === bankSoalKuis.length - 1 ? 'Lihat Sertifikat Hasil 🏆' : 'Soal Berikutnya ➡️';

    const optionsDiv = document.getElementById('quiz-options');
    optionsDiv.innerHTML = '';

    const hurufOpsi = ['A', 'B', 'C', 'D'];
    soal.options.forEach((optText, idx) => {
        const btn = document.createElement('button');
        btn.className = 'btn-outline';
        btn.style.cssText = 'text-align: left; padding: 14px 18px; font-size: 1rem; display: flex; align-items: center; gap: 10px;';
        btn.innerHTML = `<strong style="color: var(--primary-color);">${hurufOpsi[idx]}.</strong> <span>${optText}</span>`;

        btn.addEventListener('click', () => pilihJawabanKuis(idx, btn));
        optionsDiv.appendChild(btn);
    });

    renderMathJaxSafe();
}

function pilihJawabanKuis(selectedIdx, selectedBtn) {
    const soal = bankSoalKuis[currentQuizIdx];
    const allBtns = document.querySelectorAll('#quiz-options button');
    const feedback = document.getElementById('quiz-feedback');

    allBtns.forEach(b => b.disabled = true);

    if (selectedIdx === soal.answer) {
        quizScore += 5;
        selectedBtn.style.background = '#ECFDF5';
        selectedBtn.style.borderColor = '#10B981';
        selectedBtn.style.color = '#065F46';
        feedback.style.color = '#16A34A';
        feedback.textContent = '✅ Jawabanmu Benar! (+5 Poin)';
    } else {
        selectedBtn.style.background = '#FEF2F2';
        selectedBtn.style.borderColor = '#EF4444';
        selectedBtn.style.color = '#991B1B';

        const correctBtn = allBtns[soal.answer];
        if (correctBtn) {
            correctBtn.style.background = '#ECFDF5';
            correctBtn.style.borderColor = '#10B981';
            correctBtn.style.color = '#065F46';
        }
        feedback.style.color = '#DC2626';
        feedback.textContent = '❌ Kurang tepat. Perhatikan jawaban yang ditandai hijau!';
    }

    document.getElementById('quiz-score-badge').textContent = `Skor: ${quizScore}`;
    document.getElementById('btn-next-quiz').style.display = 'block';
}

document.addEventListener('click', (e) => {
    if (e.target && e.target.id === 'btn-next-quiz') {
        currentQuizIdx++;
        if (currentQuizIdx < bankSoalKuis.length) {
            tampilkanSoalKuis();
        } else {
            selesaiKuis();
        }
    }
    if (e.target && e.target.id === 'btn-restart-quiz') {
        mulaiKuis();
    }
    if (e.target && e.target.id === 'btn-cetak-hasil') {
        window.print();
    }
});

function selesaiKuis() {
    document.getElementById('quiz-container').style.display = 'none';
    const resultScreen = document.getElementById('quiz-result-screen');
    resultScreen.style.display = 'block';

    document.getElementById('nama-sertifikat').textContent = namaSiswa;
    document.getElementById('final-score-text').textContent = quizScore;

    localStorage.setItem('rp_skor_kuis', quizScore);
}