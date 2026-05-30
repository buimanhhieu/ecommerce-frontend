# ZORA Ecommerce — Frontend

Single-page application phía người dùng cho nền tảng thương mại điện tử ZORA. Giao tiếp với backend microservices qua API Gateway (`:8080`), kết nối real-time với chat-service (Socket.IO) và notification-service (STOMP/SockJS).

> Repo này chỉ là phần frontend. Backend nằm ở thư mục `../ecommerce-platform/` — xem README ở đó để chạy server.

---

## Stack

- **Runtime:** React 18 + TypeScript + Vite
- **Routing:** React Router v6 (lazy load toàn bộ page)
- **State:**
  - Client state — Zustand (persist cho `auth`, `cart`)
  - Server state — TanStack Query v5 (staleTime 5 phút)
- **Styling:** Tailwind CSS + Ant Design 5
- **HTTP:** Axios (interceptor silent refresh JWT, attach `X-User-Id`)
- **Real-time:**
  - `socket.io-client` — chat, presence, WebRTC signaling
  - `@stomp/stompjs` + `sockjs-client` — push notification
- **Form:** React Hook Form + Zod resolver
- **Charts:** Recharts (seller dashboard)
- **Khác:** Framer Motion, Sonner (toast), Lucide icons, `@tanstack/react-virtual`, `xlsx`, `react-easy-crop`, Stripe.js

---

## Cấu trúc thư mục

```
src/
├── App.tsx                # Root component, mount providers
├── main.tsx               # Entry point
├── router/                # React Router config, ProtectedRoute, RoleRoute
├── pages/                 # Top-level route components
├── features/              # Feature-based modules
│   ├── auth/              # Login, Register, OTP, ForgotPassword
│   ├── product/           # Product list, detail, search
│   ├── cart/              # Cart page, hooks, store
│   ├── order/             # Checkout, order list, order detail
│   ├── user/              # Profile, addresses, change password
│   ├── seller/            # Seller dashboard, product mgmt, order mgmt
│   ├── admin/             # Admin panel
│   ├── chat/              # 1-1 chat, group chat, video call
│   ├── notification/      # Notification center, STOMP client
│   ├── shop/              # Shop landing
│   ├── ads/               # Quảng cáo
│   └── ai/                # AI assistant
├── components/            # Shared UI (Header, Footer, ProductCard…)
├── hooks/                 # Shared hooks (useDebounce, useAuth…)
├── stores/                # Zustand stores (auth, cart, chat, group)
├── lib/                   # axios instance, query client, socket setup
├── types/                 # TypeScript shared types (api.types.ts)
├── data/                  # Static/mock data
├── utils/                 # Pure helpers
└── assets/
```

Mỗi `features/{domain}/` thường có cấu trúc nhỏ riêng:

```
features/<domain>/
├── pages/
├── components/
├── hooks/         # data fetching, mutations
├── services/      # axios calls
└── types/
```

---

## Yêu cầu môi trường

- Node.js ≥ 18
- npm ≥ 9 (hoặc pnpm/yarn tương đương)
- Backend đang chạy tại các port mặc định (xem `.env` bên dưới), hoặc trỏ sang môi trường staging.

---

## Cài đặt & chạy

```bash
# Cài dependencies
npm install

# Tạo file môi trường (xem mẫu bên dưới)
cp .env.example .env

# Dev server (http://localhost:5173)
npm run dev

# Build production
npm run build

# Preview bundle đã build
npm run preview

# Lint
npm run lint
```

---

## Biến môi trường (`.env`)

```env
# Gateway entry point (REST API)
VITE_API_BASE_URL=http://localhost:8080

# Chat service (Socket.IO)
VITE_SOCKET_URL=http://localhost:8088

# Notification service (STOMP over SockJS)
VITE_NOTIFICATION_URL=http://localhost:8087/ws

# Optional integrations
VITE_GIPHY_API_KEY=<your_giphy_key>
VITE_STRIPE_PUBLIC_KEY=<your_stripe_publishable_key>
```

Khi deploy:
- `VITE_API_BASE_URL` → URL public của gateway-service
- `VITE_SOCKET_URL` → URL public của chat-service (Socket.IO)
- `VITE_NOTIFICATION_URL` → URL public của notification-service, **phải bao gồm path** `/ws`

---

## Routing & phân quyền

- Route được bọc trong `ProtectedRoute` yêu cầu authenticated.
- `RoleRoute` giới hạn theo role: `USER`, `SELLER`, `ADMIN`.
- JWT lưu trong `localStorage` qua Zustand `persist` (`auth-storage`).
- Axios interceptor tự gọi `/api/auth/refresh` khi gặp `401` và retry request gốc.
- Logout disconnect Socket.IO + STOMP và xoá storage.

Sau khi login, redirect mặc định:
- `USER` → `/`
- `SELLER` → `/seller`
- `ADMIN` → `/admin`

---

## Real-time

| Kênh | URL | Mục đích |
|------|-----|----------|
| Socket.IO | `VITE_SOCKET_URL` | Chat 1-1, group chat, presence, WebRTC signaling |
| STOMP / SockJS | `VITE_NOTIFICATION_URL` | Push notification đến `/topic/notifications/{userId}` |

Cả hai đều cần JWT để authenticate khi connect. Token được đọc từ `auth-storage`.

---

## Scripts

| Lệnh | Việc |
|------|------|
| `npm run dev` | Vite dev server với HMR |
| `npm run build` | Build production (output `dist/`) |
| `npm run preview` | Serve bundle đã build để kiểm thử |
| `npm run lint` | ESLint, fail nếu có warning |

---

## Deploy

Frontend được deploy lên **Vercel** (xem `vercel.json`). Cấu hình:
- Build command: `npm run build`
- Output directory: `dist`
- Set các biến `VITE_*` trong Vercel project settings trỏ đến endpoint backend public.

---

## Lưu ý đã biết

Xem `/CLAUDE.md` ở repo root để biết danh sách bug và feature gap đã được audit, ví dụ:

- Mất cart khi đăng nhập (local cart không merge lên server)
- Sort sản phẩm không có hiệu lực
- Danh mục trang chủ còn là mock data
- Variants chưa chọn được khi thêm vào giỏ
- Payment ONLINE chưa được implement phía backend

---

## Liên kết

- Backend: [`../ecommerce-platform/`](../ecommerce-platform/)
- Project overview & audit: [`../CLAUDE.md`](../CLAUDE.md)
- API docs: [`../ecommerce-platform/API_DOCUMENTATION.md`](../ecommerce-platform/API_DOCUMENTATION.md)
