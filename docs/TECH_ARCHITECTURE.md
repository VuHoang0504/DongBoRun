# TECH ARCHITECTURE - Đồng Bò Rush

> **Dự án**: Đồng Bò Rush  
> **Kiến trúc**: React 18 + React Three Fiber (R3F) + Three.js + Zustand  
> **Mục tiêu**: Đạt 60 FPS, 0 Lag, Tải nhanh < 3s, Kiến trúc Component hóa modul dễ mở rộng  

---

## 1. Tổng quan Stack Công nghệ (Tech Stack Overview)

```mermaid
graph TD
    A[User Browser Desktop / Mobile] --> B[Vite + React 18 Application]
    B --> C[UI Layer - HTML/TailwindCSS & Lucide Icons]
    B --> D[3D Canvas Layer - React Three Fiber & Three.js]
    D --> E[R3F Drei Helpers - useGLTF, Text, OrbitControls]
    D --> F[3D Asset Pipeline - Sketchfab GLTF + R3F Procedural Fallback]
    B --> G[State Management - Zustand]
    B --> H[Audio Layer - Web Audio API Synthesizer & Sound Effects]
    G --> I[Persistence - LocalStorage HighScores & Settings]
```

### Chi tiết các Thư viện Core

| Công nghệ / Package | Phiên bản | Vai trò & Lý do lựa chọn |
| :--- | :--- | :--- |
| **React 18** | `^18.2.0` | Quản lý UI, State & Vòng đời Component |
| **Vite** | `^5.0.0` | Bundler tốc độ cao, HMR cực nhanh |
| **TypeScript** | `^5.2.0` | Định kiểu an toàn cho Vector3, Game State, Asset Configs |
| **Three.js** | `^0.160.0` | Core 3D Rendering Engine |
| **@react-three/fiber** | `^8.15.0` | React wrapper cho Three.js, tự động tối ưu R3F render loop |
| **@react-three/drei** | `^9.95.0` | Loader `useGLTF`, Preload assets, Shadows, Environment lights |
| **Zustand** | `^4.5.0` | State management siêu nhẹ (không re-render thừa cho 60FPS loop) |
| **TailwindCSS** | `^3.4.0` | Styling UI overlay chuyên nghiệp, responsive |

---

## 2. Kiến trúc Component R3F (Component Hierarchy)

```mermaid
graph TD
    App[App.tsx] --> UIOverlay[UIOverlay.tsx]
    App --> CanvasContainer[GameCanvas.tsx]
    
    UIOverlay --> StartScreen[StartScreen.tsx]
    UIOverlay --> HUD[HUD.tsx]
    UIOverlay --> PauseModal[PauseModal.tsx]
    UIOverlay --> GameOverModal[GameOverModal.tsx]
    
    CanvasContainer --> Scene[GameScene.tsx]
    
    Scene --> Lighting[LightingEnvironment.tsx]
    Scene --> CameraController[CameraController.tsx]
    Scene --> Player[PlayerCharacter.tsx]
    Scene --> TrackManager[TrackSegmentManager.tsx]
    Scene --> ParticleEffects[ParticleEffects.tsx]
    
    Player --> PlayerMesh[PlayerGLTFOrFallback.tsx]
    TrackManager --> TrackChunk[TrackChunk.tsx]
    TrackChunk --> ObstacleSpawner[ObstacleSpawner.tsx]
    TrackChunk --> CoinSpawner[CoinSpawner.tsx]
    TrackChunk --> PowerupSpawner[PowerupSpawner.tsx]
    
    ObstacleSpawner --> Haystack[HaystackMesh.tsx]
    ObstacleSpawner --> Cow[CowMesh.tsx]
    ObstacleSpawner --> Gate[GateMesh.tsx]
    
    CoinSpawner --> CoinMesh[CoinGLTFOrFallback.tsx]
    PowerupSpawner --> BanhChung[BanhChungMesh.tsx]
    PowerupSpawner --> NonLa[NonLaMesh.tsx]
    PowerupSpawner --> CaPhe[CaPheMesh.tsx]
```

---

## 3. Hệ thống Game Loop & Toán học Vận hành (Game Loop & Math Engine)

### 3.1 Trục Tọa độ & Hệ Làn đường (Coordinate System & Lanes)
- **Trục X (Ngang)**: 3 Làn đường (`-2.5`, `0.0`, `2.5`).
- **Trục Y (Cao)**: Mặt đất $Y = 0$. Nhảy nhảy đạt đỉnh $Y_{\text{max}} = 2.8$. Trượt cúi giảm chiều cao $Y = -0.5$.
- **Trục Z (Sâu)**: Nhân vật cố định vị trí quan sát tại $Z = 0$. Đường đê và vật cản di chuyển từ $+Z$ (xa khơi) về $-Z$ (phía sau camera) tạo cảm giác xe/người chạy tiến về phía trước.

### 3.2 Nội suy Chuyển làn mượt (Smooth Lane Switch with Lerp)
Trong `useFrame` loop của R3F:

$$\text{Player.position.x} = \text{lerp}(\text{currentX}, \text{targetX}, \text{delta} \times 15)$$

- Khi người chơi bấm phím `A`/`D`, `targetX` được cập nhật thành `-2.5`, `0` hoặc `2.5`.
- Hàm `lerp` tạo chuyển động mượt mà không bị khựng (Snap).

### 3.3 Động lực học Nhảy & Trượt (Physics Jump & Slide)

```typescript
// Tính toán vị trí Y của Player trong useFrame
if (isJumping) {
  jumpTime += delta * 4;
  playerY = Math.sin(jumpTime) * JUMP_HEIGHT; // Parabolic jump arc
  if (jumpTime >= Math.PI) {
    isJumping = false;
    playerY = 0;
  }
}
```

### 3.4 Thuật toán Quản lý Đường chạy Vô tận (Infinite Track Chunk Recycling)
- Sử dụng **Chunk Pooling**: Tạo sẵn 6 Segment khối đường chạy (chiều dài mỗi Segment $L = 30\text{m}$).
- Tổng chiều dài sẵn có: $6 \times 30 = 180\text{m}$.
- Khi 1 Segment di chuyển vượt qua phía sau Camera ($Z < -30\text{m}$), Segment đó sẽ được **Recycle (Tái sử dụng)** bằng cách dịch chuyển lên phía trước dải đường ($Z_{\text{new}} = Z_{\text{old}} + 180\text{m}$) và kích hoạt Spawner random lại vật cản & coin mới.

```mermaid
sequenceDiagram
    participant P as Player (Z=0)
    participant C1 as Chunk 1 (Z=-30m)
    participant C2 as Chunk 2 (Z=0m)
    participant C6 as Chunk 6 (Z=150m)
    
    Note over C1: Chunk 1 di chuyển qua Z = -30m
    C1->>C1: Trở thành Out of view
    C1->>C6: Recycle & Teleport tới Z = 150m + 30m = 180m
    C1->>C1: Regenerate Random Obstacles & Coins
```

---

## 4. Xử lý Phát hiện Va chạm (Collision Detection System)

Sử dụng phương pháp **Bounding Sphere / AABB (Axis-Aligned Bounding Box)** kết hợp khoảng cách Euclidean $3D$ để đạt hiệu năng tối ưu trên Javascript:

```typescript
export function checkCollision(
  playerPos: { x: number; y: number; z: number; width: number; height: number },
  objectPos: { x: number; y: number; z: number; radius: number }
): boolean {
  const dx = Math.abs(playerPos.x - objectPos.x);
  const dy = Math.abs(playerPos.y - objectPos.y);
  const dz = Math.abs(playerPos.z - objectPos.z);

  // Bounding box threshold check
  const hitX = dx < (playerPos.width / 2 + objectPos.radius);
  const hitY = dy < (playerPos.height / 2 + objectPos.radius);
  const hitZ = dz < 1.2; // Độ sâu va chạm trục Z

  return hitX && hitY && hitZ;
}
```

- Đối với **Coin & Magnet Power-up**: Khi Magnet (Nón lá) đang kích hoạt, nếu khoảng cách $Distance(\text{Player}, \text{Coin}) < 8.0\text{m}$, Coin sẽ tự động bay mượt (`lerp`) về phía tọa độ của Player.

---

## 5. Asset Pipeline & Procedural Fallback Strategy

Nhằm đảm bảo ứng dụng **luôn hoạt động mượt mà 100% ngay lập tức** mà không phụ thuộc hoàn toàn vào mạng kết nối Sketchfab CDN:

```mermaid
graph TD
    A[Render Request Component] --> B{Check GLTF Asset Cached?}
    B -- Có (Loaded) --> C[Render Sketchfab 3D Model GLTF]
    B -- Đang tải / Lỗi CDN --> D[Render Procedural R3F Mesh Low-Poly]
    
    subgraph Procedural Fallbacks
        D --> D1[Player: Chú bé nón lá ghép từ Mesh Box/Cylinder/Cone]
        D --> D2[Bò/Trâu: Low-poly Cow Mesh ghép từ Shape & Color]
        D --> D3[Đống Rơm: Cylinder nón màu vàng rơm]
        D --> D4[Coin: Cylinder mạ vàng xoay 360 độ]
    end
```

### Danh sách Asset GLTF & Fallback Specs

| Đối tượng | File Asset Sketchfab (GLTF) | Procedural R3F Fallback Geometry |
| :--- | :--- | :--- |
| **Nhân vật Tèo** | `assets/models/vietnamese_boy.glb` | Capsule Geometry + Cone (Nón lá) + Quần áo HSL |
| **Con Bò/Trâu** | `assets/models/buffalo.glb` | Composite Boxes (Thân, 4 chân) + Sừng Cone |
| **Đống Rơm** | `assets/models/haystack.glb` | ConeGeometry màu nhám `#eab308` |
| **Đồng Xu (Coin)**| `assets/models/gold_coin.glb` | CylinderGeometry dẹt màu metallic `#f59e0b` |
| **Bánh Chưng** | `assets/models/banh_chung.glb` | BoxGeometry lá dong xanh `#15803d` + lạt buộc `#fef08a` |
| **Nón Lá** | `assets/models/non_la.glb` | ConeGeometry mỏng màu tre `#fde047` |
| **Cà Phê Sữa Đá**| `assets/models/ca_phe.glb` | Cylinder (Cốc) + Sphere (Bọt nâu cà phê `#78350f`) |

---

## 6. State Management Architecture (Zustand Stores)

### 6.1 Game State Store (`useGameStore.ts`)

```typescript
export type GameState = 'MENU' | 'PLAYING' | 'PAUSED' | 'GAMEOVER';

interface GameStore {
  gameState: GameState;
  score: number;
  highScore: number;
  coins: number;
  distance: number;
  speed: number;
  multiplier: number;
  
  // Power-up states
  activeShield: boolean;
  activeMagnetTimer: number;
  activeNitroTimer: number;
  
  // Actions
  startGame: () => void;
  pauseGame: () => void;
  resumeGame: () => void;
  gameOver: () => void;
  addCoin: () => void;
  updateDistance: (delta: number) => void;
  activatePowerup: (type: 'SHIELD' | 'MAGNET' | 'NITRO') => void;
}
```

### 6.2 Audio Store (`useAudioStore.ts`)
- Quản lý trạng thái Bật/Tắt Nhạc nền (`bgmMuted`), Âm thanh hiệu ứng (`sfxMuted`).
- Sử dụng Web Audio API Synthesizer tạo âm thanh SFX (Coin, Jump, Powerup) không cần tải file MP3 nặng.

---

## 7. Tối ưu Hiệu năng 60 FPS (Performance Optimizations)

1. **InstancedMesh cho Coin & Tree**: Dùng `instancedMesh` để render hàng trăm cây tre và đồng xu chỉ trong **1 Single Draw Call**.
2. **Reuse Geometries & Materials**: Không khởi tạo `new MeshStandardMaterial()` bên trong vòng lặp `useFrame`.
3. **Zustand Transient State**: Vị trí nhân vật và camera được update trực tiếp vào Three.js ObjectRef mà không trigger React Re-render loop.
4. **Shadow Maps**: Chỉ bật `castShadow` cho Nhân vật chính và Vật cản gần camera để tiết kiệm tài nguyên GPU.

---
*TECH_ARCHITECTURE.md đã hoàn thành và sẵn sàng cho việc lên kế hoạch PLAN.md.*
