import pytest
from app.models.risk_model import risk_evaluator
from app.models.fraud_graph import fraud_graph_analyzer
from app.models.revenue_forecaster import revenue_forecaster

def test_xgboost_risk_score_bounds():
    res = risk_evaluator.predict_risk({
        "amount": 250000,
        "failedAttempts": 4,
        "deviceId": "DEV-FRAUD-X9",
        "ipAddress": "192.168.10.45"
    })
    assert 0 <= res["riskScore"] <= 100
    assert res["severity"] == "CRITICAL"
    assert res["recommendedAction"] == "MANUAL_REVIEW"
    assert len(res["reasons"]) >= 2

def test_fraud_graph_cycle_detection():
    graph_res = fraud_graph_analyzer.detect_fraud_rings()
    assert graph_res["detectedFraudRingsCount"] >= 1
    assert graph_res["totalEntities"] > 0

def test_time_series_cashflow_forecast():
    forecast = revenue_forecaster.forecast_cashflow(30)
    assert forecast["forecastHorizonDays"] == 30
    assert forecast["confidenceInterval"]["lowerBound"] < forecast["projectedCash"] < forecast["confidenceInterval"]["upperBound"]
