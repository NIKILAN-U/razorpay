# Nikilan Payment AI Financial Intelligence Platform

> **Modern 2026 Fintech Architecture** built on top of Nikilan Payment Gateway featuring three major AI modules: **AI Finance Tracker**, **AI Risk Manager**, and **AI Revenue Controller**.

---

## 🚀 Key Features & Architectural Modules

### 1. AI Finance Tracker
- **Ledger Financial Overview**: Track GMV, Net Revenue, Gateway Margin, Refunds, Chargebacks, Settlements, Expected Payouts, Cash Inflow vs Outflow.
- **Cashflow Forecasting**: Time-series forecasting (1, 3, 7, 30, 90 days) with 95% confidence corridors (`₹11.6 Cr - ₹13.2 Cr`).
- **AI Financial Reconciliation**: Automated reconciliation matching `Transactions ↔ Orders ↔ Refunds ↔ Settlements ↔ Bank Records` detecting missing transactions, duplicate refunds, and settlement shortfalls tagged by severity (`LOW`, `MEDIUM`, `HIGH`, `CRITICAL`).

### 2. AI Risk Manager
- **Multi-Dimensional Risk Scoring**: XGBoost model evaluating Transaction Risk, Customer Risk, Merchant Risk, Device Risk, Payout Risk, Account Takeover Risk, Chargeback Risk (0-100 score).
- **Explainable AI (XAI)**: Itemized diagnostic reasons for every risk score decision.
- **Velocity & Network Anomaly Engine**: Detects amount surges (24x customer baseline), rapid payment failures, and suspicious network proxy IP clusters.
- **Graph-Based Fraud Ring Detector**: NetworkX visual entity graph mapping multi-hop relationships (`CUSTOMER`, `DEVICE`, `IP`, `UPI`, `MERCHANT`).
- **Fintech Safety & Policy Engine**: Enforces strict policy checks (`ALLOW`, `MONITOR`, `STEP-UP`, `MANUAL REVIEW`, `HOLD`, `BLOCK`). Prevents LLMs from directly executing financial actions. High risk/value actions require human approval with immutable audit logs.

### 3. AI Revenue Controller
- **Live "Revenue at Risk" Monitor**: Real-time leakage metric calculating loss from failed payments, checkout abandonment, chargeback risk, and routing latency.
- **Smart Retry ML Engine**: Predicts optimal retry payment instruments (UPI vs Card probabilities) and timing windows.
- **Merchant Revenue Intelligence**: Performance matrix monitoring merchant volume, growth %, refund rates, risk category, and recoverable revenue opportunity.

### 4. AI Assistant & RAG Interface
- **Natural Language Q&A**: Answers financial queries ("Why did revenue fall today?", "Show high-risk merchants") with RAG policy document citations and actionable recommendations.

---

## 🛠 Tech Stack

- **Frontend**: React, TypeScript, Vite, Tailwind CSS, Recharts.
- **Backend API**: Node.js, Express, TypeScript, SQLite / PostgreSQL Ledger DB, WebSockets / SSE stream.
- **AI / ML Microservice**: Python 3.11, FastAPI, XGBoost, Scikit-learn, NetworkX.
- **Infrastructure & Containerization**: Docker, Docker Compose, Nginx.

---

## ⚡ Quick Start (Local Development)

### 1. Backend Server & Synthetic Data Seed
```bash
cd backend
npm install
npm run dev
```
*The backend automatically seeds 300+ realistic synthetic transactions, merchants, fraud rings, and recommendations on boot if the database is empty.*

### 2. Python AI ML Microservice
```bash
cd ai_service
pip install -r requirements.txt
uvicorn app.main:app --host 127.0.0.1 --port 8000
```

### 3. Frontend Dashboard
```bash
cd frontend
npm install
npm run dev
```
*Access the UI at `http://localhost:3000`*

---

## 🐳 Docker Deployment

To run the complete production containerized stack:
```bash
docker-compose up --build
```
- **Control Center UI**: `http://localhost:3000`
- **Backend REST API**: `http://localhost:5000/api/v1`
- **FastAPI ML Microservice**: `http://localhost:8000/docs`
