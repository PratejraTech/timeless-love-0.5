"""API request/response schemas matching frontend expectations."""

from datetime import datetime
from typing import Optional, List, Dict, Any
from pydantic import BaseModel, Field
from uuid import UUID

# ==========================================
# REQUEST SCHEMAS (matching frontend)
# ==========================================

class IngestEventRequest(BaseModel):
    """POST /interactions request."""
    relationship_id: str = Field(..., description="Relationship context")
    to_role_profile_id: str = Field(..., description="Target recipient's role profile")
    body_text: str = Field(..., min_length=1, description="Raw message content")
    event_type: Optional[str] = Field(None, description="Event classification")
    topic_tags: Optional[List[str]] = Field(None, description="Content categorization")
    must_preserve_points: Optional[List[str]] = Field(None, description="Important points to preserve")
    media_ids: Optional[List[str]] = Field(None, description="Associated media")
    metadata: Optional[Dict[str, Any]] = Field(None, description="Additional metadata")

class FetchTimelineRequest(BaseModel):
    """GET /timeline request."""
    relationship_id: str = Field(..., description="Relationship context")
    cursor: Optional[str] = Field(None, description="Pagination cursor")
    limit: Optional[int] = Field(None, ge=1, le=100, description="Result limit")
    event_type: Optional[str] = Field(None, description="Filter by event type")
    date_from: Optional[str] = Field(None, description="Filter from date")
    date_to: Optional[str] = Field(None, description="Filter to date")

class MatchMemoriesRequest(BaseModel):
    """GET /memories/similar request."""
    relationship_id: str = Field(..., description="Relationship context")
    source_memory_id: Optional[str] = Field(None, description="Source memory for similarity")
    query_text: Optional[str] = Field(None, description="Query text for search")
    limit: Optional[int] = Field(None, ge=1, le=50, description="Result limit")
    similarity_threshold: Optional[float] = Field(None, ge=0.0, le=1.0, description="Similarity threshold")

# ==========================================
# RESPONSE SCHEMAS (matching frontend)
# ==========================================

class APIResponse(BaseModel):
    """Standard API response wrapper."""
    success: bool
    data: Optional[Any] = None
    error: Optional["ApiError"] = None
    metadata: Optional[Dict[str, Any]] = None

class ApiError(BaseModel):
    """API error details."""
    code: str
    message: str
    details: Optional[Dict[str, Any]] = None

class IngestedEventResponse(BaseModel):
    """POST /interactions response."""
    event_id: str
    relationship_id: str
    created_at: str
    status: str  # 'pending' | 'processed' | 'delivered' | 'scheduled'
    delivery_info: Optional[Dict[str, Any]] = None

class TimelineMessage(BaseModel):
    """Individual timeline message."""
    message_id: str
    relationship_id: str
    event_type: str
    display_text: str  # Already translated content
    created_at: str
    delivered_at: Optional[str] = None
    from_role: str  # 'parent' | 'child'
    from_name: str
    topic_tags: Optional[List[str]] = None
    media_urls: Optional[List[str]] = None
    emotional_tone: Optional[str] = None
    is_read: bool = False
    reactions: Optional[List[Dict[str, Any]]] = None

class TimelineResponse(BaseModel):
    """GET /timeline response."""
    messages: List[TimelineMessage]
    pagination: Dict[str, Any] = Field(..., description="Pagination info")

class SimilarMemory(BaseModel):
    """Individual similar memory result."""
    memory_id: str
    relationship_id: str
    snippet: str
    full_text: Optional[str] = None
    similarity_score: float
    created_at: str
    topic_tags: Optional[List[str]] = None
    from_role: str

class SimilarMemoriesResponse(BaseModel):
    """GET /memories/similar response."""
    results: List[SimilarMemory]
    query_context: Dict[str, Any]