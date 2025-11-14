"""FastAPI application for the relational translation engine."""

from fastapi import FastAPI, HTTPException, Depends, Request
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session
import logging

from ..db.session import get_db
from .routes import interactions, timeline, memories
from .auth import get_current_user, User
from .schemas import APIResponse

# Configure logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

# Create FastAPI app
app = FastAPI(
    title="Timeless Love API",
    description="Relational translation engine for family communication",
    version="1.0.0",
)

# Add CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # Configure appropriately for production
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include routers
app.include_router(
    interactions.router,
    prefix="/api/v1",
    tags=["interactions"],
)
app.include_router(
    timeline.router,
    prefix="/api/v1",
    tags=["timeline"],
)
app.include_router(
    memories.router,
    prefix="/api/v1",
    tags=["memories"],
)

@app.get("/health")
async def health_check():
    """Health check endpoint."""
    return {"status": "healthy"}

@app.get("/")
async def root():
    """Root endpoint."""
    return {"message": "Timeless Love API"}

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)