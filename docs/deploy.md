# Teslimat — hi.3cp.app

`main`'e merge → GitHub Actions derler → çıktıyı VPS'e rsync'ler → canlı doğrular.
Elle yapılacak bir şey yok.

## Neden GitHub-hosted runner

Bu repo **public**. GitHub Actions public repolarda standart runner'larda ücretsiz
ve sınırsızdır — dakika sayacı hiç işlemez. Sayacı yoran ana/panel projesi
*private* olduğu için tüketiyor; landing o bütçeye dokunmuyor.

Dolayısıyla "dakika tasarrufu" gerekçesiyle production VPS'in üzerine, Postgres ve
API'nin yanına self-hosted runner kurmanın bir karşılığı yok. GitHub'ın kendi
dokümanı da public repolarda self-hosted runner önermiyor: fork'tan gelen bir PR
runner üzerinde kod çalıştırabilir, ve o runner bu senaryoda production kutusunda
otururdu.

## Sunucuda ne var

Hiçbir servis kurulmadı — runner yok, Node yok, webhook alıcısı yok. Yalnızca:

| | |
| :-- | :-- |
| Kullanıcı | `deploy` — sudo yok, parolası kilitli, yalnız anahtarla girilir |
| Zorunlu komut | `rrsync -wo /opt/3cp-landing` |
| Anahtar kısıtları | `restrict` — pty, port/agent/X11 yönlendirme, `~/.ssh/rc` kapalı |
| Yazılabilir tek yer | `/opt/3cp-landing` |

`-wo` **yalnız yazma yönü** demek: anahtar ele geçse bile o dizinden dışarı dosya
çekilemez. Kabuk açma denemesi şununla reddedilir:

```
/usr/bin/rrsync error: SSH_ORIGINAL_COMMAND does not run rsync
```

Kurulum betiği repoda: [`scripts/setup-deploy-user.sh`](../scripts/setup-deploy-user.sh).
Sunucuda yeniden kurmak gerekirse root olarak bir kez çalıştırmak yeterli.

## GitHub tarafındaki ayarlar

| Ad | Tür | İçerik |
| :-- | :-- | :-- |
| `DEPLOY_SSH_KEY` | secret | ed25519 özel anahtar (parolasız) |
| `DEPLOY_KNOWN_HOSTS` | secret | sunucunun host anahtarı satırı |
| `DEPLOY_HOST` | variable | sunucu IP'si |

`DEPLOY_KNOWN_HOSTS` sabit tutuluyor ve `StrictHostKeyChecking=yes` ile
kullanılıyor: sunucu kimliği pinlenmiş oluyor. `StrictHostKeyChecking=no`
yazılsaydı teslimat araya giren herhangi bir sunucuya sessizce yapılabilirdi.

## Üç geçişli rsync

Tek bir `rsync --delete` yerine üç ayrı geçiş var:

1. asset'ler yüklenir — **hiçbir şey silinmeden**
2. `index.html` geçer
3. artık kimsenin istemediği eski asset'ler silinir

Tek geçişte rsync yazma ve silmeyi iç içe yapar. Yeni `index.html` yayına girdiği
anda işaret ettiği asset henüz yüklenmemiş olabilir, ya da eski asset çoktan
silinmiş olabilir; o aralıkta gelen ziyaretçi kırık sayfa alır.

### Dizin takası neden yok

"Yeni dizine yaz, sonra `mv` ile takas et" daha atomik görünür ama **burada
yanlıştır**. Caddy `/opt/3cp-landing`'i bind mount ile bağlıyor ve mount inode'a
bağlıdır. Dizin değiştirilse container eski inode'u servis etmeye devam eder —
teslimat sessizce hiç görünmez, üstelik hata da vermez.

## Doğrulama neden "200" değil

`200 OK` teslimatın kanıtı değil: eski sürüm de 200 döner. Workflow bunun yerine
canlı `index.html`'in **bu derlemenin ürettiği hash'li bundle'ı** işaret ettiğini
karşılaştırıyor. Eşleşmezse iş kırmızıya döner. Ayrıca `/moduller/anket` gibi bir
derin rota da sınanıyor — Caddy'nin SPA fallback'i (`try_files`) çalışıyor mu.

## Anahtar değiştirme

```sh
ssh-keygen -t ed25519 -N "" -C "gha-deploy@3cp-landing" -f ./landing_deploy_key
# sunucuda (root):
bash scripts/setup-deploy-user.sh "$(cat landing_deploy_key.pub)"
# GitHub'da:
gh secret set DEPLOY_SSH_KEY < landing_deploy_key
```

Betik aynı yorumu (`gha-deploy@3cp-landing`) taşıyan eski satırı çıkarıp yenisini
yazar; elle eklenmiş başka anahtarlara dokunmaz.

## Geri alma

Deploy dizini sürümlenmiyor. Geri almanın yolu Git: sorunlu commit `revert`
edilir, merge tekrar teslimatı tetikler. Acil durumda `workflow_dispatch` ile
istenen dal elle koşturulabilir.

## Bilinen sınır

Sunucuda `PasswordAuthentication yes` ve `PermitRootLogin yes` açık. Bu landing
teslimatıyla ilgili değil — ana proje kurulumundan geliyor ve `deploy` kullanıcısı
parola girişine kapalı olduğu için bu iş o yüzeyi genişletmiyor. Yine de ayrı bir
başlık olarak ele alınmayı hak ediyor.
