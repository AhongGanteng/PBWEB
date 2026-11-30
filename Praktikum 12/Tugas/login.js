if (sudahLogin())  {
    location.replace("ProfilGwAkuSayaMe.html");
}

const params = new URLSearchParams(location.search);
if (params.get("sesi") === "habis") {
    document.querySelector("#pesan").textContent = 
        "Sesi telah berakhir, silahkan masuk kembali";
}

document.querySelector("#form-login"). addEventListener("submit", async (e) => {
    e.preventDefault();
    const btnLogin = e.target.querySelector("#btn-login");
    const pesan = document.querySelector("#pesan");
    const ingatSaya = document.querySelector("#ingat-saya").checked;
    btnLogin.disabled = true 
    pesan.textContent = "Memproses..."
    try {
        await login (e.target.username.value.trim(), e.target.password.value, ingatSaya);
        location.href = "ProfilGwAkuSayaMe.html";
    } catch(err) {
        pesan.textContent = err.message;
        btnLogin.disabled = false;
    }
});

const btnTamu = document.querySelector("#btn-tamu");

if (btnTamu) {
    btnTamu.addEventListener("click", () => {
        hapusToken();
        sessionStorage.setItem("mode-tamu", true);
        location.href = "ProfilGwAkuSayaMe.html";
        
        const durasiTamu = 15 * 60 * 1000;

        sessionStorage.setItem("mode-tamu", "true");
        sessionStorage.setItem(
            "akhir-sesi-tamu",
            String(Date.now() + durasiTamu)
        );
        location.href = "ProfilGwAkuSayaMe.html";
    });
}

