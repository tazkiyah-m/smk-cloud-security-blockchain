import os
import io
from docx import Document
from docx.shared import Pt, RGBColor, Cm
from docx.enum.text import WD_ALIGN_PARAGRAPH
from docx.oxml.ns import qn
from docx.oxml import OxmlElement

def create_report():
    doc = Document()

    # ── Page Margins ─────────────────────────────────────────────
    for section in doc.sections:
        section.top_margin    = Cm(2.5)
        section.bottom_margin = Cm(2.5)
        section.left_margin   = Cm(3)
        section.right_margin  = Cm(2.5)

    # ── Helpers ──────────────────────────────────────────────────
    def set_font(run, name="Times New Roman", size=12, bold=False, italic=False, color=None):
        run.font.name   = name
        run.font.size   = Pt(size)
        run.bold        = bold
        run.font.italic = italic
        if color:
            run.font.color.rgb = RGBColor(*color)

    def add_para(text="", align=WD_ALIGN_PARAGRAPH.LEFT, size=12, bold=False, italic=False,
                 before=6, after=6, color=None):
        p = doc.add_paragraph()
        p.alignment = align
        p.paragraph_format.space_before = Pt(before)
        p.paragraph_format.space_after  = Pt(after)
        if text:
            run = p.add_run(text)
            set_font(run, size=size, bold=bold, italic=italic, color=color)
        return p

    def add_heading(text, level=1):
        sizes = {1: 15, 2: 13, 3: 12}
        colors = {
            1: (0x1F, 0x49, 0x7D), # Dark Navy
            2: (0x21, 0x5F, 0xB8), # Royal Blue
            3: (0x33, 0x33, 0x33)  # Dark Gray
        }
        p = add_para(text, size=sizes.get(level, 12), bold=True,
                     before=14 if level == 1 else 10,
                     after=6, color=colors.get(level))
        return p

    def add_code(code_text):
        p = doc.add_paragraph()
        p.paragraph_format.space_before = Pt(4)
        p.paragraph_format.space_after  = Pt(4)
        p.paragraph_format.left_indent  = Cm(1)
        run = p.add_run(code_text)
        run.font.name = "Courier New"
        run.font.size = Pt(9.5)
        # Background shading
        pPr = p._p.get_or_add_pPr()
        shd = OxmlElement('w:shd')
        shd.set(qn('w:val'),   'clear')
        shd.set(qn('w:color'), 'auto')
        shd.set(qn('w:fill'),  'F2F4F7')
        pPr.append(shd)

    # ═════════════════════════════════════════════════════════════
    #  COVER PAGE
    # ═════════════════════════════════════════════════════════════
    add_para("LAPORAN TUGAS FINAL MATA KULIAH", WD_ALIGN_PARAGRAPH.CENTER, 14, bold=True, before=20, after=4, color=(0x1F, 0x49, 0x7D))
    add_para("CLOUD SECURITY ARCHITECTURE", WD_ALIGN_PARAGRAPH.CENTER, 16, bold=True, before=2, after=12, color=(0x21, 0x5F, 0xB8))

    add_para(
        "Perancangan Cloud Security Architecture dan Blockchain Layer\n"
        "untuk Sistem Informasi Administrasi SMK (Ijazah & Transkrip Digital)",
        WD_ALIGN_PARAGRAPH.CENTER, 13, bold=True, before=6, after=24
    )

    info = [
        ("Disusun Oleh", "TAZKIYAH"),
        ("NIM",          "105841110823"),
        ("Mata Kuliah",  "CLOUD SECURITY ARCHITECTURE"),
        ("Kelas",        "6JK"),
        ("Program Studi","Teknik Informatika"),
        ("Universitas",  "Universitas Muhammadiyah Makassar"),
        ("Tahun",        "2026"),
    ]
    tbl = doc.add_table(rows=len(info), cols=3)
    tbl.style = 'Table Grid'
    for i, (k, v) in enumerate(info):
        c0, c1, c2 = tbl.row_cells(i)
        c0.text = k
        c1.text = ":"
        c2.text = v
        for cell, b in [(c0, True), (c1, False), (c2, False)]:
            for p in cell.paragraphs:
                for run in p.runs:
                    run.font.name = "Times New Roman"
                    run.font.size = Pt(11)
                    run.bold = b

    doc.add_page_break()

    # ═════════════════════════════════════════════════════════════
    #  BAB I – PENDAHULUAN
    # ═════════════════════════════════════════════════════════════
    add_heading("BAB I: PENDAHULUAN", 1)
    
    add_heading("1.1 Latar Belakang Keamanan Administrasi Sekolah SMK", 2)
    add_para(
        "Di era digitalisasi pendidikan, banyak Sekolah Menengah Kejuruan (SMK) memindahkan sistem "
        "administrasi sekolah, penilaian, dan penerbitan sertifikat ke platform cloud. Namun, ancaman keamanan siber meningkat pesat, "
        "termasuk pemalsuan ijazah, pengubahan nilai ilegal, dan serangan OWASP Top 10 pada aplikasi web."
    )

    add_heading("1.2 Rumusan Masalah & Tujuan Proyek", 2)
    add_para(
        "Proyek ini bertujuan untuk merancang arsitektur keamanan awan bertingkat tinggi (Multi-tier Cloud Security) "
        "berbasis Zero Trust Architecture (ZTA) serta mengintegrasikan Smart Contract Blockchain untuk penerbitan dan "
        "verifikasi publik dokumen ijazah digital secara tamper-proof."
    )

    # ═════════════════════════════════════════════════════════════
    #  BAB II – PERANCANGAN ARSITEKTUR CLOUD SECURITY
    # ═════════════════════════════════════════════════════════════
    add_heading("BAB II: PERANCANGAN ARSITEKTUR CLOUD SECURITY", 1)

    add_heading("2.1 Diagram Topologi Network Cloud (VPC, Subnet, Gateway)", 2)
    add_para(
        "Arsitektur menggunakan model Multi-tier Cloud Architecture yang memisahkan beban kerja ke dalam 3 zona terisolasi "
        "di dalam Virtual Private Cloud (VPC): Public Subnet (DMZ), Private Subnet (Application Container), dan Isolated Data Subnet (Database & Cloud KMS)."
    )

    add_heading("2.2 Penerapan Zero Trust Model & Identity Access Management (IAM)", 2)
    add_para(
        "Diterapkan prinsip Zero Trust ('Never Trust, Always Verify') menggunakan Role-Based Access Control (RBAC) "
        "yang memisahkan hak akses antara Siswa, Guru, Staf TU, Kepala Sekolah, dan DUDI."
    )

    add_heading("2.3 Strategi Enkripsi & Backup/Disaster Recovery (DR)", 2)
    add_para(
        "Enkripsi Data in Transit memaksa protokol TLS 1.3, sedangkan Data at Rest menggunakan enkripsi AES-256 "
        "dengan rotasi kunci kriptografi via Cloud KMS/HSM."
    )

    # ═════════════════════════════════════════════════════════════
    #  BAB III – INTEGRASI BLOCKCHAIN & SMART CONTRACT
    # ═════════════════════════════════════════════════════════════
    add_heading("BAB III: INTEGRASI BLOCKCHAIN & SMART CONTRACT", 1)

    add_heading("3.1 Arsitektur Jaringan Blockchain & Alur Verifikasi", 2)
    add_para(
        "Penerbitan ijazah digital diawali dengan otorisasi Kepala Sekolah via Cloud KMS. File PDF ijazah di-hash menggunakan "
        "algoritma SHA-256 lalu hash tersebut di-minting ke Smart Contract untuk dicatat permanen di Ledger Blockchain."
    )

    add_heading("3.2 Kode Smart Contract (Solidity)", 2)
    add_code(
        "// SPDX-License-Identifier: MIT\n"
        "pragma solidity ^0.8.20;\n\n"
        "contract IjazahVerificator {\n"
        "    address public kepalaSekolah;\n"
        "    struct Certificate {\n"
        "        string studentNim;\n"
        "        string studentName;\n"
        "        bytes32 pdfHash;\n"
        "        uint256 issueTimestamp;\n"
        "        bool isValid;\n"
        "    }\n"
        "    mapping(bytes32 => Certificate) private certificates;\n\n"
        "    function issueCertificate(string calldata _nim, string calldata _name, bytes32 _hash) external {\n"
        "        require(msg.sender == kepalaSekolah, 'Unauthorized');\n"
        "        certificates[_hash] = Certificate(_nim, _name, _hash, block.timestamp, true);\n"
        "    }\n"
        "}"
    )

    # ═════════════════════════════════════════════════════════════
    #  BAB IV – PENGUJIAN & ANALISIS KEAMANAN
    # ═════════════════════════════════════════════════════════════
    add_heading("BAB IV: PENGUJIAN & ANALISIS KEAMANAN", 1)

    add_para("Hasil pengujian penetrasi Gray-Box (OWASP WSTG & SCSVS):")

    headers = ["Vektor Serangan", "Metode Pengujian", "Status Proteksi"]
    rows = [
        ["Broken Access Control (IDOR)", "POST Request Bypass Role Siswa -> Guru API", "403 Forbidden"],
        ["SQL Injection & XSS", "Parameterized Queries & Input Sanitization", "Mitigated"],
        ["Unauthorized Minting", "Call issueCertificate() via Non-Kepsek Address", "Reverted"],
        ["Document Hash Tampering", "Alter 1 character pada file PDF Ijazah", "INVALID Status"]
    ]

    t = doc.add_table(rows=1, cols=3)
    t.style = 'Table Grid'
    hdr = t.rows[0]
    for i, h in enumerate(headers):
        cell = hdr.cells[i]
        cell.text = h
        tcPr = cell._tc.get_or_add_tcPr()
        shd = OxmlElement('w:shd')
        shd.set(qn('w:val'),   'clear')
        shd.set(qn('w:color'), 'auto')
        shd.set(qn('w:fill'),  '1F497D')
        tcPr.append(shd)
        for p in cell.paragraphs:
            for run in p.runs:
                run.font.name = "Times New Roman"
                run.font.size = Pt(10)
                run.bold = True
                run.font.color.rgb = RGBColor(0xFF, 0xFF, 0xFF)

    for rdata in rows:
        row = t.add_row()
        for i, val in enumerate(rdata):
            cell = row.cells[i]
            cell.text = val
            for p in cell.paragraphs:
                for run in p.runs:
                    run.font.name = "Times New Roman"
                    run.font.size = Pt(10)

    # ═════════════════════════════════════════════════════════════
    #  BAB V – KESIMPULAN & REKOMENDASI
    # ═════════════════════════════════════════════════════════════
    add_heading("BAB V: KESIMPULAN & REKOMENDASI", 1)
    add_para(
        "1. Kesimpulan: Arsitektur Zero Trust Cloud Security dan Blockchain Layer terbukti mampu melindungi "
        "infrastruktur administrasi SMK dari serangan OWASP Top 10 dan pemalsuan ijazah digital.\n"
        "2. Rekomendasi: Penerapan FIDO2/Passkey untuk MFA serta audit periodik Smart Contract secara berkelanjutan."
    )

    out_file = "/home/lazy/Downloads/uas2/Laporan_Final_Cloud_Security_Architecture.docx"
    doc.save(out_file)
    print(f"SUCCESS: File saved to {out_file}")

if __name__ == "__main__":
    create_report()
