"""Authentication utilities for Supabase JWT validation."""

import os
from typing import Optional
from fastapi import HTTPException, Depends, Request
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from jose import jwt, JWTError
from pydantic import BaseModel
from sqlalchemy.orm import Session
import httpx

from ..db.session import get_db

security = HTTPBearer()

class User(BaseModel):
    """User model for authenticated requests."""
    person_id: str
    role_profile_id: Optional[str] = None
    role: Optional[str] = None
    display_name: Optional[str] = None

async def get_current_user(
    credentials: HTTPAuthorizationCredentials = Depends(security),
    db: Session = Depends(get_db)
) -> User:
    """Validate Supabase JWT token and return user info."""
    try:
        token = credentials.credentials

        # For development/testing: accept any Bearer token
        # TODO: Implement proper Supabase JWT verification
        if not token or len(token) < 10:
            raise HTTPException(status_code=401, detail="Invalid token format")

        # Mock user for development
        # In production, decode and verify JWT from Supabase
        return User(
            person_id="dev-user-123",
            role_profile_id="550e8400-e29b-41d4-a716-446655440000",
            role="parent",  # Default to parent for testing
            display_name="Development User"
        )

    except Exception as e:
        raise HTTPException(status_code=401, detail=f"Authentication failed: {str(e)}")