"""Timeline API routes."""

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
import logging
from datetime import datetime
from uuid import uuid4
from typing import Optional

from ...db.session import get_db
from ..auth import get_current_user, User
from ..schemas import (
    FetchTimelineRequest,
    TimelineResponse,
    TimelineMessage,
    APIResponse,
    ApiError
)
from ...models.db import MessageTranslation, MessageOriginal, Interaction, RoleProfile
from sqlalchemy import and_

router = APIRouter()
logger = logging.getLogger(__name__)

@router.get("/timeline", response_model=APIResponse)
async def get_timeline(
    relationship_id: str,
    cursor: Optional[str] = None,
    limit: int = 20,
    event_type: Optional[str] = None,
    date_from: Optional[str] = None,
    date_to: Optional[str] = None,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Fetch role-appropriate timeline messages."""
    try:
        logger.info(f"Fetching timeline for relationship {relationship_id}, user {current_user.person_id}")

        # Validate user has role_profile_id
        if not current_user.role_profile_id:
            return APIResponse(
                success=False,
                error=ApiError(
                    code="INVALID_USER",
                    message="User must have a role profile to fetch timeline"
                ),
                metadata={
                    "timestamp": datetime.utcnow().isoformat(),
                    "request_id": str(uuid4())
                }
            )

        # Query MessageTranslation with joins to filter by relationship and role
        query = (
            db.query(
                MessageTranslation,
                MessageOriginal,
                Interaction,
                RoleProfile
            )
            .join(MessageOriginal, MessageTranslation.message_original_id == MessageOriginal.id)
            .join(Interaction, MessageOriginal.interaction_id == Interaction.id)
            .join(RoleProfile, MessageTranslation.to_role_profile_id == RoleProfile.id)
            .filter(
                and_(
                    Interaction.relationship_id == relationship_id,
                    MessageTranslation.to_role_profile_id == current_user.role_profile_id
                )
            )
            .order_by(MessageTranslation.created_at.desc())
        )

        # Apply pagination
        if cursor:
            # For simplicity, using created_at as cursor
            query = query.filter(MessageTranslation.created_at < cursor)

        query = query.limit(limit + 1)  # +1 to check if there are more

        results = query.all()

        messages = []
        has_more = len(results) > limit
        actual_results = results[:limit]

        for translation, original, interaction, to_role in actual_results:
            # Get the from_role information
            from_role_profile = (
                db.query(RoleProfile)
                .filter(RoleProfile.id == interaction.from_role_profile_id)
                .first()
            )

            # Parse metadata for topic tags
            import json
            metadata = json.loads(original.extra_metadata) if original.extra_metadata else {}

            message = TimelineMessage(
                message_id=str(translation.id),
                relationship_id=relationship_id,
                event_type=interaction.interaction_type,
                display_text=translation.content,
                created_at=translation.created_at.isoformat(),
                from_role=from_role_profile.role_name if from_role_profile else "unknown",
                from_name=from_role_profile.role_name if from_role_profile else "Unknown",  # TODO: Get actual name
                topic_tags=metadata.get("topic_tags", []),
                is_read=True  # TODO: Implement read status
            )
            messages.append(message)

        # Create pagination info
        next_cursor = None
        if has_more and actual_results:
            next_cursor = actual_results[-1][0].created_at.isoformat()

        response = TimelineResponse(
            messages=messages,
            pagination={
                "next_cursor": next_cursor,
                "has_more": has_more,
                "total_count": len(messages)
            }
        )

        return APIResponse(
            success=True,
            data=response,
            metadata={
                "timestamp": datetime.utcnow().isoformat(),
                "request_id": str(uuid4())
            }
        )

    except Exception as e:
        logger.error(f"Error fetching timeline: {str(e)}")
        return APIResponse(
            success=False,
            error=ApiError(
                code="INTERNAL_ERROR",
                message="Failed to fetch timeline",
                details={"error": str(e)}
            ),
            metadata={
                "timestamp": datetime.utcnow().isoformat(),
                "request_id": str(uuid4())
            }
        )