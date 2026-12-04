# ZimaPay Messages

A polished Android-style SMS messaging application with a fully local mobile-wallet transaction simulator. Built as a pnpm monorepo with a shared core engine used by both the mobile (Expo/React Native) and web (Next.js) applications.

---

## Overview

ZimaPay Messages looks and behaves like a real Android SMS app. It ships with a seeded inbox of 10 fictional conversations and a dedicated **ZimaPay** wallet conversation. Users can create wallet transactions — Send Money, Pochi la Biashara, Paybill, Buy Goods/Till, Receive Money, and Update Balance — entirely offline, with fees, balance tracking, and persistent message history.

No external APIs or payment gateways are used. All logic runs locally.

---

## Architecture

```
sms-app/
├── apps/
│   ├── mobile/          Expo + React Native (Android-first)
│   └── web/             Next.js 14 App Router
├── packages/
│   └── core/            Shared engine (models, transactions, fees, messages)
├── package.json         Root workspace
├── pnpm-workspace.yaml
└── tsconfig.base.json
```

### Shared Core Package (`packages/core`)

The core package is framework-agnostic and contains:

| Module | Purpose |
|---|---|
| `models/` | TypeScript interfaces for Message, Conversation, Transaction, AppSettings, FeeEntry, TransactionInput |
| `transactions/processor.ts` | Validates, calculates fee, creates Transaction + Message atomically |
| `messages/generators.ts` | Generates formatted SMS text per transaction type |
| `messages/seed.ts` | 10 fictional seed conversations + messages |
| `wallet/fees.ts` | Default fee table (15 bands, KES 1–250,000) |
| `validation/` | Field + amount + balance validators |
| `formatting/` | KES currency, date/time formatters |
| `utils/` | ID generation, synthetic reference generator (`ZPW…`) |

Both `apps/mobile` and `apps/web` import from `@sms-app/core` without duplicating any business logic.

---

## Requirements

- Node.js ≥ 18
- pnpm ≥ 8
- Expo CLI (for mobile): `npm install -g expo-cli`
- EAS CLI (for Android builds): `npm install -g eas-cli`

---

## Installation

```bash
git clone <repo-url>
cd sms-app
pnpm install
```

---

## Running the Web App

```bash
pnpm dev:web
```

Opens at http://localhost:3000

The web app renders a two-pane messaging layout on desktop (inbox left, conversation right) and a single-pane mobile layout on smaller screens.

---

## Running the Mobile App

```bash
pnpm dev:mobile
```

This runs `expo start`. Then:
- Press `a` to open in an Android emulator
- Scan the QR code with the Expo Go app on a physical Android device

---

## Testing

```bash
pnpm test
```

Runs the core package unit tests (Jest + ts-jest). 16 tests covering:

- Initial balance = KES 2,000.00
- Outgoing deducts amount + fee
- Incoming increases balance
- Insufficient balance rejected
- Zero/negative amounts rejected
- Each transaction type generates the correct message content
- Transaction references are unique
- `balanceAfter` matches `newBalanceCents`

---

## Building for Android

```bash
cd apps/mobile
pnpm exec eas build --platform android --profile production
```

This is a pnpm monorepo, so EAS commands must run from `apps/mobile` (the Expo app root). In Expo's GitHub build settings, set **Base directory** to `apps/mobile`; leaving it as `/` makes EAS read the repository root instead of the Expo app. The committed root `pnpm-lock.yaml` makes EAS install the workspace with pnpm.

Before the first build, link this app to your Expo project from `apps/mobile`:

```bash
pnpm dlx eas-cli@latest init
```

This writes the real EAS project ID into `apps/mobile/app.json`. Then connect that Expo project to this GitHub repository and choose `apps/mobile` as its Base directory. Do not use a placeholder project ID.

---

## Building the Web App

```bash
pnpm build:web
```

Produces an optimised Next.js static build in `apps/web/.next`.

---

## TypeScript

```bash
pnpm typecheck
```

Runs `tsc --noEmit` in `packages/core` and `apps/web`.

---

## Linting

```bash
pnpm lint
```

---

## Storage

### Mobile
Uses `@react-native-async-storage/async-storage` via Zustand `persist` middleware. Data key: `sms-app-mobile-storage`.

### Web
Uses `localStorage` via Zustand `persist` middleware. Data key: `sms-app-storage`. Storage access is guarded against SSR.

Persisted data:
- Conversations
- Messages
- Transactions
- Wallet balance
- Settings (theme, fees, limits)

Seed data is inserted **only on first launch** — existing data is never overwritten.

---

## Transaction Engine

Located in `packages/core/src/transactions/processor.ts`.

### Flow

1. `validateTransactionInput(input)` — checks all required fields per transaction type
2. `calculateFee(amountCents, fees)` — looks up the fee band
3. `validateSufficientBalance(balance, amount, fee)` — rejects underfunded outgoing transactions
4. Calculates `newBalance`
5. Generates a unique synthetic reference (`ZPW<YYMMDDHHmm><6-char random>`)
6. Creates a `Transaction` record
7. Calls `generateTransactionMessage(tx)` to produce formatted SMS text
8. Returns `{ success: true, transaction, message, newBalanceCents }`

The caller (Zustand store action) applies all three changes atomically in a single `set()` call.

---

## Wallet Balance

Initial balance: **KES 2,000.00** (stored internally as 200,000 cents).

- Outgoing: `newBalance = balance - amount - fee`
- Incoming: `newBalance = balance + amount`
- Balance can never go negative (validation rejects insufficient-balance transactions)

---

## Fee Configuration

Fees follow a 15-band table (configurable in Settings → Fee Settings — future UI). The default table is in `packages/core/src/wallet/fees.ts`.

| Range (KES) | Transfer fee |
|---|---|
| 1 – 49 | Free |
| 50 – 100 | Free |
| 101 – 500 | KES 7 |
| 501 – 1,000 | KES 13 |
| 1,001 – 1,500 | KES 23 |
| 1,501 – 2,500 | KES 33 |
| 2,501 – 3,500 | KES 53 |
| 3,501 – 5,000 | KES 57 |
| 5,001 – 7,500 | KES 78 |
| 7,501 – 10,000 | KES 90 |
| 10,001 – 15,000 | KES 100 |
| 15,001 – 20,000 | KES 105 |
| 20,001 – 35,000 | KES 108 |
| 35,001 – 50,000 | KES 108 |
| 50,001 – 250,000 | KES 108 |

---

## Adding New Transaction Types

1. Add the type to `TransactionType` in `packages/core/src/models/index.ts`
2. Add a form input interface and add it to `TransactionInput`
3. Add validation rules in `packages/core/src/validation/index.ts`
4. Add a message formatter case in `packages/core/src/messages/generators.ts`
5. Add processing logic in `packages/core/src/transactions/processor.ts`
6. Add a UI option to `TransactionTypeSelector` (web) and `TRANSACTION_OPTIONS` (mobile)
7. Add a form case to `TransactionForm` (web) and the mobile form
8. Add tests in `packages/core/src/__tests__/processor.test.ts`

---

## Wallet Identity

The wallet uses the fictional identity **ZimaPay** (prefix `ZPW`). It does not impersonate any real financial institution. All transaction references, message formats, and identifiers are synthetic.

---

## Scripts Reference

| Command | Description |
|---|---|
| `pnpm dev` | Start web app in development mode |
| `pnpm dev:web` | Start Next.js dev server |
| `pnpm dev:mobile` | Start Expo dev server |
| `pnpm build:web` | Build Next.js production app |
| `pnpm build:android` | Build Android APK via EAS |
| `pnpm test` | Run all unit tests |
| `pnpm typecheck` | TypeScript type checking |
| `pnpm lint` | ESLint across all packages |
