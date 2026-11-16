from fastapi import FastAPI

app = FastAPI()

daftar_kata  = [
    {"kata": "Nama"},
    {"kata": "Aku"},
    {"kata": "makan"}
]

@app.get("/")
def main():
    return "API berjalan"

@app.get("/kata")
def ambilKata():
    return daftar_kata