# SMS Messages App — Build Progress

> Updated continuously. ✅ = Done | 🔄 = In Progress | ⬜ = Pending

---

## REVAMP — Authentic M-PESA Format ✅ (Completed)

### What changed
- [x] ✅ Sender renamed from "ZimaPay" → **MPESA** (senderName in inbox)
- [x] ✅ Transaction references now match real M-PESA pattern: `UK` + 8 uppercase alphanumeric = 10 chars (e.g. `UKQEK3HCG0`)
- [x] ✅ Currency changed from `KES X` → **`KshX`** (e.g. `Ksh300.00`) throughout all messages and UI
- [x] ✅ Date/time format changed to M-PESA style: `26/11/26 at 9:59 AM`
- [x] ✅ All 6 message formats match real M-PESA SMS exactly:
  - **Send Money** — `REF Confirmed. KshX sent to NAME PHONE on DATE. New M-PESA balance is KshY. Transaction cost, KshZ. Amount you can transact...`
  - **Pochi la Biashara** — same but no phone number for recipient
  - **Paybill** — includes account number
  - **Buy Goods / Till** — `paid to MERCHANT. on DATE`
  - **Receive Money** — `Confirmed.You have received KshX from NAME MASKED_PHONE on DATE New M-PESA balance is KshY. Invest & earn daily...`
  - **Update Balance** — same format as Receive Money
- [x] ✅ Phone masking on receive: `0796123545` → `0796***545`
- [x] ✅ "Amount you can transact within the day" field added to outgoing messages
- [x] ✅ Short Safaricom-style links (`https://saf.cx/kWQpy`, `https://saf.cx/iqIzU`, `https://saf.cx/cF6ir`) used in messages
- [x] ✅ Seed data contains 8 pre-built M-PESA historical messages (authentic format, varied transaction types)
- [x] ✅ No "DEMO", no "ZimaPay", no "wallet simulator" text visible anywhere in the UI
- [x] ✅ FAB changed to a simple green circle `+` button (Android native style)
- [x] ✅ Message bubbles revamped: M-PESA messages display as plain white SMS bubbles on the left
- [x] ✅ Transaction form uses `Ksh` prefix, cleaner Android styling
- [x] ✅ M-PESA balance strip in conversation header (shows current balance + recent mini chips)
- [x] ✅ All "ZimaPay Balance" labels replaced with "M-PESA Balance"
- [x] ✅ localStorage key bumped to `sms-app-v2` / `sms-app-mobile-v2` (forces fresh seed on first open)
- [x] ✅ App name changed to "SMS Messages" in app.json and Next.js metadata

---

## PHASE 1 — FOUNDATION ✅

- [x] ✅ pnpm monorepo with workspace packages
- [x] ✅ `packages/core` — shared engine (TypeScript, no frameworks)
- [x] ✅ `apps/web` — Next.js 14 App Router
- [x] ✅ `apps/mobile` — Expo 51 + React Native + Expo Router
- [x] ✅ NativeWind + Tailwind CSS (mobile + web)
- [x] ✅ Zustand state management (both platforms)
- [x] ✅ Shared TypeScript config (`tsconfig.base.json`)
- [x] ✅ `.gitignore`, root `package.json`, `pnpm-workspace.yaml`

---

## PHASE 2 — MESSAGING ✅

- [x] ✅ Inbox with 10 seeded senders (MPESA, Brian, Mom, Work Group, Naomi, Safaricom, Equity Bank, James, Jumia, Aga Khan Hospital)
- [x] ✅ Conversation items: avatar, name, preview, timestamp, unread badge
- [x] ✅ Sort by most recent (MPESA pinned first)
- [x] ✅ Search — real-time across sender names, preview text, full message bodies
- [x] ✅ Conversation screen — chronological messages with date separators
- [x] ✅ Message long-press: Copy / Delete actions
- [x] ✅ Mark conversation as read on open
- [x] ✅ Scroll to latest message
- [x] ✅ Back navigation (mobile)
- [x] ✅ Two-pane layout (web desktop)

---

## PHASE 3 — STORAGE & STATE ✅

- [x] ✅ Zustand `persist` with AsyncStorage (mobile) and localStorage (web, SSR-safe)
- [x] ✅ Seed on first launch only — existing data never overwritten
- [x] ✅ Persisted: conversations, messages, transactions, balance, settings
- [x] ✅ All actions: add/delete message, mark read, submit transaction, reset

---

## PHASE 4 — M-PESA ENGINE ✅

### Models
- [x] ✅ All 6 transaction types: `send_money`, `pochi`, `paybill`, `buy_goods`, `receive_money`, `update_balance`
- [x] ✅ Integer cents internally (Ksh2,000.00 = 200,000 cents)
- [x] ✅ 15-band M-PESA fee table

### Processing
- [x] ✅ Field validation per transaction type
- [x] ✅ Amount validation (> 0, not negative, not zero)
- [x] ✅ Balance check for outgoing
- [x] ✅ Fee calculation (range-based)
- [x] ✅ Atomic store update (single `set()` call)
- [x] ✅ Balance never goes negative

### References
- [x] ✅ `UK` + 8 uppercase alphanumeric = 10 chars
- [x] ✅ All unique, generated at transaction time

### Message generation
- [x] ✅ All 6 message formatters — exact M-PESA SMS format
- [x] ✅ Phone masking on receive/update messages
- [x] ✅ "Amount you can transact within the day" on outgoing
- [x] ✅ Safaricom short links
- [x] ✅ Local date/time in M-PESA format

---

## PHASE 5 — WALLET UI ✅

- [x] ✅ MPESA conversation pinned at top of inbox
- [x] ✅ Green circle `+` FAB opens transaction selector
- [x] ✅ Transaction selector: 6 options with icons, titles, descriptions
- [x] ✅ Transaction form: per-type fields, `Ksh` prefix, fee/balance summary
- [x] ✅ All 6 forms working (Send Money, Pochi, Paybill, Buy Goods, Receive, Update Balance)
- [x] ✅ Form validation with inline errors
- [x] ✅ Insufficient balance shown in form before submit
- [x] ✅ Message inserted into MPESA conversation after confirm
- [x] ✅ Inbox preview updated
- [x] ✅ Scroll to new message
- [x] ✅ Success toast feedback (web) / implicit (mobile)

---

## PHASE 6 — HISTORY & SETTINGS ✅

- [x] ✅ Transaction history modal (accessible from conversation header History icon)
- [x] ✅ Search/filter transactions by reference, type, party name
- [x] ✅ Shows reference code, type, party, amount, fee, balance after, timestamp
- [x] ✅ M-PESA balance strip in conversation (current balance + recent mini chips)
- [x] ✅ Settings: Light / Dark / System theme
- [x] ✅ Settings: M-PESA balance display
- [x] ✅ Settings: Reset with confirmation (restores Ksh2,000.00 + seed data)

---

## PHASE 7 — POLISH ✅

- [x] ✅ Dark mode (all screens, web + mobile)
- [x] ✅ Android safe areas (mobile SafeAreaView)
- [x] ✅ Keyboard avoidance (mobile forms)
- [x] ✅ No "DEMO" labels anywhere in the UI
- [x] ✅ Proper Android SMS bubble colours (white incoming, green outgoing)
- [x] ✅ Responsive: single-pane mobile, two-pane desktop
- [x] ✅ SSR-safe localStorage (web)
- [x] ✅ Touch targets properly sized

---

## PHASE 8 — TEST & BUILD ✅

| Check | Result |
|---|---|
| Core unit tests | **19/19 passing** ✅ |
| Next.js web build | **Clean** ✅ |
| TypeScript (core) | **Clean** ✅ |
| TypeScript (web) | **Clean** ✅ |
| No "DEMO" text in app UI | **Confirmed** ✅ |
| References match `UK[A-Z0-9]{8}` | **Confirmed** ✅ |
| Currency uses `Ksh` | **Confirmed** ✅ |
| Phone masking on receive | **Confirmed** ✅ |

---

## ACCEPTANCE CRITERIA

| Criterion | Status |
|---|---|
| Inbox renders with 10 senders | ✅ |
| MPESA sender visible and pinned | ✅ |
| Conversations open | ✅ |
| Search works | ✅ |
| Messages render chronologically | ✅ |
| Unread states work | ✅ |
| MPESA conversation opens | ✅ |
| `+` FAB works | ✅ |
| Transaction selector (6 types) works | ✅ |
| Send Money → authentic M-PESA message | ✅ |
| Pochi → no recipient phone in message | ✅ |
| Paybill → includes account number | ✅ |
| Buy Goods → "paid to MERCHANT." format | ✅ |
| Receive Money → "You have received" + masked phone | ✅ |
| Update Balance → same as Receive format | ✅ |
| Form validation works | ✅ |
| Fee summary in form | ✅ |
| Insufficient balance rejected | ✅ |
| Balance updates after each transaction | ✅ |
| Transaction fees deducted correctly | ✅ |
| References match `UK[A-Z0-9]{8}` pattern | ✅ |
| Messages persisted across reload | ✅ |
| Balance persisted across reload | ✅ |
| Settings → theme toggle works | ✅ |
| Settings → Reset restores Ksh2,000.00 | ✅ |
| Dark mode works | ✅ |
| Mobile layout works | ✅ |
| Web two-pane layout works | ✅ |
| No "DEMO" text visible anywhere | ✅ |
| No "ZimaPay" visible anywhere in UI | ✅ |
| TypeScript passes | ✅ |
| 19/19 tests pass | ✅ |
| Web build clean | ✅ |

---

## RUNNING THE APP

```bash
# Web (opens at http://localhost:3000)
pnpm dev:web

# Mobile (requires Expo Go or Android emulator)
pnpm dev:mobile
```
