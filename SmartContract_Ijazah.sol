// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

/**
 * @title IjazahVerificator
 * @author Tazkiyah (105841114223)
 * @dev Smart Contract untuk Penerbitan dan Verifikasi Ijazah Digital SMK berbasis Cryptographic Hash (SHA-256)
 */
contract IjazahVerificator {
    address public owner;
    address public kepalaSekolah;

    struct Certificate {
        string studentNim;
        string studentName;
        bytes32 pdfHash;
        uint256 issueTimestamp;
        bool isValid;
    }

    // Mapping dari PDF SHA-256 Hash ke Struct Certificate
    mapping(bytes32 => Certificate) private certificates;
    mapping(string => bytes32) private nimToHash;

    // Events
    event CertificateIssued(string indexed studentNim, string studentName, bytes32 indexed pdfHash, uint256 timestamp);
    event CertificateRevoked(bytes32 indexed pdfHash, string reason);
    event KepalaSekolahUpdated(address indexed oldKepalaSekolah, address indexed newKepalaSekolah);

    // Modifiers
    modifier onlyKepalaSekolah() {
        require(msg.sender == kepalaSekolah, "Error: Unauthorized! Only Kepala Sekolah can execute.");
        _;
    }

    modifier onlyOwner() {
        require(msg.sender == owner, "Error: Only Owner can execute.");
        _;
    }

    constructor(address _kepalaSekolah) {
        require(_kepalaSekolah != address(0), "Error: Invalid address for Kepala Sekolah");
        owner = msg.sender;
        kepalaSekolah = _kepalaSekolah;
    }

    function setKepalaSekolah(address _newKepalaSekolah) external onlyOwner {
        require(_newKepalaSekolah != address(0), "Error: Invalid new address");
        emit KepalaSekolahUpdated(kepalaSekolah, _newKepalaSekolah);
        kepalaSekolah = _newKepalaSekolah;
    }

    /**
     * @dev Menerbitkan Ijazah Baru ke Blockchain
     */
    function issueCertificate(
        string calldata _studentNim,
        string calldata _studentName,
        bytes32 _pdfHash
    ) external onlyKepalaSekolah {
        require(_pdfHash != bytes32(0), "Error: Invalid PDF Hash!");
        require(!certificates[_pdfHash].isValid, "Error: Certificate Hash already exists!");

        certificates[_pdfHash] = Certificate({
            studentNim: _studentNim,
            studentName: _studentName,
            pdfHash: _pdfHash,
            issueTimestamp: block.timestamp,
            isValid: true
        });

        nimToHash[_studentNim] = _pdfHash;

        emit CertificateIssued(_studentNim, _studentName, _pdfHash, block.timestamp);
    }

    /**
     * @dev Revoke/Pembatalan Ijazah (Jika ada pelanggaran berat)
     */
    function revokeCertificate(bytes32 _pdfHash, string calldata _reason) external onlyKepalaSekolah {
        require(certificates[_pdfHash].isValid, "Error: Certificate does not exist or already revoked");
        certificates[_pdfHash].isValid = false;
        emit CertificateRevoked(_pdfHash, _reason);
    }

    /**
     * @dev Verifikasi Keaslian Dokumen PDF berdasarkan Hash SHA-256
     */
    function verifyCertificate(bytes32 _pdfHash) external view returns (
        bool isValid,
        string memory studentNim,
        string memory studentName,
        uint256 issueTimestamp
    ) {
        Certificate memory cert = certificates[_pdfHash];
        require(cert.isValid, "Status: INVALID / FALSIFIED DOCUMENT");
        return (cert.isValid, cert.studentNim, cert.studentName, cert.issueTimestamp);
    }

    /**
     * @dev Mendapatkan Hash PDF berdasarkan NIM Siswa
     */
    function getHashByNim(string calldata _studentNim) external view returns (bytes32) {
        bytes32 pdfHash = nimToHash[_studentNim];
        require(pdfHash != bytes32(0), "Error: Student NIM not found");
        return pdfHash;
    }
}
