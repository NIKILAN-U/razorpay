import networkx as nx

class FraudGraphAnalyzer:
    def __init__(self):
        self.graph = nx.Graph()

    def build_sample_graph(self):
        self.graph.clear()
        # Seed fraud network relationships
        edges = [
            ("CUST-5011", "DEV-FRAUD-X9", {"relation": "SHARED_DEVICE", "weight": 0.95}),
            ("CUST-5022", "DEV-FRAUD-X9", {"relation": "SHARED_DEVICE", "weight": 0.95}),
            ("CUST-5033", "DEV-FRAUD-X9", {"relation": "SHARED_DEVICE", "weight": 0.95}),
            ("DEV-FRAUD-X9", "192.168.10.45", {"relation": "SUSPICIOUS_NETWORK", "weight": 0.90}),
            ("192.168.10.45", "MERCH-1007", {"relation": "SUSPICIOUS_MERCHANT", "weight": 0.88}),
            ("CUST-5044", "rahul.fraud@paytm", {"relation": "SUSPICIOUS_LINK", "weight": 0.92}),
        ]
        for src, dst, attr in edges:
            self.graph.add_edge(src, dst, **attr)

    def detect_fraud_rings(self) -> dict:
        self.build_sample_graph()
        connected_components = [list(c) for c in nx.connected_components(self.graph)]
        
        # Calculate centrality to find key fraud ring originators
        centrality = nx.degree_centrality(self.graph)
        top_hubs = sorted(centrality.items(), key=lambda x: x[1], reverse=True)[:3]

        return {
            "totalEntities": self.graph.number_of_nodes(),
            "totalRelationships": self.graph.number_of_edges(),
            "detectedFraudRingsCount": len([c for c in connected_components if len(c) >= 3]),
            "connectedRings": connected_components,
            "topFraudHubs": [{"node": hub[0], "centralityScore": round(hub[1], 3)} for hub in top_hubs]
        }

fraud_graph_analyzer = FraudGraphAnalyzer()
