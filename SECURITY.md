# Security Policy

## Supported use

Bu proje kişisel ve deneysel bir statik web deneyimidir. Kimlik doğrulama, hesap yönetimi veya hassas veri saklama amacıyla tasarlanmamıştır.

## ntfy bildirimleri

Public `ntfy.sh` topic'leri varsayılan olarak kimlik doğrulamalı özel kanallar değildir. Topic adının uzun veya rastgele olması erişim kontrolü yerine geçmez.

Aşağıdaki veriler public ntfy topic'leri üzerinden gönderilmemelidir:

- parola, doğrulama kodu veya token
- sağlık bilgisi
- adres, telefon veya kimlik bilgisi
- özel fotoğraf veya belge bağlantısı
- finansal bilgi

Gerçek kullanımda self-hosted ntfy üzerinde authentication ve ACL etkinleştirilmeli, varsayılan erişim `deny-all` yapılmalı ve yalnızca gerekli kullanıcıya topic okuma/yazma izni verilmelidir. Alternatif olarak kimlik doğrulamalı bir backend üzerinden bildirim gönderilmelidir.

## Raporlama

Güvenlik açığı fark edilirse public issue içine gizli bilgi yazılmamalıdır. Repository sahibiyle GitHub profili üzerinden iletişime geçilmelidir.

## Bilinen sınırlamalar

- Statik istemci kodundaki sabit değerler gizli kabul edilemez.
- Public repository içindeki topic, endpoint veya anahtar benzeri değerler kopyalanabilir.
- Canlı GitHub Pages yayını ve bildirim akışı bu repository denetiminde bağımsız olarak doğrulanmamıştır.
