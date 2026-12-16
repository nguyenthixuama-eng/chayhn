CHẠY PHỐ HÀ NỘI

ĐỂ CÀI ĐƯỢC RA MÀN HÌNH CHÍNH, GAME PHẢI CHẠY TỪ ĐỊA CHỈ WEB RIÊNG (https).
Mở index.html trực tiếp từ máy, hoặc xem trong khung claude.ai, thì chỉ chơi
được, không cài được và không lưu ngoại tuyến.

Cách nhanh nhất: giải nén, vào https://app.netlify.com/drop rồi kéo cả thư mục
chay-pho-ha-noi-web vào. Có thể dùng Vercel hoặc GitHub Pages thay thế.

Trên điện thoại, mở địa chỉ vừa nhận:
- Android (Chrome): bấm "Thêm vào màn hình chính" trong game, rồi "Cài đặt".
- iPhone, iPad (Safari): nút Chia sẻ > "Thêm vào MH chính" > "Thêm".
- Đang mở trong Threads, Facebook, Zalo: chọn "Mở bằng Safari/Chrome" trước.

Sau lần mở đầu tiên có mạng, game chơi được khi mất mạng.
Khi sửa game, tải lại toàn bộ thư mục; người chơi nhận bản mới ở lần mở có mạng.

Chỉnh luật: đầu tệp game.js có GOAL, EDGE_START, EDGE_END.

ICON KHÔNG HIỆN (chỉ thấy chữ "C")? Kiểm tra trên điện thoại, mở các địa chỉ sau, phải thấy ảnh logo:
  <địa-chỉ-game>/apple-touch-icon.png
  <địa-chỉ-game>/icons/icon-512.png
Nếu báo 404, tệp chưa được tải lên. Sau khi sửa: xóa icon cũ trên màn hình chính,
đóng hết tab Safari, mở lại game rồi thêm lần nữa (iPhone ghi nhớ icon lúc thêm).
