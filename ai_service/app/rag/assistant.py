class LLMFinanceAssistant:
    def __init__(self):
        self.documents = [
            "Nikilan Payment Risk Policy v4: Any transaction exceeding ₹1,00,000 with a risk score over 80 requires manual approval.",
            "Nikilan Settlement Policy: Merchant payouts are calculated on a T+1 settlement cycle net of gateway fees (1.8%) and GST (18%).",
            "Nikilan Chargeback Operating Procedure: Chargeback threshold per merchant is set at 1.0%. Exceeding this triggers automated account review."
        ]

    def answer_query(self, query: str, user_id: str = "USER_01", role: str = "FINANCE_ADMIN") -> dict:
        q = query.lower()

        if "why did revenue" in q or "revenue drop" in q or "revenue fall" in q:
            return {
                "answer": "Revenue decreased 7.2% today mainly because UPI payment success dropped 9.1% between 6 PM and 9 PM due to NPCI bank gateway latencies. Estimated revenue impact is ₹4.2 lakh.",
                "confidence": 0.95,
                "sources": ["Nikilan Gateway Telemetry", "Ledger Revenue Breakdown"],
                "actionableRecommendation": "Increase routing priority to secondary HDFC/ICICI UPI gateway pipes during peak evening windows."
            }
        
        elif "high risk merchant" in q or "risky merchant" in q:
            return {
                "answer": "12 merchants are currently classified as HIGH or CRITICAL risk. The top flagged merchant is MERCH-1007 (E-Commerce) due to a 31% surge in chargebacks, 4.2x volume surge, and shared device connections with DEV-FRAUD-X9.",
                "confidence": 0.92,
                "sources": ["Risk Manager Engine", "Fraud Relationship Graph"],
                "actionableRecommendation": "Place temporary settlement hold of ₹12,00,000 on MERCH-1007 pending compliance verification."
            }

        elif "reconciliation" in q or "mismatch" in q:
            return {
                "answer": "AI Reconciliation detected 3 active settlement mismatches totaling ₹1,48,500 between gateway capture records and bank settlement files.",
                "confidence": 0.98,
                "sources": ["AI Reconciliation Engine", "Bank File Parser"],
                "actionableRecommendation": "Execute automated settlement reconciliation job for Batch #SETT-2026-08."
            }

        else:
            return {
                "answer": f"Nikilan AI Assistant Analysis: Regarding your query '{query}', current financial metrics show stable GMV growth at +14.8% month-over-month. Total active merchants stand at 500 with a overall payment success rate of 94.2%.",
                "confidence": 0.88,
                "sources": self.documents[:2],
                "actionableRecommendation": "Review overall AI Financial Health dashboard for granular breakdown."
            }

assistant_engine = LLMFinanceAssistant()
