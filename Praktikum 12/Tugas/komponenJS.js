const BASE_KOMPONEN_KOMENTAR = "https://jsonplaceholder.typicode.com/comments";

const templateKartu = document.createElement("template");
templateKartu.innerHTML = `
    <style>
        :host { 
            display: block; 
        }
        .kartu {
            border: 1px solid var(--kartu-garis, #ddd);
            border-radius: var(--kartu-radius, 8px);
            color: var(--kartu-teks, #292C27);
            padding: 16px;
            background: var(--kartu-latar, transparent);
        }
        ::slotted(h3) {
            margin: 0 0 8px;
        }
        .btn-like { 
            cursor: pointer; 
        }
    </style>

    <article class="kartu">
        <slot name="nama">Tanpa nama</slot>
        <slot name="pesan">Tanpa komentar</slot>
        <button type="button" class="btn-like" part="like">Like (0)</button>
        <button type="button" class="btn-hapus">Hapus</button> 
    </article>       `;

class kartuKomentar extends HTMLElement {
    #like = 0;
    static get observedAttributes() {
        return ["jumlah-like"];
    }

    constructor() {
        super();
        this.attachShadow({
            mode: "open"
        });
        this.shadowRoot.appendChild(templateKartu.content.cloneNode(true));
        const tombol = this.shadowRoot.querySelector(".btn-like");
        tombol.addEventListener("click", () => {
            this.#like++;
            tombol.textContent = `Like (${this.#like})`;
            this.dispatchEvent(new CustomEvent("suka", {
                detail: {
                    id: this.dataset.id,
                    nama: this.querySelector('[slot="nama"]')?.textContent ?? "",
                    jumlah: this.#like
                },
                bubbles: true,
                composed: true,
            }));
        });

        const tombolHapus = this.shadowRoot.querySelector(".btn-hapus");

        tombolHapus.addEventListener("click", (e) => {
            this.dispatchEvent(new CustomEvent("hapus-komentar", {
                detail: {id: this.dataset.id},
                bubbles: true,
                composed: true,
            }));
        });
    }
    attributeChangedCallback(nama, lama, baru) {
        if (nama !== "jumlah-like") return;

        this.#like = Number(baru) || 0;
        const tombol = this.shadowRoot?.querySelector(".btn-like");
        if (tombol) {
            tombol.textContent = `Like (${this.#like})`;
        }
    }
}

customElements.define("kartu-komentar", kartuKomentar);

function buatKartuKomentar(post) {
    const semuaLike = JSON.parse(localStorage.getItem("like-komentar-komponen")) || {};
    const kartu = document.createElement("kartu-komentar");
    const nama = document.createElement("h3");
    nama.slot = "nama";
    nama.textContent = post.name;
    const pesan = document.createElement("p");
    pesan.slot = "pesan";
    pesan.textContent = post.body;
    kartu.dataset.id = post.id;
    kartu.append(nama, pesan);
    kartu.setAttribute("jumlah-like", semuaLike[String(post.id)] || 0);

    return kartu;
}

class daftarKomentarAPI extends HTMLElement {
    async connectedCallback() {
        this.textContent = "Memuat komentar...";
        const batas = Number(this.getAttribute("batas")) || 5;
        try {
            const response = await fetch(BASE_KOMPONEN_KOMENTAR + `?_limit=${batas}`);
            if (!response.ok) {
                throw new Error("Status " + response.status);
            }
            const data = await response.json();
            this.replaceChildren(...data.map(buatKartuKomentar));
        } catch (error) {
            this.textContent = "Gagal memuat artikel, silahkan coba lagi";
            console.error(error);
        }
    }
}

customElements.define("daftar-komentar", daftarKomentarAPI);
