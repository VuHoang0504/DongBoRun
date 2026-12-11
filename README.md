# 🌾 ĐỒNG BÒ RUSH (3D Endless Runner Game)

> Game chạy vô tận 3D mang đậm phong cách làng quê Việt Nam, được phát triển bằng React, Three.js, React Three Fiber và Vite.

---

## 📋 MỤC LỤC
1. [Yêu cầu công nghệ & Môi trường](#-yêu-cầu-công-nghệ--môi-trường)
2. [Công nghệ sử dụng (Tech Stack)](#-công-nghệ-sử-dụng-tech-stack)
3. [Tính năng nổi bật](#-tính-năng-nổi-bật)
4. [Hướng dẫn cài đặt & Chạy ứng dụng](#-hướng-dẫn-cài-đặt--chạy-ứng-dụng)
5. [Hướng dẫn điều khiển (Controls)](#-hướng-dẫn-điều-khiển-controls)
6. [Cấu trúc dự án](#-cấu-trúc-dự-án)
7. [Giấy phép (License)](#-giấy-phép-license)

---

## 💻 YÊU CẦU CÔNG NGHỆ & MÔI TRƯỜNG

Để chạy được dự án **Đồng Bò Rush** trên máy cục bộ (local machine), bạn cần chuẩn bị các công nghệ và công cụ sau:

### 1. Môi trường phần mềm (System Requirements)
- **Node.js**: Phiên bản **v18.0.0** trở lên (Khuyến nghị **v20.x LTS**).
  - *Kiểm tra bằng lệnh:* `node -v`
- **Package Manager**: **npm** (đi kèm Node.js v9+) hoặc `yarn` / `pnpm` / `bun`.
  - *Kiểm tra bằng lệnh:* `npm -v`
- **Trình duyệt Web (Web Browser)**: Trình duyệt hiện đại hỗ trợ **WebGL / WebGL2** & **Web Audio API** (như Google Chrome, Microsoft Edge, Mozilla Firefox, Brave, Safari).

### 2. Yêu cầu phần cứng tối thiểu (Hardware Requirements)
- **CPU**: Intel Core i3 / AMD Ryzen 3 trở lên.
- **RAM**: Tối thiểu 4 GB (Khuyến nghị 8 GB).
- **GPU**: Hỗ trợ tăng tốc phần cứng WebGL (Graphics Acceleration enabled trên browser).

---

## 🛠️ CÔNG NGHỆ SỬ DỤNG (TECH STACK)

Dự án ứng dụng các công nghệ Web & 3D hiện đại nhất:

- **Core & Build Tool**: [Vite 6](https://vitejs.dev/) + [React 18](https://react.dev/) + [TypeScript 5](https://www.typescriptlang.org/)
- **3D Graphics Engine**: 
  - [Three.js](https://threejs.org/) (v0.173) - Thư viện đồ họa 3D WebGL
  - [@react-three/fiber](https://r3f.docs.pmnd.rs/) (v8) - React renderer cho Three.js
  - [@react-three/drei](https://github.com/pmndrs/drei) (v9) - Bộ tiện ích hỗ trợ R3F (Loaders, Controls, Gizmos)
- **State Management**: [Zustand](https://zustand-demo.pmnd.rs/) (v5) - Quản lý trạng thái game tập trung & tối ưu re-render
- **UI & Styling**:
  - [Tailwind CSS](https://tailwindcss.com/) (v3) - Thiết kế giao diện HUD & Modal hiện đại
  - [Lucide React](https://lucide.dev/) - Bộ icon SVG chất lượng cao
  - [PostCSS](https://postcss.org/) & [Autoprefixer](https://github.com/postcss/autoprefixer)
- **Audio Engine**: Web Audio API (Tổng hợp âm thanh SFX tự động không phụ thuộc file media ngoài).

---

## ✨ TÍNH NĂNG NỔI BẬT

- 🧑‍🌾 **4 nhân vật chibi nông dân** (Tèo, Na, Bác Ba, Bà Tư) với nón lá, khăn rằn, đòn gánh và kỹ năng riêng; mở khóa bằng xu tích lũy.
- 🏃 **Hệ thống 3 làn đường (3-Lane Endless Track)**: Chuyển làn mượt mà với thuật toán nội suy `lerp`.
- 🐂 **Chướng ngại vật làng quê Việt Nam**: Đống rơm, xe bò, bò vàng, trâu đi ngang, cây tre ngả, cổng làng — sinh ngẫu nhiên theo ~14 pattern, khó dần theo quãng đường, luôn có lối thoát.
- 🌅 **Phong cảnh đổi theo chặng**: Ban mai → hoàng hôn → đêm trăng đom đóm; ruộng lúa đung đưa theo gió, nhà mái ngói, cây cau, bụi tre, ao sen, diều.
- ✖️ **Hệ số nhân điểm** (+1 mỗi 20 xu), **nhiệm vụ hằng ngày**, **cửa hàng nâng cấp vật phẩm**, **hồi sinh** và đếm ngược 3-2-1.
- ⚡ **Vật phẩm Power-ups đặc trưng**:
  - 🛡️ **Bánh Chưng**: Shield lá dong bảo vệ khỏi 1 lần va chạm.
  - 🧲 **Nón Lá**: Nam châm tự động hút Coin xung quanh.
  - ☕ **Cà Phê Sữa Đá**: Nitro Boost bứt tốc cực đại và bất tử tạm thời.
- 🪙 **Thu thập Coin & Tăng tốc**: Tốc độ game tăng dần theo đường đi và số lượng Coin thu thập.
- 🎨 **Giao diện Trống Đồng Đông Sơn**: HUD, Menu Bắt Đầu, Tạm Dừng & Màn hình Game Over mang đậm bản sắc Việt.
- 📱 **Hỗ trợ Đa nền tảng**: Tương thích mượt mà cả Bàn phím PC và Vuốt cảm ứng (Mobile Touch Controls).
- 🏆 **High Score Persistence**: Lưu giữ kỷ lục điểm số tự động vào `LocalStorage`.

---

## 🚀 HƯỚNG DẪN CÀI ĐẶT & CHẠY ỨNG DỤNG

### Bước 1: Clone kho chứa mã nguồn (Repository)
```bash
git clone https://github.com/VuHoang0504/DongBoRun.git
cd DongBoRun
```

### Bước 2: Cài đặt các gói phụ thuộc (Dependencies)
```bash
npm install
```

### Bước 3: Chạy ứng dụng ở chế độ Phát triển (Development Mode)
```bash
npm run dev
```
Sau khi chạy lệnh trên, mở trình duyệt và truy cập địa chỉ địa phương: `http://localhost:5173`

### Bước 4: Đóng gói bản Production (Build Project)
```bash
npm run build
```
Sản phẩm đóng gói sẽ nằm trong thư mục `dist/`, sẵn sàng để deploy lên Vercel, Netlify hoặc GitHub Pages.

---

## 🎮 HƯỚNG DẪN ĐIỀU KHIỂN (CONTROLS)

| Hành động | Phím PC | Thao tác Mobile |
| :--- | :--- | :--- |
| **Sang trái** | `A` hoặc `Mũi tên Trái` ($\leftarrow$) | Vuốt màn hình sang **Trái** |
| **Sang phải** | `D` hoặc `Mũi tên Phải` ($\rightarrow$) | Vuốt màn hình sang **Phải** |
| **Nhảy lên** | `Space` hoặc `Mũi tên Lên` ($\uparrow$) | Vuốt màn hình lên **Trên** |
| **Trượt xuống** | `S` hoặc `Mũi tên Xuống` ($\downarrow$) | Vuốt màn hình xuống **Dưới** |
| **Tạm dừng** | Phím `ESC` hoặc nút Pause UI | Nhấn biểu tượng ⏸️ trên góc màn hình |

---

## 📁 CẤU TRÚC DỰ ÁN

```text
DB run/
├── docs/                      # Kế hoạch & Tài liệu phát triển (PLAN.md)
├── public/                    # Tài nguyên tĩnh (Favicon, 3D Models, Textures)
├── src/
│   ├── components/
│   │   ├── 3d/                # Các Component 3D React Three Fiber
│   │   │   ├── CoinMesh.tsx
│   │   │   ├── CowMesh.tsx
│   │   │   ├── GameCanvas.tsx
│   │   │   ├── GateMesh.tsx
│   │   │   ├── HaystackMesh.tsx
│   │   │   ├── LightingEnvironment.tsx
│   │   │   ├── PlayerCharacter.tsx
│   │   │   └── TrackSegmentManager.tsx
│   │   └── ui/                # Các Giao diện HUD & Modal Overlays (React)
│   │       ├── GameOverModal.tsx
│   │       ├── HUD.tsx
│   │       ├── PauseModal.tsx
│   │       └── StartScreen.tsx
│   ├── hooks/                 # Custom Hooks (useControls, useAudio)
│   │   └── useControls.ts
│   ├── store/                 # Zustand Store quản lý State game
│   │   └── useGameStore.ts
│   ├── utils/                 # Thuật toán va chạm, SFX Synthesizer
│   │   ├── collisionUtils.ts
│   │   └── soundEffects.ts
│   ├── App.tsx                # Main App Component
│   ├── main.tsx               # Entry point React
│   └── index.css              # Global CSS & Tailwind configuration
├── package.json               # Định nghĩa các package & npm scripts
├── tailwind.config.js         # Cấu hình Tailwind CSS
├── tsconfig.json              # Cấu hình TypeScript
└── vite.config.ts             # Cấu hình Vite bundler
```

---

## 📜 GIẤY PHÉP (LICENSE)

Dự án được bảo hộ và phân phối dưới bản quyền **MIT License**. Bạn có thể tự do nghiên cứu, chỉnh sửa và phát triển thêm.

---
*Chúc bạn có những phút giây giải trí vui vẻ cùng Đồng Bò Rush!* 🌾🐮🎮
