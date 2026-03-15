# 🍱 FoodStack — Ev Yeməyi Çatdırılma Platformu

Holberton Hackathon 2026 · Tam Stack Layihə

---

## 📁 Fayl Strukturu

```
foodstack/
├── index.html              ← Ana giriş (login.html-ə yönləndirir)
├── login.html              ← Giriş səhifəsi
├── signup.html             ← Qeydiyyat (3 rol: user / courier / business)
├── main-user.html          ← İstifadəçi paneli
├── main-business.html      ← Biznes paneli
├── main-courier.html       ← Kuryer paneli
├── rating-comments.html    ← Reytinq komponenti
├── tracking-map.html       ← Canlı kuryer izləmə
├── nebula-auth.js          ← Auth kitabxanası (backend + localStorage)
│
└── Holberton_Hackathon2026/  ← Spring Boot Backend
    ├── pom.xml
    └── src/main/java/backend/
        ├── BackendApplication.java
        ├── AuthController.java     ← Bütün API endpoint-lər
        └── Models.java             ← DTO sinifləri
```

---

## 🚀 Necə İşə Salmaq

### 1. Backend (Spring Boot)

```bash
cd Holberton_Hackathon2026
./mvnw spring-boot:run
```
> Və ya IntelliJ IDEA-da `BackendApplication.java`-nı RUN edin

Backend işləyir: http://localhost:8080/test

### 2. Frontend (HTML faylları)

```bash
# Kök qovluqda (login.html, nebula-auth.js ilə eyni yerdə):
python3 -m http.server 3000
```
Brauzer: http://localhost:3000

> **Qeyd:** `nebula-auth.js` backend `localhost:8080`-ə qoşulmağa çalışır.
> Backend işləmirsə avtomatik **localStorage fallback** aktivləşir — hər şey yenə işləyir.

---

## 🔌 API Endpoint-lər

| Method | URL | Təsvir |
|--------|-----|--------|
| `GET`  | `/test` | Backend sağlamlıq yoxlaması |
| `POST` | `/signup` | Yeni istifadəçi qeydiyyatı |
| `POST` | `/login` | Giriş → user obyekti qaytarır |
| `POST` | `/profile/update` | Profil sahəsini yenilə |
| `POST` | `/foods/add` | Biznesə yemək əlavə et |
| `GET`  | `/foods?businessId=X` | Biznesin yeməkləri |
| `POST` | `/reviews/add` | Şərh yaz |
| `GET`  | `/reviews?targetId=X` | Şərhləri al |
| `GET`  | `/courier/location?orderId=X` | Kuryer mövqeyi |

---

## 🔐 Giriş / Qeydiyyat Axını

```
signup.html  →  [Qeydiyyat]  →  login.html
login.html   →  [Giriş]      →  main-user.html    (role: user)
                              →  main-courier.html  (role: courier)
                              →  main-business.html (role: business)
```

---

## 🛠️ Texnologiyalar

- **Frontend:** Vanilla HTML5 + CSS3 + JavaScript (ES2022)
- **Backend:** Java 17 + Spring Boot 3.2.5
- **Xəritə:** Leaflet.js + OpenStreetMap (API key lazım deyil)
- **Auth:** JWT-ready localStorage + Spring REST

---

## 📱 Səhifələr Arası Əlaqə

| Səhifə | Keçid |
|--------|-------|
| `login.html` | → `signup.html` (qeydiyyat linki) |
| `signup.html` | → `login.html` (daxil ol linki) |
| `main-user.html` | → `rating-comments.html` (reytinq) |
| `main-user.html` | → `tracking-map.html` (izləmə iframe) |
| `main-courier.html` | → `main-courier.html#map` (canlı xəritə) |
| Hər panel | → `login.html` (çıxış düyməsi) |
