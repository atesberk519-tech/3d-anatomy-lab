# 3D Anatomik Model Kaynak ve Lisans Atıfları

Bu klasör (`public/models/`), **3D ANATOMY LAB** uygulamasının gerçek anatomik `.glb` modellerini ve çıkıntı koordinat verilerini barındırır.

## 1) İskelet Sistemi Modeli (`skeleton.glb`)

- **Durum:** Yüklendi — **Z-Anatomy** (`Models-of-human-anatomy`, `1: Skeletal system`, Draco sıkıştırmalı GLB)
- **Dosya Yolu:** `public/models/skeleton.glb` (~1,19 MB, 277 mesh: 236 ana kemik/kıkırdak mesh'i + 41 ek anatomik yapı mesh'i)

## 2) Kas Sistemi Modeli (`muscles.glb`)

- **Durum:** Yüklendi — **Z-Anatomy** (`Models-of-human-anatomy`, `4: Muscular system`, Draco sıkıştırmalı GLB)
- **Dosya Yolu:** `public/models/muscles.glb` (~2,15 MB, 661 mesh: 456 kas gövdesi [197'si 63 çekirdek FTR kasına bağlı], 37 tendon/aponevroz, 168 fasya/bursa/kılıf)
- **Yükleme Stratejisi:** İsteğe bağlı (Lazy Load).

## 3) Origo / Insertio Kas Tutunma İzleri (`insertions.glb`)

- **Durum:** Yüklendi — **Z-Anatomy** (`Models-of-human-anatomy`, `2: Muscular insertions`, Draco sıkıştırmalı GLB)
- **Dosya Yolu:** `public/models/insertions.glb` (~1,23 MB, 701 tutunma izi mesh'i: 355 Origo + 346 Insertio; 394 iz 60 çekirdek FTR kasına bağlı)
- **Yükleme Stratejisi:** İsteğe bağlı (Lazy Load).

## 4) Eklemler ve Bağlar (`joints.glb`)

- **Durum:** Yüklendi — **Z-Anatomy** (`Models-of-human-anatomy`, `3: Joints`, Draco sıkıştırmalı GLB)
- **Dosya Yolu:** `public/models/joints.glb` (~849 KB, 409 mesh: bağlar, eklem kapsülleri, intervertebral diskler, menisküsler, labrumlar ve bursalar)
- **Yükleme Stratejisi:** İsteğe bağlı (Lazy Load).

## 5) Periferik Sinir Sistemi ve Omurilik (`nerves.glb`)

- **Durum:** Yüklendi — **Z-Anatomy** (`Models-of-human-anatomy`, `Peripheral nervous system` + `Spinal cord`, Draco sıkıştırmalı GLB)
- **Dosya Yolu:** `public/models/nerves.glb` (~1,92 MB, 380 mesh: brakiyal/lumbal/sakral pleksus dalları, omurilik ve spinal sinir kökleri)
- **Yükleme Stratejisi:** İsteğe bağlı (Lazy Load).

## 6) Damar Sistemi (`vascular.glb`)

- **Durum:** Yüklendi — **Z-Anatomy** (`Models-of-human-anatomy`, `5: Cardiovascular system`, Draco sıkıştırmalı GLB)
- **Dosya Yolu:** `public/models/vascular.glb` (~2,55 MB, 676 mesh: arterler, venler ve kalp yapıları)
- **Yükleme Stratejisi:** İsteğe bağlı (Lazy Load — varsayılan kapalı).

## 7) 3D Anatomik Çıkıntı Koordinatları (`landmarks.json`)

- **Durum:** Yüklendi — **Z-Anatomy** `Startup.blend` kaynaklı 977 gerçek 3D çıkıntı koordinatı (`skeleton.glb` ile birebir aynı glTF Y-up koordinat sistemi).

## Zorunlu Açık Kaynak Lisans ve Atıfları

- **Birincil Kaynak:** **Z-Anatomy** (`Models-of-human-anatomy`: `1: Skeletal system`, `2: Muscular insertions`, `3: Joints`, `4: Muscular system`, `Peripheral nervous system` ve `Spinal cord`)
  - Web Sitesi: https://www.z-anatomy.com/
  - Lisans: Creative Commons Attribution-ShareAlike 4.0 International (**CC BY-SA 4.0**) — https://creativecommons.org/licenses/by-sa/4.0/
- **Temel Alınan Kaynak:** **BodyParts3D / DBCLS** (The Database Center for Life Science)
  - Web Sitesi: https://lifesciencedb.jp/bp3d/
  - Lisans: Creative Commons Attribution-ShareAlike 2.1 Japan (**CC BY-SA 2.1 Japan**) — https://creativecommons.org/licenses/by-sa/2.1/jp/deed.en

> *"Skeletal, muscular, muscular insertion, joint/ligament, and nervous system 3D models and landmark coordinates are based on Z-Anatomy (`Models-of-human-anatomy`), licensed under CC BY-SA 4.0, derived from BodyParts3D by The Database Center for Life Science (DBCLS), licensed under CC BY-SA 2.1 Japan."*

## Dosya Boyutu, GitHub ve Mobil Performans Notu

- **GitHub Dosya Sınırı:** Standart GitHub depolarında tek dosya üst sınırı **100 MB**.
- **Mevcut Boyutlar:** `skeleton.glb` (~1,19 MB) + `muscles.glb` (~2,15 MB) + `insertions.glb` (~1,23 MB) + `joints.glb` (~0,85 MB) + `nerves.glb` (~1,92 MB) + `landmarks.json` (~0,2 MB) = toplam **~7,5 MB**; tamamı isteğe bağlı (lazy-load) çalıştığından ilk açılışta yalnızca `skeleton.glb` indirilir.
