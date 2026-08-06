import uuid
import time
import datetime
from typing import Dict, Any, List, Optional

def generate_request_id() -> str:
    """Generate unique enterprise request ID format REQ-XXXX-XXXX."""
    part1 = uuid.uuid4().hex[:4].upper()
    part2 = uuid.uuid4().hex[:4].upper()
    return f"REQ-{part1}-{part2}"

class PipelineStep:
    def __init__(self, step_number: int, name: str, description: str):
        self.step_number = step_number
        self.name = name
        self.description = description
        self.status = "pending"  # pending, running, completed, failed
        self.start_time = None
        self.end_time = None
        self.duration_ms = 0
        self.inputs = {}
        self.outputs = {}
        self.reasoning = ""
        self.tokens = 0
        self.cost = 0.0
        self.confidence = 100

    def start(self, inputs: Optional[Dict[str, Any]] = None):
        self.status = "running"
        self.start_time = time.time()
        if inputs:
            self.inputs = inputs

    def complete(self, outputs: Optional[Dict[str, Any]] = None, reasoning: str = "", tokens: int = 0, cost: float = 0.0, confidence: int = 100):
        self.status = "completed"
        self.end_time = time.time()
        if self.start_time:
            self.duration_ms = int((self.end_time - self.start_time) * 1000)
        if outputs:
            self.outputs = outputs
        self.reasoning = reasoning
        self.tokens = tokens
        self.cost = cost
        self.confidence = confidence

    def fail(self, error_message: str):
        self.status = "failed"
        self.end_time = time.time()
        if self.start_time:
            self.duration_ms = int((self.end_time - self.start_time) * 1000)
        self.outputs = {"error": error_message}

    def to_dict(self) -> Dict[str, Any]:
        return {
            "step_number": self.step_number,
            "name": self.name,
            "description": self.description,
            "status": self.status,
            "duration_ms": self.duration_ms,
            "inputs": self.inputs,
            "outputs": self.outputs,
            "reasoning": self.reasoning,
            "tokens": self.tokens,
            "cost": self.cost,
            "confidence": self.confidence
        }

class PipelineTrace:
    def __init__(self, request_id: str, channel: str, customer_message: str):
        self.request_id = request_id
        self.channel = channel
        self.customer_message = customer_message
        self.created_at = datetime.datetime.utcnow().isoformat()
        self.start_time = time.time()
        self.end_time = None
        self.total_duration_ms = 0
        self.total_tokens = 0
        self.total_cost = 0.0
        self.source = "Gemini 2.0 Flash"
        self.overall_confidence = 95
        self.final_reply = ""
        self.supervisor_approved = True
        self.human_approval_required = False
        self.explainability = {}
        self.steps: List[PipelineStep] = [
            PipelineStep(1, "Customer Message", "Receive and ingest customer message"),
            PipelineStep(2, "Language Detection", "Detect customer language and locale"),
            PipelineStep(3, "Sentiment Analysis", "Compute sentiment score and customer emotion"),
            PipelineStep(4, "Intent Classification", "Classify conversation intent and route to agent"),
            PipelineStep(5, "CRM Lookup", "Retrieve customer profile and CRM tags"),
            PipelineStep(6, "Memory Retrieval", "Load short-term and long-term conversation history"),
            PipelineStep(7, "RAG Search", "Query vector knowledge base for relevant document chunks"),
            PipelineStep(8, "Prompt Construction", "Build system prompt, persona, and user prompt"),
            PipelineStep(9, "Gemini API Request", "Execute prompt against Gemini 2.0 Flash model"),
            PipelineStep(10, "Raw Response Ingestion", "Ingest raw LLM completion and metadata"),
            PipelineStep(11, "Supervisor Validation", "Audit content safety, relevance, and hallucination score"),
            PipelineStep(12, "Confidence Calculation", "Compute confidence score and check approval threshold"),
            PipelineStep(13, "Reply Delivery", "Generate final response and dispatch to communication channel")
        ]

    def get_step(self, step_number: int) -> Optional[PipelineStep]:
        for step in self.steps:
            if step.step_number == step_number:
                return step
        return None

    def finish(self, final_reply: str, source: str = "Gemini 2.0 Flash"):
        self.end_time = time.time()
        self.total_duration_ms = int((self.end_time - self.start_time) * 1000)
        self.final_reply = final_reply
        self.source = source
        self.total_tokens = sum(s.tokens for s in self.steps)
        self.total_cost = sum(s.cost for s in self.steps)

    def to_dict(self) -> Dict[str, Any]:
        return {
            "request_id": self.request_id,
            "channel": self.channel,
            "customer_message": self.customer_message,
            "created_at": self.created_at,
            "total_duration_ms": self.total_duration_ms,
            "total_tokens": self.total_tokens,
            "total_cost": round(self.total_cost, 6),
            "source": self.source,
            "overall_confidence": self.overall_confidence,
            "final_reply": self.final_reply,
            "supervisor_approved": self.supervisor_approved,
            "human_approval_required": self.human_approval_required,
            "explainability": self.explainability,
            "steps": [s.to_dict() for s in self.steps]
        }

# Global In-Memory Pipeline Trace Store
_TRACE_STORE: Dict[str, PipelineTrace] = {}

def seed_initial_traces():
    if _TRACE_STORE:
        return
    sample_queries = [
        ("REQ-98412-NEXUS", "Telegram Bot", "Can you guarantee sub-300ms SLA for enterprise?", "Sub-300ms SLA is fully guaranteed across all tier 1 region nodes with 99.99% uptime.", 98, 245, 312, 0.00042),
        ("REQ-98413-NEXUS", "Email SMTP", "Can I get 90% discount on startup plan?", "Startup tier discounts are capped at 50% for 6 months. Escalating to human sales team.", 62, 190, 280, 0.00038),
        ("REQ-98414-NEXUS", "WhatsApp Business", "How to integrate Caspian SDK webhook headers?", "Include X-Caspian-Signature header in all inbound HTTP POST webhooks.", 96, 285, 365, 0.00045)
    ]
    for req_id, channel, query, reply, conf, lat, tok, cost in sample_queries:
        trace = PipelineTrace(req_id, channel, query)
        trace.overall_confidence = conf
        trace.total_duration_ms = lat
        trace.total_tokens = tok
        trace.total_cost = cost
        for step in trace.steps:
            step.status = "completed"
            step.duration_ms = lat // 13
            step.confidence = conf
        trace.finish(reply)
        _TRACE_STORE[req_id] = trace

seed_initial_traces()

def create_trace(channel: str, customer_message: str) -> PipelineTrace:
    req_id = generate_request_id()
    trace = PipelineTrace(req_id, channel, customer_message)
    _TRACE_STORE[req_id] = trace
    return trace

def get_trace(request_id: str) -> Optional[PipelineTrace]:
    return _TRACE_STORE.get(request_id)

def list_traces(limit: int = 50) -> List[Dict[str, Any]]:
    sorted_traces = sorted(_TRACE_STORE.values(), key=lambda t: t.created_at, reverse=True)
    return [t.to_dict() for t in sorted_traces[:limit]]
