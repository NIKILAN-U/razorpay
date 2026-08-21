# Nikilan Payment AI Intelligence Platform

**Author**: Nikilan U  
**System Architecture**: Fintech Platform Engineering, ML Analytics & Real-Time Risk Control System  
**Repository**: [https://github.com/NIKILAN-U/razorpay.git](https://github.com/NIKILAN-U/razorpay.git)

---

## 📌 Executive Summary

The **Nikilan Payment AI Intelligence Platform** is a fintech analytics and real-time risk control system built directly on top of the Nikilan Payment Gateway. It integrates machine learning, graph network analysis, time-series revenue forecasting, double-entry financial ledger accounting, and explainable AI (XAI) risk control into a unified control panel.

---

## 🏛 System Architecture & Core Modules

### 1. AI Finance Tracker Module
- **Double-Entry Financial Ledger**: Tracks GMV, Net Gateway Revenue, Gateway Margin (1.8%), Refunds, Chargebacks, Expected Settlements, and Merchant Payouts.
- **Cashflow Forecasting Engine**: Ensemble time-series forecasting across 1, 3, 7, 30, and 90-day horizons with 95% statistical confidence corridors.
- **Automated Financial Reconciliation**: Multi-ledger reconciliation engine matching `Transactions ↔ Orders ↔ Refunds ↔ Settlements ↔ Bank Records` to detect settlement shortfalls, duplicate refunds, and fee mismatches by severity (`LOW`, `MEDIUM`, `HIGH`, `CRITICAL`).

### 2. AI Risk Manager Module
- **Multi-Dimensional Risk Scoring Engine**: XGBoost classifier calculating multi-dimensional risk scores (0–100) across Transaction, Customer, Merchant, Device, Payout, and Chargeback risk.
- **Explainable AI (XAI) Diagnostics**: Human-readable feature attributions itemizing reasons for elevated risk scores.
- **Velocity & Network Anomaly Detection**: Identifies transaction volume surges (24x customer baseline), rapid failure rates, and proxy IP network clusters.
- **Graph Network Fraud Ring Analyzer**: NetworkX graph visualizer mapping multi-hop entity relationships (`CUSTOMER`, `DEVICE`, `IP`, `UPI`, `MERCHANT`) to uncover organized fraud rings.
- **Fintech Policy & Human Approval Engine**: Enforces strict policy safety rules (`ALLOW`, `MONITOR`, `STEP-UP`, `MANUAL REVIEW`, `HOLD`, `BLOCK`). High-risk/high-value actions require human approval with immutable audit trails.

### 3. AI Revenue Controller Module
- **Live "Revenue at Risk" Monitor**: Real-time leakage monitoring quantifying revenue lost to payment failures, checkout abandonment, chargebacks, and gateway latency.
- **Smart Retry ML Engine**: Machine learning model estimating payment recovery probabilities (UPI vs Card) and recommending optimal retry windows.
- **Merchant Revenue Intelligence**: Performance matrix monitoring merchant volume, growth %, refund rates, risk category, and recoverable revenue opportunity.

### 4. Natural Language Assistant & RAG Interface
- RAG financial assistant answering policy & ledger analytics questions with document citations and actionable recommendations.

### 5. Immutable Financial Audit Trail
- Append-only audit log recording `user_id`, `timestamp`, `action`, `reason`, `model_version`, `prediction`, `confidence`, `policy_decision`, `approval_status`, `action_result`.

---

## 🛠 Technology Stack

- **Frontend**: React, TypeScript, Vite, Tailwind CSS, Recharts.
- **Backend Service**: Node.js, Express, TypeScript, SQLite / PostgreSQL Ledger DB, WebSockets / SSE stream.
- **Machine Learning Microservice**: Python 3.11, FastAPI, XGBoost, Scikit-learn, NetworkX, Pandas.
- **Container Infrastructure**: Docker, Docker Compose, Nginx.

---

## 🚀 Installation & Setup Instructions

### Prerequisites
- Node.js (v18+)
- Python (3.10+)

### 1. Backend Service Setup
```bash
cd backend
npm install
npx ts-node src/index.ts
```
*Runs on `http://localhost:5000`*

### 2. ML Analytics Service Setup
```bash
cd ai_service
pip install -r requirements.txt
uvicorn app.main:app --host 127.0.0.1 --port 8000
```
*Runs on `http://127.0.0.1:8000`*

### 3. Frontend Dashboard Setup
```bash
cd frontend
npm install
npm run dev
```
*Runs on `http://localhost:3000`*

### 4. Docker Deployment
```bash
docker-compose up --build
```
