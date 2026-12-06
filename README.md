# UptimeBot Status Site

UptimeBot’ın herkese açık **public status page** uygulaması.

🌐 **Live:** <https://uptimebot.syntropycorp.tech>

## ✨ Özellikler

- Kendi rengi ve logosuyla markalı, herkese açılabilir durum sayfası
- Açılı/kapalı tema (light / dark) desteği
- Türkçe ve İngilizce çok dilli içerik (i18n)
- Responsive tasarım
- Open Graph / Twitter Card meta bilgileri ve sosyal görünürlük görseli
- Nginx ile sunulan statik web uygulaması

## 🛠 Teknoloji Yığını

- HTML5 + CSS3 + vanilla JavaScript (ES6)
- Web font (Figtree) ve ikon/sosyal asset’ler (`assets/`)
- Docker + Nginx 1.27 (statik site)

## 🚀 Hızlı Başlangıç

```bash
docker build -t uptimebot-site .
docker run -p 8080:80 uptimebot-site
```

## 📄 Lisans

MIT — detaylar `LICENSE` dosyasında.
