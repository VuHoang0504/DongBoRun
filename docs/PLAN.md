# PLAN - Kế Hoạch Triển Khai "Đồng Bò Rush"

> **Dự án**: Đồng Bò Rush (3D Endless Runner Game)  
> **Phương pháp**: Chia nhỏ Task cụ thể theo 5 Phase phát triển cuốn chiếu (Iterative Development)  
> **Thư mục lưu trữ**: `docs/PLAN.md`  

---

## 📌 Tổng quan các Phase Triển khai

```mermaid
gantt
    title Tiến Độ Triển Khai Đồng Bò Rush
    dateFormat  YYYY-MM-DD
    section Phase 1: Setup & R3F Base
    Khởi tạo Dự án Vite & Canvas R3F         :done, p1_1, 2026-08-26, 1d
    Zustand Store & Baseline Scene            :done, p1_2, after p1_1, 1d
    section Phase 2: Lane & Physics
    Player Character & Controls Hook          :active, p2_1, after p1_2, 2d
    Jump/Slide Physics & Lane Lerp            :active, p2_2, after p2_1, 1d
    section Phase 3: Track & Spawner
    Track Chunk Recycling System              :p3_1, after p2_2, 2d
    Obstacles & Coin Spawner Engine           :p3_2, after p3_1, 2d
    section Phase 4: Power-ups & Collision
    AABB Collision Engine                     :p4_1, after p3_2, 1d
    Power-ups (Bánh Chưng, Nón Lá, Cà Phê)    :p4_2, after p4_1, 2d
    Sketchfab GLTF Model Integration          :p4_3, after p4_2, 1d
    section Phase 5: UI, Sound & Polish
    UI Overlay Trống Đồng & HUD               :p5_1, after p4_3, 2d
    Web Audio SFX & Folk BGM                  :p5_2, after p5_1, 1d
    Tối ưu 60 FPS & LocalStorage             :p5_3, after p5_2, 1d
```

---

## 🛠️ Phase 1: Khởi tạo Dự án & Khung Canvas 3D (Core Engine Base)

### 🎯 Mục tiêu Phase 1
Dựng bộ khung ứng dụng Vite + React + TypeScript + React Three Fiber + Zustand với cấu trúc thư mục sạch sẽ, render được môi trường 3D cơ bản (Camera, Ánh sáng, Mặt đất).

### 📋 Danh sách Task Phase 1

- [x] **Task 1.1: Khởi tạo Project Vite & Cài đặt Dependencies**
  - Khởi tạo app Vite React TypeScript: `npx -y create-vite@latest ./ --template react-ts`.
  - Cài đặt các package bắt buộc:
    `npm install three @react-three/fiber @react-three/drei zustand lucide-react clsx tailwindcss postcss autoprefixer`.
  - Config TailwindCSS với màu sắc chủ đạo đồng quê Việt Nam (Vàng lúa, Nâu đất, Xanh tre).

- [x] **Task 1.2: Thiết lập Cấu trúc Thư mục Chuẩn**
  ```text
  src/
  ├── assets/            # Models GLTF, Images, Sounds
  ├── components/
  │   ├── 3d/            # React Three Fiber Components
  │   └── ui/            # React HUD Overlay Components
  ├── hooks/             # Custom Hooks (useControls, useAudio)
  ├── store/             # Zustand Game Store
  ├── utils/             # Math Helpers, Collision Logic
  └── App.tsx
  ```

- [x] **Task 1.3: Tạo Zustand Game Store (`src/store/useGameStore.ts`)**
  - Định nghĩa các state: `gameState` (`MENU`, `PLAYING`, `PAUSED`, `GAMEOVER`), `score`, `highScore`, `coins`, `distance`, `speed`.
  - Định nghĩa các action: `startGame()`, `pauseGame()`, `gameOver()`, `addCoin()`, `updateDistance(delta)`.

- [x] **Task 1.4: Dựng Game Canvas & Lighting (`src/components/3d/GameCanvas.tsx`)**
  - Tạo `Canvas` của R3F với camera góc nhìn phía sau nhân vật (`position: [0, 4, -8]`, `fov: 60`).
  - Tạo `LightingEnvironment.tsx` gồm `directionalLight` (Ánh sáng mặt trời chiếu nghiêng tạo bóng), `ambientLight` tươi sáng, và `fog` sương mù nhạt ở chân trời.

---

## 🏃 Phase 2: Nhân vật Player, Hệ thống 3 Làn đường & Physics

### 🎯 Mục tiêu Phase 2
Tạo nhân vật 3D, xử lý lắng nghe phím bấm/vuốt cảm ứng và điều khiển nhân vật di chuyển mượt mà trên 3 làn đường (Trái, Giữa, Phải) kèm kỹ năng Nhảy (Jump) và Trượt (Slide).

### 📋 Danh sách Task Phase 2

- [x] **Task 2.1: Thiết kế Player Mesh Fallback (`src/components/3d/PlayerCharacter.tsx`)**
  - Dựng Procedural Mesh đại diện cho chú bé Tèo: Nón lá (Cone yellow), Đầu (Sphere), Ánh bà ba (Box brown), Quần đen.
  - Thiết lập ObjectRef để thao tác mượt mà trong vòng lặp `useFrame`.

- [x] **Task 2.2: Xây dựng Hook Điều khiển (`src/hooks/useControls.ts`)**
  - Lắng nghe sự kiện bàn phím: `KeyA` / `ArrowLeft`, `KeyD` / `ArrowRight`, `Space` / `ArrowUp`, `KeyS` / `ArrowDown`.
  - Lắng nghe sự kiện Vuốt màn hình cảm ứng Mobile (`touchstart`, `touchend`).
  - Trả về các trigger chuyển làn và hành động nhảy/trượt.

- [x] **Task 2.3: Xử lý Chuyển làn Nội suy (Smooth Lane Switching Engine)**
  - Cấu hình 3 lane: $X \in \{-2.5, 0.0, 2.5\}$.
  - Trong `useFrame`: Sử dụng `THREE.MathUtils.lerp` để dịch chuyển $X$ của Player tới $X_{\text{target}}$ với tốc độ nội suy $15 \times \text{delta}$.

- [x] **Task 2.4: Động lực học Nhảy (Jump) & Trượt (Slide)**
  - Quỹ đạo nhảy hình Parabol: $Y = \sin(\text{progress} \times \pi) \times 2.8$.
  - Hành động trượt (Slide): Tạm thời thu nhỏ chiều cao Mesh (Scale Y từ `1.0` xuống `0.5`) và hạ thấp trọng tâm trong $0.8$ giây.

---

## 🛣️ Phase 3: Đường đê Vô tận & Hệ thống Obstacles / Coin Spawner

### 🎯 Mục tiêu Phase 3
Xây dựng dải đường làng vô tận bằng kỹ thuật Chunk Recycling. Tạo các chướng ngại vật (Đống rơm, Trâu bò) và hàng đống Coin xoay vàng rực rỡ rải rác trên đường.

### 📋 Danh sách Task Phase 3

- [x] **Task 3.1: Chunk Pooling Engine (`src/components/3d/TrackSegmentManager.tsx`)**
  - Khởi tạo mảng 6 `TrackChunk` xếp nối tiếp nhau trên trục $Z$.
  - Trong `useFrame`: Di chuyển toàn bộ Chunk về phía $-Z$ theo tốc độ `speed`.
  - Khi Chunk đi vượt quá camera ($Z < -30\text{m}$), dịch chuyển Chunk đó lên đầu hàng ($Z + 180\text{m}$) và tráo ngẫu nhiên vị trí vật cản.

- [x] **Task 3.2: Dựng các Chướng ngại vật Làng quê (Obstacle Components)**
  - `HaystackMesh.tsx`: Đống rơm vàng (Cylinder/Cone).
  - `CowMesh.tsx`: Con bò/trâu (Low-poly Composite Box + sừng).
  - `GateMesh.tsx`: Cổng làng/Cây tre ngả ngang đòi hỏi cúi trượt.

- [x] **Task 3.3: Hệ thống Coin & Hiệu ứng Xoay 360 độ (`src/components/3d/CoinMesh.tsx`)**
  - Tạo Coin dạng Cylinder mạ vàng xoay liên tục quanh trục Y trong `useFrame`.
  - Tạo thuật toán sinh đường coin: Chuỗi 5 coin thẳng hàng hoặc đường cong chuyển làn.

- [x] **Task 3.4: Cơ chế Tăng tốc theo Coin & Điểm số (Speed Scaling Engine)**
  - Áp dụng công thức tăng tốc: $V = \min(45, 15 + 0.5 \times \frac{D}{100} + 0.8 \times \frac{C}{10})$.
  - Cập nhật điểm số real-time dựa trên khoảng cách và hệ số nhân $Multiplier$.

---

## ⚡ Phase 4: Hệ thống Power-ups, Collision Detection & Sketchfab Models

### 🎯 Mục tiêu Phase 4
Tích hợp thuật toán phát hiện va chạm chính xác, thêm 3 vật phẩm Power-up (Bánh Chưng, Nón Lá, Cà Phê Sữa Đá) và tích hợp loader 3D từ Sketchfab.

### 📋 Danh sách Task Phase 4

- [x] **Task 4.1: Viết Engine Phát hiện Va chạm (`src/utils/collisionUtils.ts`)**
  - Viết hàm `checkAABBCollision(player, obstacle)` tính toán khoảng cách hình hộp 3D.
  - Viết hàm `checkSphereCollision(player, coin)` để thu thập coin khi tới gần.

- [x] **Task 4.2: Phát triển 3 Vật phẩm Power-up Việt Nam**
  - **Bánh Chưng (Shield)**: Tạo vòng tròn lá dong xanh bảo vệ xung quanh player. Bật `activeShield = true`.
  - **Nón Lá (Magnet)**: Khi kích hoạt, trong `useFrame` nếu Coin cách Player < 8m thì Coin tự hút về phía Player.
  - **Cà Phê Sữa Đá (Nitro Boost)**: Nhân vật phóng với tốc độ Nitro, bất tử không sợ va chạm trong 5s.

- [x] **Task 4.3: Xử lý Tải 3D Model Sketchfab (`src/components/3d/SketchfabModelLoader.tsx`)**
  - Tích hợp `@react-three/drei` `useGLTF` để load các model 3D GLTF từ thư mục `public/assets/models/`.
  - Thêm cơ chế `React.Suspense` với Fallback Component: Nếu GLTF chưa tải xong, lập tức render Procedural R3F Mesh để game không bao giờ bị đứng màn hình.

---

## 🎨 Phase 5: Giao diện UI/UX Trống Đồng, Sound SFX & Tối ưu 60 FPS

### 🎯 Mục tiêu Phase 5
Bao bọc lớp UI đậm chất Việt Nam (Màn hình Bắt đầu, HUD, Game Over, Pause Modal), tích hợp nhạc nền dân gian remix, âm thanh Web Audio SFX và tối ưu hiệu năng đạt 60 FPS mượt mà.

### 📋 Danh sách Task Phase 5

- [x] **Task 5.1: Giao diện UI Overlay Chuyên nghiệp (`src/components/ui/`)**
  - `StartScreen.tsx`: Logo "ĐỒNG BÒ RUSH", họa tiết Trống Đồng Đông Sơn, nút "CHẠY NGAY" animation pulse.
  - `HUD.tsx`: Hiển thị Score, Coins, Distance, Multiplier, và thanh đếm ngược đếm đếm thời gian Power-up.
  - `GameOverModal.tsx`: Bảng tổng kết điểm, hiển thị High Score, Nút "Chạy lại".
  - `PauseModal.tsx`: Menu tạm dừng cuộc chơi.

- [x] **Task 5.2: Hệ thống Âm thanh Web Audio API & Folk BGM (`src/utils/soundEffects.ts`)**
  - Tạo Web Audio Synthesizer phát tiếng Coin "Ting ting", tiếng Nhảy "Vút", tiếng Bò "Úm bòoo".
  - Nhạc nền (BGM): Nhạc EDM dân gian Việt Nam phát lặp mượt mà.

- [x] **Task 5.3: Lưu trữ High Score & LocalStorage Persistence**
  - Tự động kiểm tra và lưu `highScore` mới vào `localStorage.getItem('dong_bo_rush_highscore')`.

- [x] **Task 5.4: Kiểm thử Hiệu năng & Đáp ứng Màn hình Mobile (Performance Audit)**
  - Tối ưu `instancedMesh` cho cây cối và coin.
  - Kiểm tra FPS bằng `stats-gl` đảm bảo ổn định 60 FPS.
  - Hỗ trợ full screen responsive trên mọi kích thước màn hình.

---
*Kế hoạch PLAN.md đã hoàn thành và sẵn sàng thực thi từng Task.*
