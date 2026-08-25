# ☁️ Cloud Security Architecture & Blockchain Layer for SMK Administration

[![Category: Cloud Security](https://img.shields.io/badge/Category-Cloud%20Security-blue.svg)]()
[![Framework: Zero Trust](https://img.shields.io/badge/Framework-Zero%20Trust%20Architecture-green.svg)]()
[![Blockchain: EVM / Solidity](https://img.shields.io/badge/Blockchain-Ethereum%20%2F%20Solidity-purple.svg)]()
[![Standard: OWASP WSTG](https://img.shields.io/badge/Standard-OWASP%20WSTG-red.svg)]()

Repositori ini berisi perancangan arsitektur keamanan awan (*Cloud Security Architecture*) bertingkat (*Multi-tier*) berbasis **Zero Trust Architecture (ZTA)** serta integrasi **Blockchain Layer** untuk penerbitan dan verifikasi keabsahan dokumen ijazah digital dan transkrip nilai SMK.

> **Mata Kuliah:** Cloud Security Architecture  
> **Disusun Oleh:** MUH. TAZKIYAH ISLAM KAMALUDDIN | **NIM:** 105841110823  
> **Program Studi:** Teknik Informatika, Universitas Muhammadiyah Makassar  
> **Tahun:** 2026  

---

## 📋 Fitur Utama System

1. **Multi-tier Cloud Isolation:** Pemisahan *Public Subnet*, *Private Subnet (App Container)*, dan *Isolated Data Subnet (Database & Cloud KMS)*.
2. **Zero Trust Architecture & IAM RBAC:** Kontrol akses berbasis peran (Siswa, Guru, Staf TU, Kepala Sekolah, DUDI) dengan penandatanganan transaksi berbasis Cloud KMS/HSM.
3. **Smart Contract Verifier (`IjazahVerificator.sol`):** Pencatatan *cryptographic hash* (SHA-256) ijazah digital secara permanen (*immutable*) di Blockchain.
4. **Public Verification Portal:** Layanan verifikasi independen untuk universitas/perusahaan dalam mengecek keaslian dokumen PDF tanpa perantara.
5. **Security Audit & Pentest:** Pengujian ketahanan aplikasi web (OWASP WSTG) dan audit smart contract (SCSVS).

---

## 📁 Struktur Repositori

```text
uas2/
├── index.html                                      # Interactive Web Portal UI
├── app.js                                          # Application Logic & Blockchain Web3 Simulator
├── styles.css                                      # Styling System
├── SmartContract_Ijazah.sol                        # Smart Contract Solidity v0.8.20
├── Laporan_Final_Cloud_Security_Architecture.md    # Dokumen Laporan Utama (Markdown)
├── Laporan_Final_Cloud_Security_Architecture.docx  # Formatted Word Document
├── Tugas_Final_Cloud_Security_Architecture_SMK_Blockchain.docx # Outlines & Spec
├── build_docx.py                                   # Python Script Generator for DOCX
└── README.md                                       # Repositori Overview
```

---

## 🛡️ Pengujian Keamanan & Penetration Testing

| Vektor Serangan | Metode Pengujian | Status Proteksi |
| :--- | :--- | :---: |
| **Broken Access Control (IDOR)** | HTTP POST Request Bypass Role Siswa ➡️ Guru API | 🟢 **403 Forbidden** |
| **SQL Injection & Stored XSS** | Parameterized Queries & HTML Sanitization | 🟢 **Mitigated** |
| **Unauthorized Minting** | Call `issueCertificate()` dari Non-Kepsek Address | 🟢 **Reverted** |
| **Document Hash Tampering** | Alter 1 character pada PDF Ijazah | 🟢 **INVALID Status** |

---

## 📜 Lisensi & Hak Cipta
© 2026 TAZKIYAH (NIM: 105841110823) — Universitas Muhammadiyah Makassar.
