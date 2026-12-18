# 3D Anatomik Model Kaynak ve Lisans Atıfları

Bu klasör (`public/models/`), **3D ANATOMY LAB** uygulamasının gerçek anatomik `.glb` modellerini ve çıkıntı koordinat verilerini barındırır.

## 1) İskelet Sistemi Modeli (`skeleton.glb`)

- **Durum:** Yüklendi — **Z-Anatomy** (`Models-of-human-anatomy`, `1: Skeletal system`, Draco sıkıştırmalı GLB)
- **Dosya Yolu:** `public/models/skeleton.glb` (~1,19 MB, 277 mesh: 236 ana kemik/kıkırdak mesh'i + 41 ek anatomik yapı mesh'i)

## 2) Kas Sistemi Modeli (`muscles.glb`)

- **Durum:** Yüklendi — **Z-Anatomy** (`Models-of-human-anatomy`, `4: Muscular system`, Draco sıkıştırmalı GLB)
- **Dosya Yolu:** `public/models/muscles.glb` (~2,15 MB, 661 mesh: 456 kas gövdesi [197'si 63 çekirdek FTR kasına bağlı], 37 tendon/aponevroz, 168 fasya/bursa/kılıf)
- **Yükleme Stratejisi:** İsteğe bağlı (Lazy Load) — uygulama açılış hızını korumak için yalnızca Kas Sistemi katmanı açıldığında yüklenir.

## 3) Origo / Insertio Kas Tutunma İzleri (`insertions.glb`)

- **Durum:** Yüklendi — **Z-Anatomy** (`Models-of-human-anatomy`, `2: Muscular insertions`, Draco sıkıştırmalı GLB)
- **Dosya Yolu:** `public/models/insertions.glb` (~1,23 MB, 701 tutunma izi mesh'i: 355 Origo + 346 Insertio; `skeleton.glb` ve `muscles.glb` ile birebir aynı glTF Y-up koordinat sistemi)
- **Yükleme Stratejisi:** İsteğe bağlı (Lazy Load) — yalnızca Origo / Insertio katmanı veya "Tutunma İzlerini Kemikte Gör" açıldığında yüklenir.

## 4) 3D Anatomik Çıkıntı Koordinatları (`landmarks.json`)

- **Durum:** Yüklendi — **Z-Anatomy** `Startup.blend` kaynaklı 977 gerçek 3D çıkıntı koordinatı (`skeleton.glb` ile birebir aynı glTF Y-up koordinat sistemi).

## Zorunlu Açık Kaynak Lisans ve Atıfları

- **Birincil Kaynak:** **Z-Anatomy** (`Models-of-human-anatomy`: `1: Skeletal system`, `2: Muscular insertions` ve `4: Muscular system`)
  - Web Sitesi: https://www.z-anatomy.com/
  - Lisans: Creative Commons Attribution-ShareAlike 4.0 International (**CC BY-SA 4.0**) — https://creativecommons.org/licenses/by-sa/4.0/
- **Temel Alınan Kaynak:** **BodyParts3D / DBCLS** (The Database Center for Life Science)
  - Web Sitesi: https://lifesciencedb.jp/bp3d/
  - Lisans: Creative Commons Attribution-ShareAlike 2.1 Japan (**CC BY-SA 2.1 Japan**) — https://creativecommons.org/licenses/by-sa/2.1/jp/deed.en

> *"Skeletal, muscular, and muscular insertion 3D models and landmark coordinates are based on Z-Anatomy (`Models-of-human-anatomy`, `1: Skeletal system`, `2: Muscular insertions`, and `4: Muscular system`), licensed under CC BY-SA 4.0, derived from BodyParts3D by The Database Center for Life Science (DBCLS), licensed under CC BY-SA 2.1 Japan."*

## Dosya Boyutu, GitHub ve Mobil Performans Notu

- **GitHub Dosya Sınırı:** Standart GitHub depolarında tek dosya üst sınırı **100 MB**.
- **Mevcut Boyutlar:** `skeleton.glb` (~1,19 MB) + `muscles.glb` (~2,15 MB) + `insertions.glb` (~1,23 MB) + `landmarks.json` (~0,2 MB) = toplam **~4,8 MB**; hem GitHub sınırı hem de mobil/tablet performansı için hafif ve Vercel CDN önbelleklemesine tam uyumludur.
