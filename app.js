/* ==========================================================================
   Cloud Security & Blockchain SMK Architecture Demo - Application Logic
   ========================================================================== */

// ── In-Memory Blockchain Ledger State ─────────────────────────────────────
const blockchainLedger = {
  // Hash -> Certificate Object
  "a3f5b79e1c2d3f4a5b6c7d8e9f0a1b2c3d4e5f6a7b8c9d0e1f2a3b4c5d6e7f8a": {
    nim: "105841114223",
    name: "TAZKIYAH",
    jurusan: "Teknik Komputer & Jaringan (TKJ)",
    tahunLulus: "2026",
    hash: "0xa3f5b79e1c2d3f4a5b6c7d8e9f0a1b2c3d4e5f6a7b8c9d0e1f2a3b4c5d6e7f8a",
    timestamp: "2026-08-20 14:32:10 UTC",
    issuer: "Kepala Sekolah (KMS Signed Key: 0x8F3a...91B2)",
    isValid: true
  },
  "7c2d114e9f0a1b2c3d4e5f6a7b8c9d0e1f2a3b4c5d6e7f8a9b0c1d2e3f4a5b6c": {
    nim: "105841114224",
    name: "SITI NURHALIZA",
    jurusan: "Rekayasa Perangkat Lunak (RPL)",
    tahunLulus: "2026",
    hash: "0x7c2d114e9f0a1b2c3d4e5f6a7b8c9d0e1f2a3b4c5d6e7f8a9b0c1d2e3f4a5b6c",
    timestamp: "2026-08-21 09:15:44 UTC",
    issuer: "Kepala Sekolah (KMS Signed Key: 0x8F3a...91B2)",
    isValid: true
  }
};

// Log Audit Trail
const auditLogs = [
  "[SYSTEM INIT] Zero Trust IAM & Cloud KMS Connected.",
  "[BLOCKCHAIN] SmartContract `IjazahVerificator.sol` deployed at 0x71C...4E9.",
  "[MINT SUCCESS] Certificate minted for TAZKIYAH (NIM: 105841114223).",
  "[MINT SUCCESS] Certificate minted for SITI NURHALIZA (NIM: 105841114224)."
];

// ── Tab Switching ────────────────────────────────────────────────────────
document.addEventListener('DOMContentLoaded', () => {
  setupTabs();
  renderLedgerTable();
  setupDropzones();
  setupForms();
});

function setupTabs() {
  const tabBtns = document.querySelectorAll('.tab-btn');
  const views = document.querySelectorAll('.view-content');

  tabBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      const targetView = btn.getAttribute('data-view');

      tabBtns.forEach(b => b.classList.remove('active'));
      views.forEach(v => v.classList.remove('active'));

      btn.classList.add('active');
      document.getElementById(`view-${targetView}`).classList.add('active');
    });
  });
}

// ── Helper: Compute SHA-256 Cryptographic Hash ──────────────────────────
async function calculateFileSHA256(file) {
  const arrayBuffer = await file.arrayBuffer();
  const hashBuffer = await crypto.subtle.digest('SHA-256', arrayBuffer);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  const hashHex = hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
  return hashHex;
}

async function calculateTextSHA256(text) {
  const encoder = new TextEncoder();
  const data = encoder.encode(text);
  const hashBuffer = await crypto.subtle.digest('SHA-256', data);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  const hashHex = hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
  return hashHex;
}

// ── Render Blockchain Ledger Table ────────────────────────────────────────
function renderLedgerTable() {
  const tbody = document.getElementById('ledger-table-body');
  if (!tbody) return;

  tbody.innerHTML = '';
  Object.values(blockchainLedger).forEach(cert => {
    const tr = document.createElement('tr');
    tr.innerHTML = `
      <td><strong>${cert.nim}</strong></td>
      <td>${cert.name}</td>
      <td><span class="badge badge-purple">${cert.jurusan}</span></td>
      <td><code style="font-size:0.75rem; color:#38bdf8;">${cert.hash.substring(0, 16)}...${cert.hash.substring(58)}</code></td>
      <td>${cert.timestamp}</td>
      <td>
        ${cert.isValid 
          ? '<span class="badge badge-success">✓ VALID IN LEDGER</span>' 
          : '<span class="badge badge-danger">✕ REVOKED</span>'}
      </td>
    `;
    tbody.appendChild(tr);
  });
}

// ── Setup Dropzones & File Upload Handlers ────────────────────────────────
function setupDropzones() {
  // Verifier Dropzone
  const verifyZone = document.getElementById('verify-dropzone');
  const verifyInput = document.getElementById('verify-file-input');

  if (verifyZone && verifyInput) {
    verifyZone.addEventListener('click', () => verifyInput.click());
    
    verifyZone.addEventListener('dragover', (e) => {
      e.preventDefault();
      verifyZone.classList.add('dragover');
    });

    verifyZone.addEventListener('dragleave', () => verifyZone.classList.remove('dragover'));

    verifyZone.addEventListener('drop', async (e) => {
      e.preventDefault();
      verifyZone.classList.remove('dragover');
      if (e.dataTransfer.files.length > 0) {
        await processVerifyFile(e.dataTransfer.files[0]);
      }
    });

    verifyInput.addEventListener('change', async (e) => {
      if (e.target.files.length > 0) {
        await processVerifyFile(e.target.files[0]);
      }
    });
  }

  // Admin Upload Dropzone
  const adminZone = document.getElementById('admin-dropzone');
  const adminInput = document.getElementById('admin-file-input');

  if (adminZone && adminInput) {
    adminZone.addEventListener('click', () => adminInput.click());
    adminInput.addEventListener('change', async (e) => {
      if (e.target.files.length > 0) {
        const file = e.target.files[0];
        document.getElementById('admin-filename-display').innerText = `File Terpilih: ${file.name} (${(file.size / 1024).toFixed(1)} KB)`;
        const hash = await calculateFileSHA256(file);
        document.getElementById('admin-calculated-hash').value = "0x" + hash;
      }
    });
  }
}

// ── Process File Verification ────────────────────────────────────────────
async function processVerifyFile(file) {
  const filenameEl = document.getElementById('verify-filename');
  const resultBox = document.getElementById('verification-result');

  filenameEl.innerText = `Memproses berkas: ${file.name}...`;

  const rawHash = await calculateFileSHA256(file);
  const formattedHash = "0x" + rawHash;
  const hashKey = rawHash.toLowerCase();

  const cert = blockchainLedger[hashKey];

  resultBox.className = 'verification-result-box';
  
  if (cert && cert.isValid) {
    resultBox.classList.add('valid');
    resultBox.innerHTML = `
      <div style="display:flex; align-items:center; gap:0.75rem; margin-bottom:1rem;">
        <div style="font-size:2rem; color:#10b981;">🛡️</div>
        <div>
          <h3 style="color:#10b981; margin:0;">STATUS: DOKUMEN VALID & ASLI</h3>
          <p style="color:#9ca3af; font-size:0.85rem; margin:0;">Verified by SmartContract IjazahVerificator (Polygon Supernet EVM)</p>
        </div>
      </div>
      <table style="width:100%; background:rgba(0,0,0,0.3); border-radius:8px; padding:0.5rem;">
        <tr><td style="width:140px; color:#9ca3af;">Nama Siswa</td><td><strong>${cert.name}</strong></td></tr>
        <tr><td style="color:#9ca3af;">NIM / NISN</td><td><strong>${cert.nim}</strong></td></tr>
        <tr><td style="color:#9ca3af;">Jurusan</td><td>${cert.jurusan}</td></tr>
        <tr><td style="color:#9ca3af;">Tahun Lulus</td><td>${cert.tahunLulus}</td></tr>
        <tr><td style="color:#9ca3af;">SHA-256 Hash</td><td><code style="font-size:0.75rem; color:#38bdf8;">${formattedHash}</code></td></tr>
        <tr><td style="color:#9ca3af;">Otorisasi KMS</td><td>${cert.issuer}</td></tr>
        <tr><td style="color:#9ca3af;">Waktu Minting</td><td>${cert.timestamp}</td></tr>
      </table>
    `;
    logTerminal(`[VERIFY SUCCESS] Dokumen '${file.name}' VALID! Hash matched: ${formattedHash.substring(0, 16)}...`);
  } else {
    resultBox.classList.add('invalid');
    resultBox.innerHTML = `
      <div style="display:flex; align-items:center; gap:0.75rem; margin-bottom:1rem;">
        <div style="font-size:2rem; color:#ef4444;">⚠️</div>
        <div>
          <h3 style="color:#ef4444; margin:0;">STATUS: DOKUMEN TIDAK VALID / PALSU</h3>
          <p style="color:#9ca3af; font-size:0.85rem; margin:0;">Document Hash Tampering Detected!</p>
        </div>
      </div>
      <p style="font-size:0.9rem; color:#fca5a5;">
        Hash cryptographic file ini (<code>${formattedHash.substring(0, 20)}...</code>) tidak terdaftar atau telah diubah (tampered) sehingga tidak cocok dengan catatan Ledger Blockchain.
      </p>
    `;
    logTerminal(`[VERIFY WARNING] Dokumen '${file.name}' INVALID / FALSIFIED! Hash not found in Ledger: ${formattedHash.substring(0, 16)}...`);
  }
}

// ── Setup Admin Minting Form ─────────────────────────────────────────────
function setupForms() {
  const mintForm = document.getElementById('mint-form');
  if (mintForm) {
    mintForm.addEventListener('submit', async (e) => {
      e.preventDefault();

      const nim = document.getElementById('mint-nim').value;
      const name = document.getElementById('mint-name').value;
      const jurusan = document.getElementById('mint-jurusan').value;
      let hash = document.getElementById('admin-calculated-hash').value;

      if (!hash) {
        // Generate pseudo hash from inputs if file not uploaded
        const raw = await calculateTextSHA256(nim + name + jurusan + Date.now());
        hash = "0x" + raw;
      }

      const cleanHash = hash.replace("0x", "").toLowerCase();

      // Add to Ledger
      blockchainLedger[cleanHash] = {
        nim: nim,
        name: name,
        jurusan: jurusan,
        tahunLulus: "2026",
        hash: "0x" + cleanHash,
        timestamp: new Date().toISOString().replace('T', ' ').substring(0, 19) + " UTC",
        issuer: "Kepala Sekolah (KMS Signed Key: 0x8F3a...91B2)",
        isValid: true
      };

      logTerminal(`[MINT SUCCESS] New Certificate minted! NIM: ${nim} | Name: ${name} | Hash: 0x${cleanHash.substring(0, 12)}...`);
      alert(`✅ Berhasil! Ijazah untuk ${name} (NIM: ${nim}) telah di-minting ke Blockchain!\nHash SHA-256: 0x${cleanHash}`);
      
      renderLedgerTable();
      mintForm.reset();
      document.getElementById('admin-filename-display').innerText = '';
    });
  }
}

// ── Pentest Simulator ───────────────────────────────────────────────────
function runPentestIDOR() {
  const term = document.getElementById('pentest-terminal');
  logTerminal("[PENTEST IDOR] Executing: POST /api/v1/grades/update (Role: SISWA)...", term);
  setTimeout(() => {
    logTerminal("HTTP/1.1 403 Forbidden", term);
    logTerminal('{"status":"error", "message":"Access Denied: Role [SISWA] is not authorized to access endpoint"}', term);
    alert("🔴 IDOR Test Outcome: 403 Forbidden! System rejected unauthorized role escalation attempt.");
  }, 600);
}

function runPentestSQLi() {
  const term = document.getElementById('pentest-terminal');
  logTerminal("[PENTEST SQLi] Injecting payload: ' OR '1'='1' -- into search field...", term);
  setTimeout(() => {
    logTerminal("[DEFENSE SUCCESS] Prepared Statement executed. Input sanitized as literal string.", term);
    logTerminal("Query: SELECT * FROM certs WHERE nim = ?", term);
    alert("🟢 SQLi Test Outcome: Protected via Parameterized Queries!");
  }, 600);
}

function runPentestTamperDemo() {
  const term = document.getElementById('pentest-terminal');
  logTerminal("[PENTEST TAMPER] Simulating 1-character modification on PDF Ijazah...", term);
  setTimeout(() => {
    logTerminal("Original Hash: 0xa3f5b79e1c2d3f4a5b6c...", term);
    logTerminal("Altered Hash:  0x91e2c84f0a1b2c3d4e5f...", term);
    logTerminal("Blockchain Match Result: NOT FOUND (Status: INVALID)", term);
    alert("🔴 Document Tampering Demo: Changing even 1 character completely breaks SHA-256 hash validation!");
  }, 600);
}

function logTerminal(msg, targetEl) {
  const container = targetEl || document.getElementById('audit-terminal-body');
  if (!container) return;
  const p = document.createElement('p');
  p.style.margin = '2px 0';
  p.innerText = msg;
  container.appendChild(p);
  container.scrollTop = container.scrollHeight;
}
