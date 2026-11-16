"use strict";

/* =============================================================
   MODUL 10 — COMPONENT-BASED UI (Custom Elements)
   Bagian B — Kegiatan Praktikum : komponen.js
   Mata Kuliah: Pemrograman Berbasis Web (PROG31W)

   Berisi definisi custom element. Ditautkan SEBELUM script.js di
   index.html agar komponen sudah terdaftar saat script.js berjalan.

   Komponen:
     <salam-pengguna>  (B.2)
     <kartu-artikel>   (B.3 - B.6: atribut, observedAttributes,
                         attributeChangedCallback, lifecycle, Like/Hapus)
   Catatan: Modul 10 tanpa Shadow DOM (enkapsulasi dibahas Modul 12).
   ============================================================= */


/* ---------- B.2 — Komponen pertama: <salam-pengguna> ---------- */
class SalamPengguna extends HTMLElement {
  connectedCallback() {
    const nama = this.getAttribute("nama") || "Tamu";
    this.textContent = `Halo, ${nama}! Selamat datang di blog.`;
  }
}
customElements.define("salam-pengguna", SalamPengguna);


/* ---------- B.3 - B.6 — Komponen <kartu-artikel> (bentuk lengkap) ---------- */
class KartuArtikel extends HTMLElement {
  #like = 0; // state jumlah like milik tiap kartu (B.6)

  // B.4 — hanya atribut ini yang memicu attributeChangedCallback
  static get observedAttributes() {
    return ["judul", "isi"];
  }

  // Lifecycle: dipanggil saat elemen masuk ke dokumen (B.5)
  connectedCallback() {
    this.render();
  }

  // Lifecycle: dipanggil saat elemen dilepas dari dokumen (B.6)
  disconnectedCallback() {
    console.log("kartu-artikel dilepas dari halaman");
  }

  // B.4 — render ulang saat atribut yang diamati berubah.
  // Guard isConnected: callback bisa terpanggil sebelum elemen masuk dokumen.
  attributeChangedCallback() {
    if (this.isConnected) this.render();
  }

  render() {
    // Kerangka HTML ditulis TETAP (aman dari XSS); data diisi via textContent.
    this.innerHTML = `
      <article class="kartu">
        <h3></h3>
        <p></p>
        <button type="button" class="btn-like"></button>
        <button type="button" class="btn-hapus">Hapus</button>
      </article>`;

    // Pengisian data yang AMAN: textContent, bukan innerHTML (A.5)
    this.querySelector("h3").textContent = this.getAttribute("judul") ?? "";
    this.querySelector("p").textContent = this.getAttribute("isi") ?? "";

    // Tombol Like: state di field #like, tetap bertahan antar render()
    const tombolLike = this.querySelector(".btn-like");
    tombolLike.textContent = `Like (${this.#like})`;
    tombolLike.addEventListener("click", () => {
      this.#like++;
      tombolLike.textContent = `Like (${this.#like})`;
    });

    // Tombol Hapus: kartu melepas dirinya sendiri dari dokumen
    this.querySelector(".btn-hapus").addEventListener("click", () => this.remove());
  }
}
customElements.define("kartu-artikel", KartuArtikel);
