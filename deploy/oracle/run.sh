#!/usr/bin/env bash
set -euo pipefail
umask 077
cd "$(dirname "$0")"
export EM_PRIVATE="$HOME/emeeting-private"
mkdir -p "$EM_PRIVATE"
chmod 700 "$EM_PRIVATE"
die(){ echo "$*" >&2; exit 1; }
dc(){ docker compose -p emeeting -f compose.yaml "$@"; }
if [[ ${1:-} == init ]]; then
  [[ ! -e $EM_PRIVATE/api.env && ! -e $EM_PRIVATE/mysql.env && ! -e $EM_PRIVATE/host ]] || die 'Đã có cấu hình. Không ghi đè khóa.'
  read -rp 'Tên miền trỏ tới IP máy chủ (không nhập https://): ' name
  [[ $name =~ ^[a-z0-9][a-z0-9.-]+[.][a-z]+$ ]] || die 'Tên miền không hợp lệ'
  read -rsp 'BIEU_QUYET_KHOA_PHIEU của bộ dữ liệu (Base64): ' ballot; echo
  size=$(printf %s "$ballot" | base64 -d | wc -c) || die 'Sai Base64'
  ((size >= 32)) || die 'Khóa phiếu quá ngắn'
  read -rp 'Gmail thử nghiệm: ' mail
  read -rsp 'Mật khẩu ứng dụng Gmail: ' smtp; echo
  read -rsp 'GEMINI_API_KEY (để trống nếu tắt AI): ' gem; echo
  [[ -n $mail && -n $smtp ]] || die 'Cần Gmail cho profile gmail'
  ai=false; if [[ -n $gem ]]; then ai=true; fi
  pass=$(openssl rand -hex 32)
  root=$(openssl rand -hex 32)
  jwt=$(openssl rand -base64 64 | tr -d '\n')
  printf '%s\n' "$name" > "$EM_PRIVATE/host"
  printf 'MYSQL_ROOT_PASSWORD=%s\nMYSQL_PASSWORD=%s\n' "$root" "$pass" > "$EM_PRIVATE/mysql.env"
  cat > "$EM_PRIVATE/api.env" <<VARS
SPRING_DATASOURCE_PASSWORD=$pass
JWT_SECRET=$jwt
BIEU_QUYET_KHOA_PHIEU=$ballot
SPRING_PROFILES_ACTIVE=gmail
GMAIL_SMTP_USERNAME=$mail
GMAIL_SMTP_APP_PASSWORD=$smtp
AI_GEMINI_ENABLED=$ai
GEMINI_API_KEY=$gem
VARS
  echo 'Đã lưu cấu hình riêng ngoài Git.'
  exit 0
fi
[[ -s $EM_PRIVATE/host ]] || die 'Chạy init trước'
EM_HOST=$(cat "$EM_PRIVATE/host"); export EM_HOST
dc config --quiet
tables(){
  dc exec -T db sh -c 'MYSQL_PWD="$MYSQL_PASSWORD" mysql -u emeeting_app -D quan_ly_cuoc_hop_v2 -Nse "SHOW TABLES"' | wc -l
}
case "${1:-}" in
  import)
    [[ -s ${2:-} ]] || die 'Thiếu đường dẫn tệp SQL'
    dc up -d --wait db
    [[ $(tables) == 0 ]] || die 'Database đã có bảng. Dừng để tránh ghi đè.'
    dc exec -T db sh -c 'MYSQL_PWD="$MYSQL_PASSWORD" mysql -u emeeting_app --default-character-set=utf8mb4 quan_ly_cuoc_hop_v2' < "$2"
    echo "Số bảng sau nhập: $(tables)"
    ;;
  deploy)
    dc up -d --wait db
    count=$(tables)
    ((count > 0)) || die 'Chưa có bảng. Nhập SQL trước.'
    echo "Số bảng: $count. Kiểm tra với bản gốc."
    if [[ ! -f $EM_PRIVATE/restricted ]]; then
      dc exec -T db sh -c 'MYSQL_PWD="$MYSQL_ROOT_PASSWORD" mysql -u root' <<'SQL'
REVOKE ALL PRIVILEGES, GRANT OPTION FROM 'emeeting_app'@'%';
GRANT SELECT, INSERT, UPDATE, DELETE ON `quan\_ly\_cuoc\_hop\_v2`.* TO 'emeeting_app'@'%';
SQL
      touch "$EM_PRIVATE/restricted"
    fi
    dc build api web
    dc up -d api
    dc up -d --force-recreate --no-deps web
    dc ps
    git rev-parse HEAD > "$EM_PRIVATE/deployed"
    ;;
  check)
    curl -fsS --max-time 15 "https://$EM_HOST/" -o /dev/null
    status=$(curl -sS --max-time 15 -H "Origin: https://$EM_HOST" -o /dev/null -w "%{http_code}" "https://$EM_HOST/api/auth/me")
    echo "API /me chưa đăng nhập: $status"
    [[ $status == 401 ]] || die 'Kiểm tra logs'
    ;;
  backup)
    dst="$EM_PRIVATE/backup-$(date +%Y%m%d-%H%M%S)"
    mkdir "$dst"
    dc exec -T db sh -c 'MYSQL_PWD="$MYSQL_ROOT_PASSWORD" mysqldump -u root --single-transaction --no-tablespaces quan_ly_cuoc_hop_v2' | gzip > "$dst/database.sql.gz"
    dc exec -T api tar -C /app/uploads -czf - . > "$dst/uploads.tar.gz"
    echo "$dst"
    ;;
  logs) dc logs --tail 80 ;;
  status) dc ps ;;
  update)
    [[ $(git branch --show-current) == feature/deploy-azure-students ]] || die 'Sai nhánh'
    [[ -z $(git status --porcelain) ]] || die 'Có thay đổi cục bộ trên máy chủ'
    git pull --ff-only origin feature/deploy-azure-students
    if [[ -s $EM_PRIVATE/deployed && $(cat "$EM_PRIVATE/deployed") == $(git rev-parse HEAD) ]]; then exit 0; fi
    exec bash ./run.sh deploy
    ;;
  *) die 'init | import /path/demo.sql | deploy | check | backup | logs | status | update' ;;
esac
