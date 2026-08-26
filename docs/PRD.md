# PRD - Đồng Bò Rush (Vietnamese Endless Runner)

> **Dự án**: Đồng Bò Rush - Game 3D Endless Runner Đậm Bản Sắc Việt Nam  
> **Phiên bản**: 1.0.0  
> **Ngày tạo**: 25/08/2026  
> **Công nghệ cốt lõi**: Vite, React, React Three Fiber (R3F), Drei, Three.js, Sketchfab 3D GLTF Assets  

---

## 1. Mục tiêu & Tầm nhìn Dự án (Vision & Objectives)

### 1.1 Tầm nhìn (Vision)
**"Đồng Bò Rush"** là tựa game 3D Endless Runner trên trình duyệt web mang đậm phong cách văn hóa truyền thống đồng quê Việt Nam. Game lấy cảm hứng từ lối chơi huyền thoại của *Subway Surfers*, chuyển thể khung cảnh thành cánh đồng lúa chín vàng, đường làng đất đỏ, rặng tre xanh, đống rơm và những chú trâu/bò thong dong. Game kết hợp hình ảnh đồ họa 3D hiện đại sinh động với âm thanh dân gian remix energetic.

### 1.2 Mục tiêu chính (Primary Goals)
- **Trải nghiệm mượt mà**: Chạy trên trình duyệt Web (Desktop & Mobile) đạt chuẩn **60 FPS** nhờ tối ưu kiến trúc React Three Fiber + Three.js.
- **Bản sắc Việt**: Tái hiện sinh động 100% hình ảnh làng quê Việt Nam (Áo bà ba, nón lá, bánh chưng, cà phê sữa đá, cầu khỉ, trâu bò).
- **Cơ chế thu thập & tăng tốc hấp dẫn**: Càng ăn nhiều Coin (Đồng xu vàng) và chạy xa, tốc độ di chuyển và hệ số nhân điểm (Score Multiplier) càng tăng, đòi hỏi phản xạ cao dần.
- **Hệ thống Asset linh hoạt**: Tích hợp model 3D GLTF từ **Sketchfab** kết hợp cơ chế **Procedural R3F Geometry Fallback** giúp game tải cực nhanh và không bao giờ lỗi kể cả khi thiếu file asset.

---

## 2. Đối tượng Người chơi & Nền tảng (Target Audience & Platforms)

### 2.1 Đối tượng (Target Audience)
- Người chơi casual thích thể loại Endless Runner (Subway Surfers, Temple Run).
- Game thủ Việt Nam yêu thích văn hóa dân gian, hài hước, gần gũi.
- Người dùng chơi game nhanh trên Web không cần cài đặt nặng.

### 2.2 Nền tảng hỗ trợ (Supported Platforms)
- **Web Browser**: Google Chrome, Mozilla Firefox, Apple Safari, Microsoft Edge.
- **Thiết bị**:
  - **Desktop/Laptop**: Điều khiển qua bàn phím (`A/D`, `Mũi tên`, `Space`, `Down/S`).
  - **Mobile/Tablet**: Điều khiển qua thao tác vuốt (Touch Swipe: Trai/Phai, Vuốt lên Nhảy, Vuốt xuống Trượt).

---

## 3. Cốt truyện & Chủ đề (Theme & Lore)

### 3.1 Cốt truyện (Lore)
Một buổi chiều hè tại làng quê Việt Nam, chú bé chăn trâu tên **Tèo** đang nằm thiu thiu ngủ trên chõng tre thì chú Trâu Đốm quậy phá làm đổ hũ mật ong. Đàn ong đuổi theo làm chú Trâu giật mình chồm lên chạy thục mạng. Tèo tay cầm roi mây, đội nón lá, mặc áo bà ba vội vã bật dậy chạy rượt theo đuổi đàn trâu bò vượt qua mọi chướng ngại vật làng quê để gom lại đàn trâu và thu thập các đồng xu vàng may mắn rơi rải dọc đường làng!

### 3.2 Bối cảnh & Nghệ thuật (Art Style)
- **Phong cách**: Low-poly 3D sinh động, màu sắc tươi sáng rực rỡ (vàng của lúa chín, xanh của rặng tre, nâu ngói gạch của làng quê).
- **Môi trường**: 3 làn đường (Lanes) đất mịn chạy qua cánh đồng lúa, đống rơm vàng, chõng tre, cầu khỉ bắc qua ao làng, rặng tre rì rào.

---

## 4. Chi tiết Cơ chế Gameplay (Gameplay Mechanics)

### 4.1 Hệ thống Đường chạy (3-Lane Track System)
- Đường chạy được chia làm **3 làn** (Left, Center, Right).
- Người chơi có thể chuyển làn mượt mà (Smooth Lane Switching) giữa 3 làn đường.
- Khoảng cách giữa các làn: `X = -2.5` (Làn trái), `X = 0` (Làn giữa), `X = 2.5` (Làn phải).

### 4.2 Bộ kỹ năng Nhân vật (Player Controls & Actions)

| Thao tác Desktop | Thao tác Mobile | Hành động (Action) | Mô tả |
| :--- | :--- | :--- | :--- |
| `A` / `Mũi tên trái` | Swipe Left | Sang làn trái | Chuyển nhân vật sang làn bên trái |
| `D` / `Mũi tên phải` | Swipe Right | Sang làn phải | Chuyển nhân vật sang làn bên phải |
| `Space` / `Mũi tên lên` | Swipe Up | Nhảy (Jump) | Nhảy lên không trung né vật cản thấp (Đống rơm nhỏ, xe rùa) |
| `S` / `Mũi tên xuống` | Swipe Down | Trượt/Cúi (Slide) | Trượt người né vật cản cao (Cây tre ngả, cổng chào) |

### 4.3 Danh sách Chướng ngại vật (Obstacles)

1. **Đống rơm vàng (Haystack)**: Chướng ngại vật thấp $\rightarrow$ Cần **Nhảy** qua hoặc chuyển làn.
2. **Con Bò / Con Trâu (Cow/Buffalo)**:
   - *Bò tĩnh*: Đứng yên trên 1 làn $\rightarrow$ Chuyển làn để né.
   - *Trâu di chuyển*: Đi ngang qua các làn $\rightarrow$ Cần quan sát nhịp di chuyển để né.
3. **Xe Rùa / Xe Bò (Wheelbarrow)**: Chướng ngại vật trung bình $\rightarrow$ Cần **Nhảy** hoặc chuyển làn.
4. **Cây tre ngả / Cổng làng (Leaning Bamboo/Village Gate)**: Chướng ngại vật cao $\rightarrow$ Cần **Trượt (Slide)** bên dưới hoặc chuyển làn.
5. **Chõng tre / Cầu khỉ (Bamboo Bridge)**: Đoạn đường đặc biệt đòi hỏi canh thời gian chuyển làn chính xác.

### 4.4 Vật phẩm Thu thập & Power-ups (Collectibles & Power-ups)

#### A. Coin (Đồng Xu Vàng)
- Rải rác dọc theo 3 làn đường (dạng chuỗi thẳng hoặc đường cong vòng).
- Thu thập Coin tăng điểm và **kích hoạt cơ chế tăng tốc độ**.

#### B. Power-ups Đậm Chất Việt Nam

```mermaid
graph TD
    A[Vật phẩm Power-up] --> B[Bánh Chưng - Shield]
    A --> C[Nón Lá Nam Bộ - Magnet]
    A --> D[Cà Phê Sữa Đá - Nitro Speed]
    
    B --> B1[Tạo khiên bảo vệ 1 lần đâm vật cản mà không thua]
    C --> C1[Hút toàn bộ Coin ở cả 3 lane về phía nhân vật trong 8s]
    D --> D1[Tăng tốc Nitro cực đại 5s - Bất tử húc văng mọi vật cản]
```

1. **Bánh Chưng (Khiên Bảo Vệ - Shield)**:
   - Hiệu ứng: Bao bọc nhân vật bằng một lớp hào quang lá dong xanh.
   - Chức năng: Miễn nhiễm 1 lần va chạm với chướng ngại vật (Khiên vỡ, game tiếp tục). Thời gian tồn tại: 10 giây hoặc cho đến khi bị đâm.
2. **Nón Lá Nam Bộ (Nam Thỏi Hút Coin - Magnet)**:
   - Hiệu ứng: Nón lá phát sáng trên đầu nhân vật.
   - Chức năng: Tự động hút toàn bộ Coin trên cả 3 làn đường về phía nhân vật trong **8 giây**.
3. **Cà Phê Sữa Đá (Nitro Phóng Nhanh - Super Coffee Boost)**:
   - Hiệu ứng: Nhân vật phát sáng hiệu ứng bọt cà phê & tia lửa, tốc độ tăng gấp 2 lần, bay là là mặt đất.
   - Chức năng: **Bất tử** húc văng mọi chướng ngại vật trong **5 giây** và tự động ăn Coin.

---

## 5. Cơ chế Tăng tốc độ & Hệ số Điểm (Speed Scaling & Scoring Mechanics)

### 5.1 Công thức Tăng tốc độ (Speed Scaling Formula)
Tốc độ di chuyển ban đầu $V_0 = 15 \text{ m/s}$. Tốc độ tăng dựa trên cả **khoảng cách chạy ($D$)** và **số Coin thu thập ($C$)**:

$$V(D, C) = \min \left( V_{\text{max}}, V_0 + \alpha \cdot \left(\frac{D}{100}\right) + \beta \cdot \left(\frac{C}{10}\right) \right)$$

*Trong đó:*
- $V_{\text{max}} = 45 \text{ m/s}$ (Tốc độ tối đa giới hạn để đảm bảo khả năng phản xạ).
- $\alpha = 0.5$ (Hệ số tăng theo mỗi 100m chạy).
- $\beta = 0.8$ (Hệ số thưởng tốc độ theo mỗi 10 Coin nhặt được).

### 5.2 Công thức Tính điểm (Scoring Formula)
Điểm số tổng cộng ($Score$) tính theo thời gian thực:

$$Score = \lfloor D \times Multiplier \rfloor + (C \times 50)$$

$$Multiplier = 1 + \lfloor \frac{C}{20} \rfloor$$

- Cứ nhặt mỗi **20 Coin**, hệ số nhân điểm ($Multiplier$) tăng thêm **1x** (Ví dụ: 20 Coins $\rightarrow$ 2x, 40 Coins $\rightarrow$ 3x).

---

## 6. Giao diện Người dùng (UI/UX Design)

### 6.1 Yêu cầu Thẩm mỹ (Aesthetic Requirements)
- **Họa tiết chủ đạo**: Họa tiết Trống Đồng Đông Sơn, khung hoa văn tre trúc, gam màu ấm cúng tươi sáng (Vàng kim, Đỏ son, Xanh lá dong).
- **Typography**: Google Fonts ("Outfit" hoặc "Be Vietnam Pro") hiện đại, nét đậm dễ đọc.

### 6.2 Các Màn hình chính (Screen Flow)

```mermaid
stateDiagram-v2
    [*] --> StartMenu
    StartMenu --> Playing : Click "CHẠY NGAY" / Space
    Playing --> PauseMenu : Press ESC / P
    PauseMenu --> Playing : Click "Tiếp tục"
    PauseMenu --> StartMenu : Click "Về trang chủ"
    Playing --> GameOver : Collision (no shield)
    GameOver --> Playing : Click "Chạy lại" / Space
    GameOver --> StartMenu : Click "Trang chủ"
```

1. **Màn hình Bắt đầu (Start Menu)**:
   - Banner tiêu đề "ĐỒNG BÒ RUSH" với họa tiết Trống Đồng.
   - Nút "CHẠY NGAY" nổi bật có hiệu ứng Pulse animation.
   - Bảng High Score (Kỷ lục), Nút Bật/Tắt Âm thanh, Hướng dẫn phím bấm (`A/D/Space/S`).
2. **Giao diện Trong Game (In-Game HUD)**:
   - Góc trên bên trái: Điểm số ($Score$), Quãng đường ($Meters$).
   - Góc trên bên phải: Số Coin nhặt được, Hệ số nhân ($Multiplier$).
   - Góc dưới: Thanh đếm ngược thời gian Power-up (Bánh chưng / Nón lá / Cà phê sữa).
3. **Màn hình Kết thúc (Game Over Modal)**:
   - Hiển thị Điểm số lượt chơi, Số Coin thu thập được, Điểm Kỷ Lục (High Score).
   - Nút "CHẠY LẠI" (Play Again) & Nút "CHIA SẺ" (Share Score).

---

## 7. Âm thanh & Hiệu ứng (Audio & SFX)

- **Nhạc nền (BGM)**: Đàn bầu & Sáo trúc kết hợp Beat EDM/House sôi động dân gian remix.
- **Hiệu ứng Âm thanh (SFX)**:
  - Nhảy: Tiếng "Húp!" / Tiếng vút gió.
  - Thu thập Coin: Tiếng "Ting ting" ngân vang thanh thoát.
  - Nhặt Power-up: Tiếng quạt chà / hiệu ứng ma thuật vui nhộn.
  - Va chạm vật cản: Tiếng "Úm bòoo!" của chú bò hoặc tiếng đống rơm sạt lở.

---

## 8. Yêu cầu Phi chức năng (Non-Functional Requirements)

1. **Hiệu năng**: Duy trì tốc độ khung hình 60 FPS trên màn hình FullHD (1080p).
2. **Thời gian Tải (Load Time)**: Initial load < 3 giây nhờ cơ chế Lazy Loading & Procedural Geometry fallback.
3. **Lưu trữ cục bộ**: Tự động lưu High Score và tổng số Coin vào `localStorage`.
4. **Đáp ứng (Responsiveness)**: Co giãn tỉ lệ canvas 3D theo đúng Aspect Ratio màn hình (Desktop & Mobile).

---
*PRD đã hoàn tất và sẵn sàng làm căn cứ thiết kế Kiến trúc Kỹ thuật (TECH_ARCHITECTURE.md).*
