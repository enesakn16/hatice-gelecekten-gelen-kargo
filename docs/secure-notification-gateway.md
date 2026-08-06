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

## İstemci modülü

`notification-client.js`, tarayıcı kodunun doğrudan `ntfy` adresine bağlanmadan geçidi çağırması için tek bir doğrulanmış API sağlar:

```js
import { sendAttentionRequest } from './notification-client.js';

await sendAttentionRequest({
  endpoint: 'https://bildirim-gecidi.example.com/notify',
  clientKey: '<public-client-key>'
});
```

Modül:

- yalnızca HTTPS endpoint kabul eder,
- eksik yapılandırmada ağ isteği yapmadan durur,
- `attention-request` payload'ını standartlaştırır,
- gateway hatasını başarılı gibi göstermez.

`clientKey` tarayıcıda bulunduğu için gizli kabul edilmemelidir. Asıl güvenlik sınırı origin kontrolü, rate-limit ve sunucu tarafında tutulan `NTFY_TOKEN` ile `NTFY_TOPIC` bilgileridir.

## Mevcut siteye bağlama

Gateway deploy edilmeden mevcut `script.js` içindeki doğrudan bildirim çağrısı kaldırılmamalıdır; aksi halde buton üretimde tamamen bozulur. Güvenli geçiş sırası şöyledir:

1. Worker'ı deploy et ve ortam değişkenlerini tanımla.
2. Endpoint'i tarayıcı yapılandırmasına ekle.
3. `script.js` içinde `sendAttentionRequest` kullan.
4. Public `NTFY_TOPIC` ve doğrudan `ntfy.sh` çağrısını kaynak koddan kaldır.
5. Son kullanıcı akışını gerçek cihazdan doğrula.

## Test

```bash
npm test
```

Testler origin kontrolünü, anahtar doğrulamasını, payload sınırlarını, ntfy iletimini, istemci yapılandırmasını ve upstream hata davranışını doğrular.
