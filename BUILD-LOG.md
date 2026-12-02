# BUILD-LOG — KEBUN BLOOM: Gardening Game

Bounty: **Make the best gardening game** — slug `best-gardening-game-20261201-2200`,
hadiah $100 USDC, entries close 2026-12-02T22:00:00Z (= 3 Des 2026 05:00 WIB).
Harness: program/v1. Tanpa entry fee.

Dibangun: 2 Des 2026, selesai ~09:45 WIB (sebelum cutoff blind ronde 1,
11:00 WIB).

## Folder

`~/workspace/makefun-gardening-game-20261201/`

```
LICENSE  README.md  SHOTS.md  BUILD-LOG.md
main.ts  serve.ts
.makefun/owner.json        (wallet publik Harun)
vendor/makefun-game.ts     (harness resmi make.fun — lihat catatan di bawah)
game/index.html  game/style.css
game/src/config.js  game/src/rng.js  game/src/game.js
game/src/render.js  game/src/audio.js  game/src/hud.js  game/src/main.js
screenshots/1-menu.jpg  2-action.jpg  3-pest.jpg  4-over.jpg
```

## Game — KEBUN BLOOM: Gardening Game

Gardening game 1280×720, keyboard + mouse, offline, deterministik
(seeded RNG, seed 7 untuk mode demo/screenshot). Kebun 6×4 petak.
Klik petak kosong untuk menanam, klik tanaman untuk menyiram, klik
tanaman berkilau untuk memanen dan menjual, klik hama untuk membasmi,
klik tanaman layu untuk membersihkan. Tombol 1-4 pilih benih, Spasi
siram semua, P jeda, R restart, M suara.

- **Tanaman**: Wortel (benih 5, tumbuh 6 dtk, jual 12), Tomat
  (10, 10 dtk, 26), Labu (18, 16 dtk, 48), Stroberi (30, 22 dtk, 85).
  Tanaman hanya tumbuh kalau bar airnya di atas nol; 4 tahap tumbuh
  (benih → kecambah → tumbuh → siap panen).
- **Hama**: ulat (1 klik) dan kutu (2 klik, mulai hari 3) muncul di
  petak berisi tanaman, makin sering tiap hari; hama menghentikan
  tumbuh tanaman sampai dibasmi (tanaman tetap haus dan bisa layu).
- **Hari & cuaca**: 1 hari = 40 detik. Tiap hari baru cuaca digulir —
  hujan menyiram semua tanaman gratis. Musim berganti tiap 3 hari
  (Semi → Panas → Hujan); musim Hujan lebih sering hujan.
- **Layu**: tanaman yang kering (air 0) selama 8 detik menjadi layu;
  klik untuk membersihkan petak dan menanam lagi.
- **Skor** = uang di tangan + total hasil panen yang pernah dijual.
- **Game over (pasti)**: uang < harga benih termurah (5 koin) DAN
  tidak ada lagi tanaman hidup di kebun. Tanaman layu dihitung mati;
  selama satu tanaman hidup berdiri — apalagi yang siap panen —
  permainan terus berjalan.

## Cara menjalankan

```sh
cd ~/workspace/makefun-gardening-game-20261201
node serve.ts   # lalu buka http://localhost:8080
```

Mode demo untuk screenshot: `?shot=menu|action|pest|over&seed=7`
(1 frame beku, reproduktif). Bench: `?bench=1`.

## Uji

**Simulasi Node** (`/tmp/test-gardening.mjs`, 49 checks): lolos semua —
determinisme per seed (snapshot identik; seed beda → snapshot beda),
tanam (termasuk uang kurang → 'poor'), tumbuh hanya dengan air,
siram klik + siram semua, panen + skor = uang + earned, hama muncul
dan menghentikan tumbuh, ulat mati 1 klik, kutu 2 klik, layu setelah
9 detik kering + bersihkan, game over tepat pada 4 kondisi (uang 2
tanpa tanaman → over; uang 2 + tanaman hidup → belum; uang 2 + hanya
layu → over), pergantian hari/musim/cuaca, hujan menyiram ke 100,
keempat mode `?shot=` sesuai config, klik terpadu + hit-testing
petak, replay deterministik, restart mereset uang 40. Dua bug ketemu
saat uji dan diperbaiki sebelum lapor: (1) hama ikut memblokir logika
layu — sekarang hama hanya memblokir tumbuh; (2) hitungan siap-panen
shot action dikoreksi 3 → 4.

**Browser headless** (Chromium Playwright, 1280×720): 4 screenshot
diperiksa visual — menu (judul + cara main + 24 petak kosong), aksi
hari 2 (uang 86, skor 142, 4 tanaman PANEN!, bar air + tumbuh, panel
benih), hama hari 3 (uang 64, skor 162, ULAT ×2 + KUTU x2, mendung),
game over (skor akhir 218, uang 2, hari 4, 14 panen, 18 benih, 9 hama
dibasmi, semua tanaman layu). Tidak ada error JS di console.
Live play terverifikasi: Enter mulai, 2 wortel tertanam (uang 40→30),
kecambah tumbuh dengan bar air/tumbuh. Bench: 600 langkah sim+render
dalam 238 ms = **2524 fps**. Tiga cacat visual ketemu dan diperbaiki
lalu screenshot diulang: baris terakhir menu terpotong tepi kartu,
teks petunjuk bawah tertutup bunga dekorasi, teks "petak kosong" dan
"LAYU" meluber keluar petak.

**Determinisme main.ts** — 2 run (`MAKEFUN_OUTPUT_DIR=/tmp/out-g1|/tmp/out-g2`),
`diff -r` IDENTICAL, semua sha256 sama:

| File | sha256 |
| --- | --- |
| dossier.json | c69415161c028895790bbde602a63ea1932e0c34ecbc5a06a949db49f4c7a52a |
| game/index.html | a91d3efe7813c69f1491caaed5eaaefe9afef497e7c97c1e81b2a3ac38e3e801 |
| game/src/audio.js | 84560398ef74f1bfb4dfa863a7a6bc0b3e888abe68097c0afc03822493441d1f |
| game/src/config.js | 6647727037b3e35227f6c6695cefbc759f0cfc1a4e742930a4698980de606ff1 |
| game/src/game.js | f229762ad34c0081eb8a26672dd5e5fe553eba08a97ce2af4e50d7af0f273a68 |
| game/src/hud.js | 6cf23db13745b02e64dcd50296acb4c213963feb22fc474f407aebb25902a3a2 |
| game/src/main.js | 281e47ee49b32474891148e630b10ae25c5919f034bdd16601ff1b3d1552ee44 |
| game/src/render.js | e16b690321349c84c22717ddb931ce1703d716db51a827ea5f59ffb4e84b936c |
| game/src/rng.js | c1a45a8bae8d0b61336d39dc35bb47f98b6ecfb914352cc57c07ace1a6f73197 |
| game/style.css | 1edff955393919b8f2265a1b5a5a2132b5b78c6bb40c30e4c7f1bdc49d0845ef |
| screenshots/1-menu.jpg | 4493cff34184df94b9568fb6089e7849f5757364e8f12e81eae90d319eb71c0c |
| screenshots/2-action.jpg | f8d62731c62701f7541a5f9d37992937c5db652e0073cd14057d3108e5493189 |
| screenshots/3-pest.jpg | cf782faa246c5c9fbc1fb32992df9e6777c5ec15a1889cbf3986e36b5b1e8c9f |
| screenshots/4-over.jpg | 5db4c03f5da178a98c55275fe6c20df0fff299fccfbe89a4aae642fc5ae7d0b5 |

Dossier: schema `makefun/dossier/v1`, 631.319 byte, teks 35.671 byte
(dalam cap 163.840), 4 gambar. Semua screenshot 1280×720, ≤ 256 KiB
(90 / 134 / 129 / 81 KiB).

## Screenshot

| File | URL | Isi |
| --- | --- | --- |
| 1-menu.jpg | `?shot=menu&seed=7` | Menu + cara main + 24 petak kosong |
| 2-action.jpg | `?shot=action&seed=7` | Hari 2, uang 86, skor 142, 4 siap panen, panel benih |
| 3-pest.jpg | `?shot=pest&seed=7` | Hari 3, uang 64, skor 162, ULAT ×2 + KUTU x2 |
| 4-over.jpg | `?shot=over&seed=7` | Game over, skor 218, uang 2, hari 4, 14 panen |

## Catatan kepatuhan

- **Semua kode game + main.ts + serve.ts + README ditulis tangan** di sesi
  ini dengan tool write (tidak ada cp/salin dari entri lama).
- `vendor/makefun-game.ts` adalah **kode harness resmi make.fun** (bukan
  kode game): disalin dari entri arcade, sha256
  `dc67187521b24025ff952f8c231485a6eb92d6d71d29edd2a08154ffb4376129`
  — identik dengan starter kit asli, sesuai instruksi header file itu
  sendiri ("Copy it to vendor/makefun-game.ts"). Scorer menjalankan
  file ini byte-for-byte untuk memverifikasi dossier.json.
- Wallet di `.makefun/owner.json` hanya alamat publik Harun
  (`cFx7emsHcz14j9Rt5STNwCwffgKoCWELJZWziUTpoL6`); tidak ada seed/key.
- Tidak ada repo GitHub dibuat, tidak ada submit, tidak ada bundle
  dari sesi ini — repo + bundle + submit tugas parent. Tidak ada kit
  baru diunduh.

## Yang belum selesai

- Repo GitHub + bundle + submit (tugas parent).
- Belum dimainkan di HP asli (hanya headless Chrome 1280×720).
- Play code bounty belum diverifikasi dari halaman bounty (tugas parent
  sebelum submit — pakai kode dari halaman bounty saat itu, bukan dari
  chat/entri lama).
