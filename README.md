# Hatice'ye Gelecekten Gelen Kargo

Enes tarafından Hatice için hazırlanmış, mobil öncelikli ve etkileşimli bir gelecek hikâyesi.

## Deneyim akışı

- Geleceğe bağlantı ekranı
- Aileyle tanışma sahnesi
- Çöp adam düğün simülasyonu
- Tapu ve anahtar teslimi
- Etkileşimli ev oda planı
- Tıp hazırlık dönemi
- Tıp kabul belgesi
- Gelecekteki aile albümü
- Dijital çiçek ve özel not
- 2027 tarihli “Enes Haklı Çıktı” gazetesi
- Telefona bildirim gönderen “Canım sıkıldı” butonu

## Teknoloji

Saf HTML, CSS ve JavaScript kullanır. Harici arayüz kütüphanesi bulunmaz.

## Yayınlama

Bu statik proje GitHub Pages üzerinden yayınlanabilir. Basit bir site için `main` dalının kök klasöründen yayın yapmak yeterlidir; özel build ihtiyacı doğarsa GitHub Actions tabanlı Pages workflow kullanılmalıdır.

GitHub Pages ayarı:

```text
Settings → Pages → Build and deployment
```

## Güvenlik ve gizlilik

Bildirim butonu `ntfy` kullanıyorsa, herkese açık `ntfy.sh` üzerindeki topic adları gerçek bir erişim kontrolü sağlamaz. Topic adı zor tahmin edilse bile bağlantıyı veya kaynak kodu gören biri topic'e mesaj gönderebilir ya da mesajları okuyabilir.

Bu nedenle:

- Kişisel, sağlıkla ilgili veya özel içerik gönderilmemelidir.
- Public repository içinde topic adı sır olarak kabul edilmemelidir.
- Gerçek kullanım için kimlik doğrulamalı, erişim kontrollü bir ntfy sunucusu veya yetkili bir backend kullanılmalıdır.
- Güvenlik ayrıntıları için [`SECURITY.md`](SECURITY.md) dosyasına bakılmalıdır.

## Kaynak kod ve canlı yayın

- Repository: https://github.com/enesakn16/hatice-gelecekten-gelen-kargo
- Muhtemel GitHub Pages adresi: https://enesakn16.github.io/hatice-gelecekten-gelen-kargo/

Canlı adres doğrulanmadan proje “yayında” olarak sunulmamalıdır.
