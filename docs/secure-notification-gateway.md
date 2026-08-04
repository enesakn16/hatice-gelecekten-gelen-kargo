# Güvenli bildirim geçidi

Bu proje statik olarak yayınlandığı için `ntfy` topic, token veya benzeri gizli değerler tarayıcı kodunda tutulmamalıdır. `worker/notification-gateway.js`, bu bilgileri sunucu tarafındaki ortam değişkenlerinde saklayan küçük bir geçit sağlar.

## Gerekli ortam değişkenleri

- `ALLOWED_ORIGIN`: İstek göndermesine izin verilen site kökü, ör. `https://enesakn16.github.io`
- `NOTIFICATION_KEY`: İstemci ile geçit arasında kullanılan ek doğrulama anahtarı
- `NTFY_BASE_URL`: Kimlik doğrulamalı ntfy sunucusunun adresi
- `NTFY_TOPIC`: Sunucu tarafında saklanan özel topic
- `NTFY_TOKEN`: Topic'e yazma yetkisi olan token

## Güvenlik davranışı

Geçit:

- yalnızca izin verilen origin'den gelen `POST` isteklerini kabul eder,
- `x-notification-key` başlığını doğrular,
- yalnızca `attention-request` olayını ve en fazla 240 karakterlik mesajı kabul eder,
- topic ve token bilgisini istemciye döndürmez,
- ntfy hatasını başarı gibi göstermeyip `502` döndürür,
- eksik yapılandırmada güvenli biçimde `503` döndürür.

## İstemci entegrasyonu

Geçit deploy edildikten sonra istemci aşağıdaki biçimde çağırılmalıdır:

```js
await fetch('https://bildirim-gecidi.example.com/notify', {
  method: 'POST',
  headers: {
    'content-type': 'application/json',
    'x-notification-key': '<public-client-key>'
  },
  body: JSON.stringify({
    event: 'attention-request',
    message: 'Hatice seni çağırıyor ♥'
  })
});
```

`NOTIFICATION_KEY` tek başına sır sayılmaz; asıl ntfy token ve topic mutlaka sunucu tarafında kalmalıdır. Production ortamında buna ek olarak platform seviyesinde rate-limit uygulanmalıdır.

## Test

```bash
npm test
```

Testler origin kontrolünü, anahtar doğrulamasını, payload sınırlarını, ntfy iletimini ve upstream hata davranışını doğrular.
