# ============================================================
# Dockerfile cho Đồng Bò Rush — build "nhiều giai đoạn" (multi-stage)
#   Giai đoạn 1 (build): dùng Node để cài thư viện và build ra thư mục dist/
#   Giai đoạn 2 (chạy):  dùng Nginx nhẹ để phục vụ các file tĩnh trong dist/
# Image cuối cùng chỉ chứa Nginx + dist/, không chứa Node hay node_modules.
# ============================================================

# ---------- Giai đoạn 1: build ----------
# FROM: chọn image gốc. node:20-alpine = Node.js 20 trên Alpine Linux (rất nhỏ gọn)
FROM node:20-alpine AS build

# WORKDIR: thư mục làm việc bên trong container (tự tạo nếu chưa có)
WORKDIR /app

# Chép riêng package*.json trước rồi mới cài thư viện.
# Docker cache theo từng lớp (layer): nếu 2 file này không đổi,
# lần build sau sẽ bỏ qua bước npm ci → build nhanh hơn nhiều.
COPY package.json package-lock.json ./
RUN npm ci

# Chép toàn bộ mã nguồn (trừ những gì liệt kê trong .dockerignore) rồi build
COPY . .
RUN npm run build

# ---------- Giai đoạn 2: chạy ----------
FROM nginx:alpine

# Lấy kết quả build từ giai đoạn 1 bỏ vào thư mục web mặc định của Nginx
COPY --from=build /app/dist /usr/share/nginx/html

# EXPOSE: ghi chú container lắng nghe cổng 80 (chỉ là tài liệu, không tự mở cổng)
EXPOSE 80

# Lệnh chạy khi container khởi động: Nginx chạy ở foreground
CMD ["nginx", "-g", "daemon off;"]
