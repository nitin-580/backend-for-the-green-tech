# Device Punar.io

Device Punar.io is a role-based e-waste platform with:

- React + Vite + TypeScript frontend
- Node.js + Express backend
- MongoDB storage
- OCR bill validation
- ReCoins reward issuance
- Admin sustainability reporting
- Append-only blockchain-style logs

## Project Structure

```text
final-project/
├── backend/
│   ├── src/
│   ├── uploads/
│   ├── logs/
│   ├── package.json
│   └── .env
├── src/
├── package.json
└── README.md
```

## Main Roles

- `USER`
- `COLLECTOR`
- `ADMIN`

Each role sees its own dashboard after login.

## Core Flow

1. User registers or logs in.
2. User submits a device with:
   - device image
   - purchase proof
   - owner name
   - device details
   - condition/issues checklist
3. Backend stores the device and starts OCR validation in the background.
4. Collector sees available devices and claims one.
5. Collector accepts, rejects, picks up, and verifies the device.
6. On verification:
   - collector earns commission
   - user gets ReCoins for eligible outcomes
   - marketplace item can be created if marked for marketplace
   - append-only log entry is written
7. Admin can review users, devices, invoices, transactions, listings, sustainability report, and blockchain logs.

## Features Included

- JWT authentication
- Role-based access control
- User device submission with file upload
- OCR bill extraction and owner-name matching
- Collector review and verification workflow
- Marketplace listing flow for verified devices
- User wallet and ReCoins tracking
- User-only leaderboard
- Admin sustainability dashboard from external batch report API
- Append-only blockchain-style ledger for submission and verification events

## Requirements

- Node.js 18+
- npm
- MongoDB running locally

## Default URLs

- Frontend: `http://127.0.0.1:5173`
- Backend: `http://localhost:3000/api`
- Backend root: `http://localhost:3000`
- MongoDB: `mongodb://127.0.0.1:27017/ewaste`

## Frontend Run

```bash
cd "/Users/nitinkumar/Documents/New project/final-project"
npm install
npm run dev -- --host 127.0.0.1
```

## Backend Run

```bash
cd "/Users/nitinkumar/Documents/New project/final-project/backend"
npm install
npm run dev
```

## Full Local Start Flow

1. Start MongoDB locally.
2. Start backend from `final-project/backend`.
3. Start frontend from `final-project`.
4. Open `http://127.0.0.1:5173`.

## Backend Environment

File:

```bash
/Users/nitinkumar/Documents/New project/final-project/backend/.env
```

Current important values:

```env
PORT=3000
MONGODB_URI=mongodb://127.0.0.1:27017/ewaste
JWT_SECRET=ewaste_super_secret_key
JWT_EXPIRES_IN=7d
OCR_API_URL=https://earlier-anytime-assume-wearing.trycloudflare.com
REWARD_API_URL=https://dpi-seemed-led-hash.trycloudflare.com/api/rewards/issue
REWARD_MERCHANT_ID=EWASTE_PLATFORM_001
ADMIN_REPORT_API_URL=https://democrats-uniprotkb-organizer-billy.trycloudflare.com/api/analyze/batch
ADMIN_REPORT_PRODUCER_NAME=Device Punar.io
```

## External Services Used

### OCR API

Used to process purchase proof bills and extract:

- vendor name
- bill number
- bill date
- consumer name
- collection mode
- processing track
- line items
- review reasons

Configured through:

```env
OCR_API_URL=https://earlier-anytime-assume-wearing.trycloudflare.com
```

### Reward API

Used after collector verification for eligible outcomes:

- `BUY_FOR_SELF`
- `RECYCLE`

Configured through:

```env
REWARD_API_URL=https://dpi-seemed-led-hash.trycloudflare.com/api/rewards/issue
```

### Admin Sustainability Report API

Used by the admin dashboard to generate carbon and material recovery report using platform devices.

Configured through:

```env
ADMIN_REPORT_API_URL=https://democrats-uniprotkb-organizer-billy.trycloudflare.com/api/analyze/batch
```

## Frontend Notes

- Built with React, Vite, TypeScript, React Router, and plain CSS
- Uses direct `fetch()` calls only
- Stores JWT in `localStorage`
- Sends `Authorization: Bearer <token>` on protected requests

Main frontend folders:

- [src/auth](/Users/nitinkumar/Documents/New%20project/final-project/src/auth)
- [src/dashboard](/Users/nitinkumar/Documents/New%20project/final-project/src/dashboard)
- [src/devices](/Users/nitinkumar/Documents/New%20project/final-project/src/devices)
- [src/marketplace](/Users/nitinkumar/Documents/New%20project/final-project/src/marketplace)
- [src/gamification](/Users/nitinkumar/Documents/New%20project/final-project/src/gamification)
- [src/profile](/Users/nitinkumar/Documents/New%20project/final-project/src/profile)
- [src/components](/Users/nitinkumar/Documents/New%20project/final-project/src/components)

## Backend Notes

- Built with Express and Mongoose
- Routes mounted under `/api`
- Uploads stored in `backend/uploads`
- Ledger logs stored in `backend/logs`

Main backend route files:

- [authRoutes.js](/Users/nitinkumar/Documents/New%20project/final-project/backend/src/routes/authRoutes.js)
- [userRoutes.js](/Users/nitinkumar/Documents/New%20project/final-project/backend/src/routes/userRoutes.js)
- [deviceRoutes.js](/Users/nitinkumar/Documents/New%20project/final-project/backend/src/routes/deviceRoutes.js)
- [collectorRoutes.js](/Users/nitinkumar/Documents/New%20project/final-project/backend/src/routes/collectorRoutes.js)
- [marketplaceRoutes.js](/Users/nitinkumar/Documents/New%20project/final-project/backend/src/routes/marketplaceRoutes.js)
- [gamificationRoutes.js](/Users/nitinkumar/Documents/New%20project/final-project/backend/src/routes/gamificationRoutes.js)
- [adminRoutes.js](/Users/nitinkumar/Documents/New%20project/final-project/backend/src/routes/adminRoutes.js)

## Important API Areas

### Auth

- `POST /api/auth/register`
- `POST /api/auth/login`

### User

- `GET /api/user/profile`
- `PUT /api/user/profile`
- `GET /api/user/wallet`
- `GET /api/user/dashboard`

### Devices

- `POST /api/devices`
- `GET /api/devices`
- `GET /api/devices/:id`
- `GET /api/devices/:id/report`
- `POST /api/devices/:id/name-check`
- `PATCH /api/devices/:id/status`

### Collector

- `GET /api/collector/dashboard`
- `GET /api/collector/assigned`
- `GET /api/collector/all-devices`
- `POST /api/collector/create`
- `PATCH /api/collector/:id/status`
- `POST /api/collector/:id/verify`

### Marketplace

- `GET /api/marketplace/listings`
- `GET /api/marketplace/rewards`
- `POST /api/marketplace/redeem`
- `POST /api/marketplace/listings`

### Gamification

- `GET /api/gamification/leaderboard`
- `GET /api/gamification/impact`
- `POST /api/gamification/score`

### Admin

- `GET /api/admin/dashboard`
- `GET /api/admin/blockchain-logs`

## Uploaded Files

Uploaded images and bills are served from:

```text
http://localhost:3000/uploads/<filename>
```

## Leaderboard Rule

The leaderboard shows:

- only `USER` accounts
- only user points

It does not rank:

- admins
- collectors
- ReCoins balances

## Collector Reward Rules

- Collector commission: `2%` of verified device value
- User ReCoins issued when final resolution is:
  - `BUY_FOR_SELF`
  - `RECYCLED`
- Marketplace flow does not issue ReCoins to the user

## Append-Only Blockchain Logs

The backend writes append-only ledger entries to:

```bash
/Users/nitinkumar/Documents/New project/final-project/backend/logs/blockchain-ledger.jsonl
```

Each line is a JSON record containing:

- `index`
- `previousHash`
- `entryHash`
- `eventType`
- `deviceId`
- `actorId`
- `actorRole`
- `payload`
- `createdAt`

Current logged events:

- `device-submitted`
- `device-verified`

### View logs in terminal

```bash
tail -f "/Users/nitinkumar/Documents/New project/final-project/backend/logs/blockchain-ledger.jsonl"
```

### View logs by admin API

```bash
curl "http://localhost:3000/api/admin/blockchain-logs?limit=50" \
  -H "Authorization: Bearer <admin_token>"
```

### What the log endpoint returns

- ledger file path
- total entries
- latest hash
- validity of the chain
- log entries

## Admin Dashboard Data

The admin panel includes:

- total users
- total devices
- total transactions
- total marketplace listings
- total recycled devices
- total verified tasks
- invoices
- transactions
- users
- devices
- sustainability report
- append-only log viewer

## Build Frontend

```bash
cd "/Users/nitinkumar/Documents/New project/final-project"
npm run build
```

## Troubleshooting

### Backend not starting

Check:

- MongoDB is running
- `MONGODB_URI` is valid
- port `3000` is free

### Frontend not starting

Run:

```bash
npm run dev -- --host 127.0.0.1
```

### Mongo auth failed

Do not use an Atlas URI with placeholder credentials like:

```env
mongodb+srv://user:<db_password>@cluster.mongodb.net/
```

Use a real Atlas URI or keep the local Mongo URI:

```env
MONGODB_URI=mongodb://127.0.0.1:27017/ewaste
```

## Main App Folders

- Frontend app: [final-project](/Users/nitinkumar/Documents/New%20project/final-project)
- Backend app: [backend](/Users/nitinkumar/Documents/New%20project/final-project/backend)
