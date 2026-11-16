class kartuKomentar extends HTMLElement {
    #like = 0;

    static get observedAttributes() {
        return ["nama", "pesan", "id"];
    }

    connectedCallback() {
        this.render();
    }

    disconnectedCallback() {
        console.log("Kartu-komentar dilepas dari halaman");
    }

    attributeChangedCallback() {
        if (this.isConnected) 
            this.render()
    }
    
    render() {
        this.innerHTML = `
            <div class="kartu">
                <p class="pesan"></p>

                <div class="daftar-komentar-API">
                    <button type="button" class="btn-like"></button>
                    <button type="button" class="btn-hapus">Hapus</button>
                </div>
            </div>
        `;

        const nama = this.getAttribute("nama") ?? "";
        const pesan = this.getAttribute("pesan") ?? "";

        this.querySelector(".pesan").textContent =
            nama + ": " + pesan;

        const tombolLike = this.querySelector(".btn-like");

        tombolLike.textContent = `Like (${this.#like})`;

        tombolLike.addEventListener("click", () => {
            this.#like++;
            tombolLike.textContent = `Like (${this.#like})`;
        });

        this.querySelector(".btn-hapus").addEventListener("click", () => {
            const wadah = this.parentElement;
            const id = this.getAttribute("id");
            this.remove();

            setTimeout(async () => {
                try {
                    const response = await fetch(BASE + "/" + id);

                    if (!response.ok) {
                        throw new Error("Gagal mengambil komentar API");
                    }

                    const post = await response.json();
                    const kartu = document.createElement("kartu-komentar");

                    kartu.setAttribute("nama", post.name);
                    kartu.setAttribute("pesan", post.body);
                    kartu.setAttribute("id", post.id);

                    wadah.appendChild(kartu);

                } catch (error) {
                    console.error(error);
                }
            }, 3000);
        });
    }
}

customElements.define("kartu-komentar", kartuKomentar); 