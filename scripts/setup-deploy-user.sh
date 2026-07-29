#!/usr/bin/env bash
# VPS'te bir kez çalıştırılır. GitHub Actions'ın kullanacağı kısıtlı deploy
# kullanıcısını kurar. Sunucuda kurulu tek şey budur — runner, Node, webhook
# alıcısı gibi hiçbir servis inmez.
#
# Kullanım (root olarak):
#   bash setup-deploy-user.sh "ssh-ed25519 AAAA... gha-deploy@3cp-landing"
#
# Amaç: CD'nin sunucuda yapabileceği TEK şey /opt/3cp-landing içeriğini
# değiştirmek olsun. Anahtar sızsa bile kabuk açılamaz, port tünellenemez,
# başka dizin okunamaz, o dizinden dışarı dosya çekilemez.
#
# Kilit üç katmanlı:
#   1) deploy kullanıcısı — sudo yok, parolası kilitli (yalnız anahtarla girilir)
#   2) authorized_keys zorunlu komutu = rrsync -wo /opt/3cp-landing
#      -> gelen her rsync çağrısı bu dizine hapsedilir; -wo yalnız YAZMA yönüne
#         izin verir, yani anahtar sunucudan dosya ÇEKEMEZ
#   3) restrict — pty yok, port/agent/X11 yönlendirme yok, ~/.ssh/rc çalışmaz
set -euo pipefail

PUBKEY="$1"
TARGET=/opt/3cp-landing

# --- 1) kullanıcı ---
if ! id deploy >/dev/null 2>&1; then
  useradd --system --create-home --home-dir /home/deploy --shell /bin/bash deploy
  echo "kullanıcı oluşturuldu: deploy"
else
  echo "kullanıcı zaten var: deploy"
fi
# Sunucuda PasswordAuthentication açık; parolayı kilitlemek bu yüzden ŞART,
# aksi halde deploy kullanıcısı parola denemelerine açık ikinci bir yüzey olurdu.
passwd -l deploy >/dev/null
usermod -s /bin/bash deploy   # zorunlu komut kullanıcının kabuğu üzerinden koşar

# --- 2) anahtar + zorunlu komut ---
install -d -m 700 -o deploy -g deploy /home/deploy/.ssh
AK=/home/deploy/.ssh/authorized_keys
LINE="command=\"/usr/bin/rrsync -wo ${TARGET}\",restrict ${PUBKEY}"
# Aynı yorumlu eski anahtar varsa değiştirilir. Dosya sıfırdan yazılmıyor ki
# elle eklenmiş başka bir anahtar sessizce silinmesin.
if [ -f "$AK" ] && grep -q "gha-deploy@3cp-landing" "$AK"; then
  grep -v "gha-deploy@3cp-landing" "$AK" > "${AK}.tmp" || true
  mv "${AK}.tmp" "$AK"
  echo "eski gha-deploy anahtarı çıkarıldı"
fi
printf '%s\n' "$LINE" >> "$AK"
chown deploy:deploy "$AK"
chmod 600 "$AK"
echo "authorized_keys yazıldı"

# --- 3) hedef dizin sahipliği ---
# Caddy bind mount'u salt-okunur (:ro); sahiplik onu ilgilendirmiyor, okunabilir
# olması yeterli. Yazma hakkı yalnız deploy'da.
chown -R deploy:deploy "$TARGET"
find "$TARGET" -type d -exec chmod 755 {} +
find "$TARGET" -type f -exec chmod 644 {} +
echo "sahiplik: $(stat -c '%U:%G %a' "$TARGET")"

# --- doğrulama ---
echo "--- sudo kontrolü (yetkisiz olmalı) ---"
sudo -l -U deploy 2>&1 | grep -iE 'may run|not allowed' || true
echo "--- kilit doğrulaması (1 dönmeli) ---"
grep -c 'rrsync -wo' "$AK"
