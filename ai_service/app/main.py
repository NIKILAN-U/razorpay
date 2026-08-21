from fastapi import FastAPI, HTTPException, Query
from pydantic import BaseModel
from typing import Optional, List
import datetime

from app.models.risk_model import risk_evaluator
from app.models.fraud_graph import fraud_graph_analyzer
from app.models.revenue_forecaster import revenue_forecaster
from app.models.smart_retry import smart_retry_model
from app.rag.assistant import assistant_engine

app = FastAPI(
    title="Nikilan Payment Risk & Financial ML Analytics Service",
    description="Machine Learning Service for Risk Scoring, Revenue Forecasting, Fraud Ring Network Analysis & Financial Analytics",
    version="1.0.0"
)

# Request Models
class RiskEvalRequest(BaseModel):
    transactionId: Optional[str] = "TX-DEFAULT"
    amount: float
    customerId: Optional[str] = "CUST-001"
    merchantId: Optional[str] = "MERCH-001"
    paymentMethod: Optional[str] = "UPI"
    deviceId: Optional[str] = "DEV-001"
    ipAddress: Optional[str] = "127.0.0.1"
    failedAttempts: Optional[int] = 0

class RetryRequest(BaseModel):
    amount: float
    paymentMethod: Optional[str] = "UPI"
    failureReason: Optional[str] = "Bank Gateway Timeout"

class AssistantRequest(BaseModel):
    query: str
    userId: Optional[str] = "USER_01"
    role: Optional[str] = "FINANCE_ADMIN"

@app.get("/health")
def health_check():
    return {
        "status": "HEALTHY",
        "service": "Nikilan Payment Financial Analytics ML Microservice",
        "models": ["risk-xgb-v4.2", "time-series-ensemble-v2", "smart-retry-xgb-v1.8"],
        "timestamp": datetime.datetime.utcnow().isoformat()
    }

@app.post("/api/v1/risk/evaluate")
def evaluate_risk(req: RiskEvalRequest):
    return risk_evaluator.predict_risk(req.dict())

@app.get("/api/v1/risk/fraud-graph")
def get_fraud_graph():
    return fraud_graph_analyzer.detect_fraud_rings()

@app.get("/api/v1/revenue/forecast")
def forecast_revenue(days: int = Query(30, ge=1, le=90)):
    return revenue_forecaster.forecast_cashflow(days)

@app.post("/api/v1/revenue/smart-retry")
def evaluate_smart_retry(req: RetryRequest):
    return smart_retry_model.predict_recovery(req.dict())

@app.post("/api/v1/assistant/query")
def ask_assistant(req: AssistantRequest):
    return assistant_engine.answer_query(req.query, req.userId, req.role)

@app.get("/api/v1/models/registry")
def get_model_registry():
    return {
        "models": [
            {
                "name": "XGBoost Risk Evaluator",
                "version": "risk-xgb-v4.2",
                "accuracy": 0.965,
                "precision": 0.942,
                "recall": 0.938,
                "f1Score": 0.940,
                "rocAuc": 0.982,
                "status": "ACTIVE"
            },
            {
                "name": "Time-Series Revenue Forecaster",
                "version": "time-series-ensemble-v2",
                "accuracy": 0.948,
                "mape": "3.2%",
                "status": "ACTIVE"
            },
            {
                "name": "NetworkX Fraud Ring Graph",
                "version": "graph-nx-v1.4",
                "cycleDetectionRate": "99.1%",
                "status": "ACTIVE"
            }
        ]
    }
