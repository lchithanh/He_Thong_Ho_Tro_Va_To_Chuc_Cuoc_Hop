# eMeeting trên Oracle Cloud Always Free

Nhánh feature/deploy-oracle-free dựa trên a9939ea. Máy Ubuntu tải mã từ GitHub. React và API dùng chung HTTPS qua Caddy, không phụ thuộc laptop. Chỉ triển khai dữ liệu giả đã loại bỏ thông tin cá nhân, liên kết khách cũ và địa chỉ email thật. Bản GitHub chưa chứa thay đổi chưa commit ở Windows.

## 1. Máy chủ

- Đăng ký tại https://www.oracle.com/cloud/free/ và chọn home region cẩn thận. Chỉ dùng tài nguyên được đánh dấu Always Free. Kiểm tra hạn mức đã dùng và chi phí ước tính trước khi tạo. Không cần nâng cấp tài khoản hoặc mua tên miền.
- Tạo Compute instance Ubuntu 24.04 ARM64, VM.Standard.A1.Flex, 2 OCPU, 8 GB RAM, boot volume 50 GB nếu còn đủ hạn mức. Lưu khóa SSH riêng trên máy của bạn, gán IPv4 công khai, dùng subnet có Internet Gateway. Chỉ cho phép SSH TCP 22 từ IP của bạn. Cho phép TCP 80 và 443 từ Internet trong security list hoặc NSG. Không mở 3306, 8080, 8787. Kiểm tra cả firewall trên máy. Giữ đường SSH đang hoạt động.
- Dùng tên miền của bạn có bản ghi A tới IP máy hoặc thử tên dạng emeeting-203-0-113-42.sslip.io với IP thật thay cho 203.0.113.42. Kiểm tra bằng Resolve-DnsName trên Windows trước. Dịch vụ DNS dùng chung có thể gặp giới hạn cấp chứng chỉ. Tên này phụ thuộc IP, không bảo đảm cố định nếu IP đổi.
- Caddy tự xin chứng chỉ khi DNS và cổng 80, 443 thông suốt. Không dùng lại địa chỉ trycloudflare.com trên máy chủ mới.

## 2. Chuyển dữ liệu thử nghiệm

Xuất SQL có cấu trúc và dữ liệu từ phpMyAdmin. Chỉ xuất schema quan_ly_cuoc_hop_v2. Không đưa lệnh quản trị người dùng, DEFINER của root hoặc dữ liệu hệ thống vào SQL. Kiểm tra bản sao trước khi gửi. Đặt mật khẩu mạnh cho tài khoản demo. Kiểm tra lịch nhắc vì Gmail có thể gửi thư ngay khi backend chạy.

PowerShell trên Windows, thay tên tệp và IP. Đối chiếu dấu vân tay SSH của máy chủ khi kết nối lần đầu.

```powershell
$ip = 'DIA_CHI_IP'
$key = "$HOME\.ssh\oracle.key"
scp -i $key "D:\demo.sql" "ubuntu@${ip}:demo.sql"
ssh -i $key "ubuntu@$ip"
```

## 3. Cài đặt trên Ubuntu

Cài Docker Engine và Docker Compose plugin từ https://docs.docker.com/engine/install/ubuntu/ (Compose từ 2.30, hỗ trợ env_file raw). Chạy mọi lệnh triển khai bằng cùng tài khoản có quyền Docker. Ví dụ dưới đây dùng shell quản trị trên VM demo riêng, không thêm tài khoản lạ vào nhóm docker. Chỉ chạy sau khi rà soát mã. Nếu repo private, dùng SSH deploy key chỉ đọc của riêng VM thay cho URL HTTPS. Không nhúng token vào Git URL.

```bash
sudo -i
apt-get update
apt-get install -y git curl openssl
docker compose version
git clone --single-branch -b feature/deploy-oracle-free https://github.com/lchithanh/He_Thong_Ho_Tro_Va_To_Chuc_Cuoc_Hop.git /opt/emeeting
cd /opt/emeeting/deploy/oracle
bash run.sh init
bash run.sh import /home/ubuntu/demo.sql
```

Dùng khóa phiếu Base64 tương ứng dữ liệu nguồn, tối thiểu 32 byte khi giải mã. JWT và mật khẩu DB được tạo mới, phiên đăng nhập cũ sẽ hết hiệu lực. Nhập Gmail thử, mật khẩu ứng dụng Gmail và khóa AI tại terminal. Các giá trị nằm trong ~/emeeting-private bên ngoài Git. Không chia sẻ tệp này hoặc log chứa bí mật. Không cần mã MySQL của Windows. Bảo vệ và sao lưu thư mục này riêng.

So sánh số bảng với bản xuất, kiểm tra tài khoản và chỉ tiếp tục nếu nhập thành công. Không nhập lại vào DB có dữ liệu. Khi phiên bản SQL thiếu bảng, sửa bản SQL trước khi triển khai.

```bash
bash run.sh deploy
bash run.sh status
bash run.sh check
```

Chờ Spring và chứng chỉ sẵn sàng trước khi check. Nếu lỗi, chạy bash run.sh logs. Nếu gặp lỗi DB hãy kiểm tra bản SQL, quyền và hostname db. API chưa xác thực dự kiến trả 401. Kiểm tra thêm đăng nhập, F5 ở trang con, /ws 101 và STOMP CONNECTED, biểu quyết hai thiết bị, tệp PDF, Gmail cổng 587 và AI. Nếu chưa có bản sao tệp thì liên kết tài liệu cũ chưa dùng được. Để chép tệp thử đã lọc từ thư mục /home/ubuntu/demo-uploads trên VM, chạy sau deploy khi chưa có người dùng và kho đích trống.

```bash
export EM_PRIVATE="$HOME/emeeting-private"
export EM_HOST="$(cat "$EM_PRIVATE/host")"
docker compose exec -T --user 0 api sh -c 'test -z "$(ls -A /app/uploads)"' &&
docker compose cp /home/ubuntu/demo-uploads/. api:/app/uploads/ &&
docker compose exec -T --user 0 api chown -R 10001:10001 /app/uploads
```

## 4. Cập nhật từ GitHub

Trên VM, trong /opt/emeeting/deploy/oracle, dùng cùng tài khoản triển khai. Cập nhật thủ công bằng bash run.sh update. Chỉ cập nhật nhánh đã chỉ định bằng fast-forward. Docker build bỏ qua test Maven, nên chạy kiểm thử trước khi push. Cập nhật có thể gián đoạn cuộc họp. Kiểm tra lại sau mỗi lần triển khai. Không có rollback tự động.

Tùy chọn tự cập nhật sau khi kiểm thử lần đầu. Chỉ bật trên nhánh đã giới hạn quyền push, có rà soát mã, vì mã mới được thực thi với quyền quản trị máy. Cài cron nếu chưa có. Mở crontab -e bằng tài khoản triển khai và thêm một dòng sau. Máy tự kiểm tra GitHub mỗi 5 phút, không lưu khóa SSH máy chủ trên GitHub.

```cron
*/5 * * * * /usr/bin/flock -n /var/lock/emeeting-update /bin/bash /opt/emeeting/deploy/oracle/run.sh update >> /root/emeeting-private/update.log 2>&1
```

Xóa dòng cron để tạm dừng tự cập nhật trước buổi bảo vệ. Dùng bash run.sh backup khi không có người ghi dữ liệu, tải bản sao về nơi an toàn ngoài VM. Không chạy docker compose down -v vì sẽ xóa volume. Máy miễn phí có thể bị thu hồi khi ít sử dụng. Giữ bản Windows dự phòng. Để ngừng phục vụ, dừng cron rồi vào thư mục này, export hai biến như phần chép tệp và chạy docker compose stop.
