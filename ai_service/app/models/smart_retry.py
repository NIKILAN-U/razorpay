class SmartRetryModel:
    def __init__(self):
        self.model_version = "smart-retry-xgb-v1.8"

    def predict_recovery(self, data: dict) -> dict:
        amount = float(data.get("amount", 5000))
        instrument = str(data.get("paymentMethod", "UPI")).upper()
        failure_reason = str(data.get("failureReason", "Bank Gateway Timeout"))

        upi_probability = 0.86 if "Timeout" in failure_reason else 0.65
        card_probability = 0.61 if "Latency" in failure_reason else 0.45

        recommended_strategy = "Retry using UPI after 10 minutes" if upi_probability > 0.8 else "Send automated payment link with alternative instrument options"

        return {
            "retrySuccessProbability": round(upi_probability, 2),
            "instrumentBreakdown": {
                "UPI": round(upi_probability, 2),
                "CARD": round(card_probability, 2),
                "NETBANKING": 0.55
            },
            "timingRecommendation": {
                "immediate": 0.42,
                "after_10_min": round(upi_probability, 2),
                "after_1_hour": 0.72
            },
            "recommendedStrategy": recommended_strategy,
            "estimatedRecoverableAmount": round(amount * upi_probability, 2),
            "modelVersion": self.model_version
        }

smart_retry_model = SmartRetryModel()
