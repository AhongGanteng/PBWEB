"use strict";

/* =============================================================
   MODUL 10 — COMPONENT-BASED UI (Custom Elements)
   Bagian B — Kegiatan Praktikum : script.js
   Mata Kuliah: Pemrograman Berbasis Web (PROG31W)

   Program KUMULATIF (melanjutkan Modul 3-8), DENGAN perubahan Modul 10:
     - Kartu artikel TIDAK lagi dibuat manual (createElement h3/p/button).
       Artikel dirender sebagai <kartu-artikel> dari data API (B.5).
     - Delegasi Like/Hapus artikel pada container (Modul 4/6) DINONAKTIFKAN;
       perilaku Like/Hapus kini berada DI DALAM komponen (komponen.js, B.6).
   Komponen didefinisikan di komponen.js (ditautkan sebelum file ini).
   ============================================================= */

const BASE = "https://jsonplaceholder.typicode.com";


/* ===================== Dark Mode (Modul 3 + 6) ===================== */
const tombolTema = document.querySelector("#btn-tema");
function toggleTema() {
  document.body.classList.toggle("dark-mode");
  localStorage.setItem("tema", document.body.classList.contains("dark-mode") ? "dark" : "light");
}
if (tombolTema) tombolTema.addEventListener("click", toggleTema);
if (localStorage.getItem("tema") === "dark") document.body.classList.add("dark-mode");

const tombolInfo = document.querySelector("#btn-info");
const kotakAside = document.querySelector("aside");
if (tombolInfo && kotakAside) {
  tombolInfo.addEventListener("click", () => kotakAside.classList.toggle("tersembunyi"));
}


/* ===================== B.5 — Render <kartu-artikel> dari API ===================== */
const wadah = document.querySelector(".daftar-artikel");

async function muatArtikel() {
  if (!wadah) return;
  wadah.textContent = "Memuat artikel...";
  try {
    const res = await fetch(BASE + "/posts?_limit=5");
    if (!res.ok) throw new Error("Status: " + res.status);
    const data = await res.json();

    wadah.replaceChildren(); // kosongkan teks "Memuat..."
    data.forEach((post) => {
      const kartu = document.createElement("kartu-artikel");
      kartu.setAttribute("judul", post.title);
      kartu.setAttribute("isi", post.body);
      wadah.appendChild(kartu); // -> connectedCallback -> render()
    });
  } catch (error) {
    wadah.textContent = "Gagal memuat artikel, silakan coba lagi.";
    console.error(error);
  }
}
muatArtikel();


/* ===================== Profil penulis dari API (Modul 7) ===================== */
async function muatProfilPenulis() {
  const namaEl = document.querySelector("#nama-penulis");
  const emailEl = document.querySelector("#email-penulis");
  if (!namaEl || !emailEl) return;
  try {
    const res = await fetch(BASE + "/users/1");
    if (!res.ok) throw new Error("Status: " + res.status);
    const user = await res.json();
    namaEl.textContent = user.name;
    emailEl.textContent = user.email;
  } catch (error) {
    console.error("Gagal memuat profil penulis:", error);
  }
}
muatProfilPenulis();


/* ===================== Komentar: POST + DELETE (Modul 8) ===================== */
const formKomentar = document.querySelector("#form-komentar");
const daftarKomentar = document.querySelector("#daftar-komentar");

function ambilKomentar() { return JSON.parse(localStorage.getItem("komentar")) || []; }
function simpanKomentarArr(arr) { localStorage.setItem("komentar", JSON.stringify(arr)); }

function pesanDariStatus(status) {
  if (status === 404) return "Data tidak ditemukan di server.";
  if (status === 400) return "Data yang dikirim tidak valid.";
  if (status >= 500) return "Server sedang bermasalah, coba lagi nanti.";
  return "Terjadi kesalahan tidak terduga.";
}

function renderKomentar(k) {
  const li = document.createElement("li");
  li.textContent = `${k.nama}: ${k.pesan} `; // data pengguna diisi via textContent (aman)
  li.dataset.id = k.id;
  const tombolHapus = document.createElement("button");
  tombolHapus.textContent = "Hapus";
  li.appendChild(tombolHapus);
  daftarKomentar.appendChild(li);
}

async function kirimKomentarKeServer(nama, pesan) {
  const res = await fetch(BASE + "/comments", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ name: nama, body: pesan, postId: 1 }),
  });
  if (!res.ok) throw new Error("Gagal mengirim komentar, status: " + res.status);
  return await res.json();
}

if (formKomentar && daftarKomentar) {
  ambilKomentar().forEach(renderKomentar);

  formKomentar.addEventListener("submit", async (e) => {
    e.preventDefault();
    const nama = document.querySelector("#input-nama").value.trim();
    const pesan = document.querySelector("#input-pesan").value.trim();
    if (nama === "" || pesan === "") {
      alert("Nama dan komentar wajib diisi!");
      return;
    }
    try {
      const hasil = await kirimKomentarKeServer(nama, pesan);
      const k = { id: hasil.id, nama, pesan };
      renderKomentar(k);
      const arr = ambilKomentar(); arr.push(k); simpanKomentarArr(arr);
      formKomentar.reset();
    } catch (error) {
      alert("Gagal mengirim komentar, silakan coba lagi.");
      console.error(error);
    }
  });

  daftarKomentar.addEventListener("click", async (e) => {
    if (e.target.tagName !== "BUTTON") return;
    const li = e.target.closest("li");
    const id = li.dataset.id;
    try {
      const res = await fetch(`${BASE}/comments/${id}`, { method: "DELETE" });
      if (!res.ok) { alert(pesanDariStatus(res.status)); return; }
      li.remove();
      simpanKomentarArr(ambilKomentar().filter((k) => String(k.id) !== String(id)));
    } catch (error) {
      alert("Terjadi kesalahan jaringan saat menghapus komentar.");
      console.error(error);
    }
  });
}

document.addEventListener("keydown", (e) => {
  const tag = e.target.tagName;
  if (tag === "INPUT" || tag === "TEXTAREA") return;
  if (e.key.toLowerCase() === "d") toggleTema();
});


/* ===================== Validasi Form (Modul 5) ===================== */
const inputNama = document.querySelector("#input-nama");
if (inputNama) {
  inputNama.addEventListener("input", () => {
    if (inputNama.validity.valueMissing) inputNama.setCustomValidity("Nama wajib diisi");
    else if (inputNama.validity.tooShort) inputNama.setCustomValidity("Nama minimal 3 karakter");
    else inputNama.setCustomValidity("");
  });
}
const inputPesan = document.querySelector("#input-pesan");
if (inputPesan) {
  inputPesan.addEventListener("input", () => {
    if (inputPesan.validity.valueMissing) inputPesan.setCustomValidity("Komentar wajib diisi");
    else if (inputPesan.validity.tooShort) inputPesan.setCustomValidity("Komentar minimal 5 karakter");
    else inputPesan.setCustomValidity("");
  });
}

const formDaftar = document.querySelector("#form-daftar");
const errorKonfirmasi = document.querySelector("#error-konfirmasi");
if (formDaftar && errorKonfirmasi) {
  formDaftar.addEventListener("submit", (e) => {
    e.preventDefault();
    const password = document.querySelector("#password").value;
    const konfirmasi = document.querySelector("#konfirmasi").value;
    if (password !== konfirmasi) {
      errorKonfirmasi.textContent = "Konfirmasi password tidak sama dengan password";
    } else {
      errorKonfirmasi.textContent = "";
      alert("Pendaftaran berhasil (simulasi)!");
      formDaftar.reset();
    }
  });
}
function validasiField(input, errorElement) {
  errorElement.textContent = input.checkValidity() ? "" : input.validationMessage;
}
[
  ["#username", "#error-username"],
  ["#email", "#error-email"],
  ["#password", "#error-password"],
].forEach(([f, er]) => {
  const field = document.querySelector(f);
  const errEl = document.querySelector(er);
  if (field && errEl) field.addEventListener("input", () => validasiField(field, errEl));
});


/* ===================== Reset data (Modul 6) ===================== */
const tombolReset = document.querySelector("#btn-reset");
if (tombolReset) {
  tombolReset.addEventListener("click", () => {
    if (confirm("Hapus semua data tersimpan (tema, komentar)?")) {
      localStorage.clear();
      location.reload();
    }
  });
}
