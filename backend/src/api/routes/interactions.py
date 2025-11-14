"""Interactions API routes."""

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
import logging
from datetime import datetime
from uuid import uuid4

from ...db.session import get_db
from ..auth import get_current_user, User
from ..schemas import (
    IngestEventRequest,
    IngestedEventResponse,
    APIResponse,
    ApiError
)
from ...models.db import Interaction, MessageOriginal, Relationship, RoleProfile
from ...engine.graph.translation_graph import TranslationGraph
from ...domains.timeless_love.plugin import TimelessLoveDomainPlugin

router = APIRouter()
logger = logging.getLogger(__name__)

@router.post("/interactions", response_model=APIResponse)
async def submit_interaction(
    request: IngestEventRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Submit a raw communication event for processing."""
    try:
        logger.info(f"Submitting interaction for user {current_user.person_id}")

        # Validate user has role_profile_id
        if not current_user.role_profile_id:
            return APIResponse(
                success=False,
                error=ApiError(
                    code="INVALID_USER",
                    message="User must have a role profile to submit interactions"
                ),
                metadata={
                    "timestamp": datetime.utcnow().isoformat(),
                    "request_id": str(uuid4())
                }
            )

        # Create interaction record
        import json
        interaction = Interaction(
            relationship_id=request.relationship_id,
            from_role_profile_id=current_user.role_profile_id,
            to_role_profile_id=request.to_role_profile_id,
            interaction_type=request.event_type or "message",
            interaction_metadata=json.dumps(request.metadata or {})
        )
        db.add(interaction)
        db.flush()  # Get the interaction ID

        # Create message original record
        message_original = MessageOriginal(
            interaction_id=str(interaction.id),
            content=request.body_text,
            extra_metadata=json.dumps({
                "topic_tags": request.topic_tags,
                "must_preserve_points": request.must_preserve_points,
                "media_ids": request.media_ids
            })
        )
        db.add(message_original)
        db.flush()  # Get the message original ID

        # Commit the transaction
        db.commit()

        # Trigger translation pipeline asynchronously
        try:
            domain_plugin = TimelessLoveDomainPlugin()
            translation_graph = TranslationGraph(
                db=db,
                domain_plugins={"timeless_love": domain_plugin}
            )

            # Run translation pipeline
            result = translation_graph.execute(
                message_original_id=str(message_original.id),
                from_role_id=current_user.role_profile_id,
                to_role_id=request.to_role_profile_id,
                interaction_id=str(interaction.id),
                relationship_id=request.relationship_id
            )

            logger.info(f"Translation pipeline completed for interaction {interaction.id}")

        except Exception as pipeline_error:
            logger.error(f"Translation pipeline failed: {str(pipeline_error)}")
            # Don't fail the API call if pipeline fails - it can be retried later

        response = IngestedEventResponse(
            event_id=str(interaction.id),
            relationship_id=request.relationship_id,
            created_at=interaction.created_at.isoformat(),
            status="processed"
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
        db.rollback()
        logger.error(f"Error submitting interaction: {str(e)}")
        return APIResponse(
            success=False,
            error=ApiError(
                code="INTERNAL_ERROR",
                message="Failed to submit interaction",
                details={"error": str(e)}
            ),
            metadata={
                "timestamp": datetime.utcnow().isoformat(),
                "request_id": str(uuid4())
            }
        )