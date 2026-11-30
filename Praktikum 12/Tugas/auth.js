const API = "https://dummyjson.com";
const kunci = "token-blog";

function simpanToken(token, ingatSaya = false) {
    hapusToken();
    const penyimpanan = ingatSaya ? localStorage: sessionStorage;
    penyimpanan.setItem(kunci, token);
}
function ambilToken() {
    return sessionStorage.getItem(kunci) ?? localStorage.getItem(kunci);
}
function hapusToken() {
    sessionStorage.removeItem(kunci);
    localStorage.removeItem(kunci);
}
function sudahLogin() {
    return ambilToken() !== null;
}

function waktuKedaluarsaToken() {
    const token = ambilToken();
    if (!token) {
        return null;
    }

    try {
        const bagianPayload = token.split(".")[1];
        if (!bagianPayload) {
            return null;
        }
        
        const base64 = bagianPayload.replace(/-/g, "+").replace(/_/g, "/");
        const base64Padded = base64.padEnd(Math.ceil(base64.length/4) * 4, "=");
        const bytePayload = Uint8Array.from(atob(base64Padded), karakter => karakter.charCodeAt(0));
        const payload = JSON.parse(
            new TextDecoder().decode(bytePayload)
        );
        return Number.isFinite(payload.exp) ? payload.exp * 1000 : null
    } catch {
        return null;
    }
}

function hitungMundurSesi(jenisSesi = "login") {
    const sesiTamu = jenisSesi === "tamu";
    const tampilan = document.querySelector("#sisa-sesi");

    let waktuHabis;

    if (sesiTamu) {
        const dataSesi = sessionStorage.getItem('akhir-sesi-tamu');
        waktuHabis = Number(dataSesi);
    } else {
        waktuHabis = waktuKedaluarsaToken();
    }

    let timer = null;

    function akhirSesi() {
        if (timer !== null) {
            clearInterval(timer);
        }

        if (sesiTamu) {
            sessionStorage.removeItem("mode-tamu");
            sessionStorage.removeItem("akhir-sesi-tamu");
            location.replace("LoginFormulir.html?sesi=habis");
        } else {
            hapusToken(); 
            location.replace("LoginFormulir.html?sesi=habis")
        }
    }

    if (!Number.isFinite(waktuHabis)) {
        if (sesiTamu) {
            akhirSesi(); 
        } else if (tampilan) {
            tampilan.textContent = "Klaim exp token tidak temukan";
        }
        return;
    }

    function perbarui() {
        const sisaDetik = Math.ceil((waktuHabis - Date.now()) / 1000);
        if (sisaDetik <= 0 ) {
            akhirSesi();
            return;
        }

        const menit = Math.floor(sisaDetik / 60);
        const detik = sisaDetik % 60;
        let label
        if (sesiTamu) {
            label = "Sesi tamu berakhir dalam";
        } else {
            label = "Sesi login berakhir dalam";
        }

        if (tampilan) {
            tampilan.textContent = `${label} ${menit} menit ${detik} detik`;
        }
    }

    timer = setInterval(perbarui, 1000);
    perbarui();
}

async function login(username, password, ingatSaya = false) {
    const response = await fetch(`${API}/auth/login`, {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify({
            username, password
        }),
    });
    const data = await response.json();
    if (!response.ok) {
        throw new Error(data.message || "Login gagal");
    }        
    simpanToken(data.accessToken, ingatSaya);
    return data;
}

async function fetchAman(url, opsi = {}) {
    const res = await fetch(url, {
        ...opsi,
        headers: { ...opsi.headers, Authorization: `Bearer ${ambilToken()}` },
    });
    if (res.status === 401) {
        hapusToken();
        location.replace("LoginFormulir.html?sesi=habis");
        throw new Error("Sesi berakhir");
    } else if (res.status === 403) {
        hapusToken();
        location.replace("LoginFormulir.html?sesi=habis");
        throw new Error("Sesi berakhir atau token tidak valid. Silakan login kembali.");
    }
    return res;
}

const lihat = document.querySelector("#lihat");
if (lihat) {
    lihat.addEventListener("click", () => {
        const kolom = document.querySelector("#password");
        if (kolom) {
            if (kolom.type === "password") {
                kolom.type = "text";
            } else {
                kolom.type = "password";
            }
        }
    });
}

function modeTamu() {
    const akhir = Number(sessionStorage.getItem("akhir-sesi-tamu"));
    return sessionStorage.getItem("mode-tamu") === "true"
        && Number.isFinite(akhir)
        && akhir > Date.now();
}

function wajibAksesProfil() {
    if (!sudahLogin() && !modeTamu) {
        sessionStorage.removeItem("mode-tamu");
        sessionStorage.removeItem("akhir-sesi-tamu");
        location.replace("LoginFormulir.html");
    }
}

