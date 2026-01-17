# Snoonu AI Operations Orchestrator - Demo Guide

## 🚀 Quick Start (2 commands)

```bash
# Terminal 1: Start Backend
cd snoonu-app/backend && npm start

# Terminal 2: Start Frontend
cd snoonu-app && npm run dev
```

**Backend:** http://localhost:3001  
**Frontend:** http://localhost:5173 (or next available port)

---

## 🎯 Judge Demo Script (3 minutes)

### Opening (30 seconds)
> "This is an **AI Operations Orchestrator** for Snoonu — not just dispatch optimization, but an intelligence layer that interprets risk signals and orchestrates proactive communication to **customers, couriers, and ops teams** to prevent support tickets before they happen."

### Demo Flow

#### 1️⃣ Ops Orchestrator Dashboard (60 seconds)
**URL:** `/ops-orchestrator`

**Key points to show:**
- **Overview Tab**: Real-time orchestration of all active orders
- **Customer Intelligence**: Tone-adapted messaging based on customer history
- **Courier Intelligence**: Smart silence rules to prevent notification fatigue
- **Ops Signals**: Filtered escalations for human judgment
- **Ticket Suppression**: Projected support ticket reduction metrics

> "The AI decides WHO to notify, WHAT to say, and WHEN to stay silent."

#### 2️⃣ Courier Demo Page (45 seconds)
**URL:** `/courier-demo`

**Key points to show:**
- Active deliveries with risk indicators
- AI batching decision explanation ("Why NOT batched")
- AI messages stream with context
- Silence rules (respects courier focus)

> "Couriers see only what they need, when they need it. No notification fatigue."

#### 3️⃣ Restaurant Demo Page (45 seconds)
**URL:** `/restaurant-demo`

**Key points to show:**
- Courier-Kitchen sync visualization
- AI coordination insights (prep timing + courier arrival)
- Multi-pickup awareness
- Real-time prep progress

> "Restaurants stay informed without being overwhelmed. AI syncs kitchen prep with courier arrival."

### Closing (30 seconds)
> "This isn't academic optimization — it's **production-minded AI** that reduces support load while preserving customer trust. Every decision is explainable, every message is intentional."

---

## 📍 All Demo URLs

| Page | URL | Purpose |
|------|-----|---------|
| Home | `/` | Main Snoonu app experience |
| Ops Orchestrator | `/ops-orchestrator` | **Main demo** — AI decision center |
| Risk-Aware Dispatch | `/risk-dispatch` | Delay risk analysis |
| Courier Demo | `/courier-demo` | Courier perspective |
| Restaurant Demo | `/restaurant-demo` | Restaurant perspective |
| Basic Dispatch | `/dispatch` | Original dispatch view |

---

## 🔑 Key Value Propositions

1. **Not Just Dispatch** — Interprets risk signals, doesn't just route orders
2. **Context-Aware Communication** — Tone adapts to customer history
3. **Silence is a Feature** — Knows when NOT to message
4. **Ops Escalation Filtering** — Only meaningful signals reach humans
5. **Ticket Suppression** — Proactive messaging prevents support volume

---

## 💡 Talking Points for Judges

### "How is this different from other dispatch systems?"
> "Traditional dispatch optimizes routes. We optimize the *human experience* around those routes. When something goes wrong, we decide who needs to know, what they should hear, and — critically — who should NOT be interrupted."

### "What's the AI actually doing?"
> "Three things: (1) Risk assessment with confidence ranges, (2) Decision engine for notification targeting, (3) Tone adaptation based on relationship history. The AI explains its reasoning at every step."

### "How do you measure success?"
> "Support ticket reduction. If a customer knows their order is delayed before they need to ask, they don't open a ticket. We model this per-order and show projected impact."

---

## 🛠 Technical Stack

- **Frontend:** React 19 + React Router v7 + Vite
- **Backend:** Node.js + Express + better-sqlite3
- **AI:** OpenAI GPT-4o-mini for message generation
- **Data:** 50 realistic test orders/couriers from Doha dataset

---

## ⚠️ Troubleshooting

| Issue | Solution |
|-------|----------|
| Port 3001 in use | Kill existing process or change PORT in `.env` |
| Frontend won't start | Run `npm install` in snoonu-app folder |
| API errors | Ensure backend is running first |
| Blank dashboard | Check browser console, refresh page |

---

*Built for Snoonu Hackathon — Operations, Customer Support & Logistics at Scale*
