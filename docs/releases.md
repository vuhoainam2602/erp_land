# Phát hành và cập nhật ứng dụng

## Build macOS và Windows cùng lúc bằng GitHub Actions

Workflow `.github/workflows/build-desktop.yml` chạy hai job: macOS Universal (Apple Silicon và Intel) và Windows x64. Chạy `pnpm tauri build` trên máy cá nhân chỉ build cho hệ điều hành hiện tại.

1. Đưa dự án và workflow lên GitHub, trên nhánh mặc định của repository.
2. Vào **Settings → Secrets and variables → Actions → New repository secret**. Thêm `TAURI_SIGNING_PRIVATE_KEY` bằng toàn bộ nội dung private key khớp với public key trong app (không dùng đường dẫn file trên máy Mac). Nếu khóa có mật khẩu, thêm `TAURI_SIGNING_PRIVATE_KEY_PASSWORD`.
3. Vào **Actions → Build desktop → Run workflow**.
4. Khi hai job thành công, tải artifacts `macos-universal` và `windows-x64` ở cuối trang lần chạy. Giải nén để lấy `.dmg`, `.exe`, `.msi`, gói updater và `.sig`.

Mặc định workflow chỉ lưu bộ cài trong Actions. Khi bật **Create a draft GitHub Release with installers and latest.json**, workflow đợi cả hai job build thành công, gộp các bộ cài, tạo `latest.json` có cả Mac Apple Silicon, Mac Intel và Windows x64, rồi tạo draft release `v<version>` để kiểm tra trước khi xuất bản. Nếu release/tag đã tồn tại, hãy tăng phiên bản trước lần phát hành mới; không ghi đè gói đã phân phối.

Endpoint đã cấu hình: `https://github.com/vuhoainam2602/erp_land/releases/latest/download/latest.json`.

Vào **Releases**, kiểm tra draft, tải thử bộ cài rồi bấm **Publish release**. Draft chưa phục vụ auto-update qua endpoint `latest`. Repository/release phải tải được từ máy người dùng; repository private không tự hoạt động với cấu hình tải công khai này.

Ký updater được cấu hình qua secrets; Apple code signing/notarization và Windows code signing cần thiết lập riêng trước khi phân phối chính thức.

## Trạng thái

Ứng dụng có nút kiểm tra cập nhật, xác nhận trước khi cài, tiến độ tải và thông báo lỗi. macOS cần đóng rồi mở lại app sau khi cài; trình cài Windows sẽ quản lý việc thoát và mở lại app. Quyền `updater:default` nằm trong `src-tauri/capabilities/desktop.json`.

Trước khi phát bản đầu cho người dùng, cấu hình `plugins.updater.endpoints` trong `src-tauri/tauri.conf.json` bằng URL HTTPS thật trả về `latest.json`. Chỉ `pubkey` được đưa vào cấu hình app. Giữ private key bên ngoài repository và sao lưu an toàn.

## Build bản có chữ ký

Trên macOS, dùng private key khớp với public key đã cấu hình:

```sh
export TAURI_SIGNING_PRIVATE_KEY="$HOME/.tauri/myapp.key"
# Nếu khóa có mật khẩu, truyền TAURI_SIGNING_PRIVATE_KEY_PASSWORD qua môi trường an toàn.
pnpm tauri build
```

Gói updater nằm trong `src-tauri/target/release/bundle/macos/`: `erp_land.app.tar.gz` và `erp_land.app.tar.gz.sig`. File `.dmg` dùng để cài lần đầu, không dùng làm URL gói updater.

Trên Windows, cài toolchain Tauri rồi chạy trong PowerShell:

```powershell
$env:TAURI_SIGNING_PRIVATE_KEY="C:\secure\myapp.key"
pnpm tauri build --bundles nsis
```

Gói updater là `.exe` và `.exe.sig` trong `src-tauri/target/release/bundle/nsis/`.

Chữ ký updater khác với Apple code signing/notarization hoặc Windows code signing. Cấu hình ký hệ điều hành riêng khi phân phối chính thức.

## Chuẩn bị metadata

Ví dụ dưới đây dùng URL minh họa; thay bằng nơi phát hành thật:

```sh
pnpm release:manifest \
  --base-url https://downloads.example.com/updates/0.1.0/ \
  --platform darwin-aarch64 \
  --artifact src-tauri/target/release/bundle/macos/erp_land.app.tar.gz \
  --notes "Bản đầu có chức năng cập nhật"
```

Lệnh đọc phiên bản từ cấu hình Tauri và nội dung `.sig`, rồi tạo `release/latest.json`. Nó không upload file. Chạy thêm lần nữa với `windows-x86_64` và đường dẫn `.exe` để thêm Windows vào cùng manifest. Với Mac Intel dùng `darwin-x86_64`; nếu build Universal, thêm hai khóa Mac trỏ đến cùng gói Universal.

Đặt `--output` nếu cần file khác. Các lần gộp phải cùng phiên bản và dùng đúng bộ artifact của phiên bản đó.

## Xuất bản và kiểm thử

1. Build và cài bản nền `0.1.0` đã có endpoint và giao diện updater.
2. Khi phát tính năng mới, tăng phiên bản đồng bộ trong `src-tauri/tauri.conf.json`, `src-tauri/Cargo.toml` và `package.json`, ví dụ `0.1.1`.
3. Build có chữ ký trên từng hệ điều hành; tạo manifest từ các artifact mới.
4. Upload artifact và `.sig` lên URL theo phiên bản trước. Kiểm tra tải được qua HTTPS, rồi mới đưa `latest.json` lên endpoint cố định. Không đưa private key lên server phát hành.
5. Mở app `0.1.0` đã cài, bấm **Kiểm tra cập nhật**, cài `0.1.1`, mở lại và xác nhận phiên bản cùng tính năng mới. Thử thêm mất mạng, hủy cập nhật và trường hợp đang dùng bản mới nhất.

Nếu dùng GitHub Releases, endpoint có thể là `https://github.com/OWNER/REPO/releases/latest/download/latest.json`. Upload artifact và manifest thành release assets. Các URL phải truy cập được từ máy người dùng; repository private cần thiết kế cơ chế xác thực riêng, không nhúng token GitHub vào app.
