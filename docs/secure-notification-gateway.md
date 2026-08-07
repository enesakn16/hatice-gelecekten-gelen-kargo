# Güvenli bildirim geçidi

Bu proje statik olarak yayınlandığı için `ntfy` topic, token veya benzeri gizli değerler tarayıcı kodunda tutulmamalıdır. `worker/notification-gateway.js`, bu bilgileri sunucu tarafındaki ortam değişkenlerinde saklayan küçük bir geçit sağlar.

## Gerekli ortam değişkenleri

- `ALLOWED_ORIGIN`: İstek göndermesine izin verilen site kökü, ör. `https://enesakn16.github.io`
- `NOTIFICATION_KEY`: İstemci ile geçit arasında kullanılan ek doğrulama anahtarı
- `NTFY_BASE_URL`: Kimlik doğrulamalı ntfy sunucusunun adresi
- `NTFY_TOPIC`: Sunucu tarafında saklanan özel topic
- `NTFY_TOKEN`: Topic'e yazma yetkisi olan token

`worker/wrangler.toml` yalnızca herkese açık yapılandırmayı taşır. `NTFY_TOPIC`, `NTFY_TOKEN` ve `NOTIFICATION_KEY` repoya yazılmamalıdır.

## Worker'ı deploy etme

Cloudflare hesabında oturum açtıktan sonra gizli değerleri Worker secret olarak tanımla:

```bash
npx --yes wrangler@4 secret put NTFY_TOPIC --config worker/wrangler.toml
npx --yes wrangler@4 secret put NTFY_TOKEN --config worker/wrangler.toml
npx --yes wrangler@4 secret put NOTIFICATION_KEY --config worker/wrangler.toml
```

Yerelde Worker'ı çalıştırmak için:

```bash
npm run worker:dev
```

Deploy etmek için:

```bash
npm run worker:deploy
```

Deploy tamamlandığında Wrangler tarafından dönen HTTPS Worker adresini tarayıcı yapılandırmasındaki `endpoint` değeri olarak kullan. `ALLOWED_ORIGIN` değeri GitHub Pages origin'i ile eşleşmelidir; path eklenmemelidir.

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

1. Worker secret'larını tanımla.
2. `npm run worker:deploy` ile Worker'ı deploy et.
3. Endpoint'i tarayıcı yapılandırmasına ekle.
4. `script.js` içinde `sendAttentionRequest` kullan.
5. Public `NTFY_TOPIC` ve doğrudan `ntfy.sh` çağrısını kaynak koddan kaldır.
6. Son kullanıcı akışını gerçek cihazdan doğrula.

## Test

```bash
npm test
```

Testler origin kontrolünü, anahtar doğrulamasını, payload sınırlarını, ntfy iletimini, istemci yapılandırmasını, deployment config'in gizli değer içermediğini ve upstream hata davranışını doğrular.
