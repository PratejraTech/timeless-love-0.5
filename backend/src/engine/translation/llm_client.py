"""OpenAI integration with structured output."""

import os
from typing import Any, Optional

from openai import OpenAI
from pydantic import BaseModel


class LLMClient:
    """OpenAI client with structured output support."""

    def __init__(
        self,
        api_key: Optional[str] = None,
        model: str = "gpt-4",
        temperature: float = 0.7,
    ):
        """Initialize LLM client.

        Args:
            api_key: OpenAI API key (from env if None)
            model: Model to use
            temperature: Temperature for generation
        """
        self.api_key = api_key or os.getenv("OPENAI_API_KEY")
        if not self.api_key:
            raise ValueError("OpenAI API key must be provided via parameter or OPENAI_API_KEY env var")

        self.client = OpenAI(api_key=self.api_key)
        self.model = model
        self.temperature = temperature

    def generate_structured(
        self,
        prompt: str,
        system_prompt: str,
        response_schema: type[BaseModel],
        **kwargs: Any,
    ) -> BaseModel:
        """Generate structured output using OpenAI structured output.

        Args:
            prompt: User prompt
            system_prompt: System prompt
            response_schema: Pydantic model for response structure
            **kwargs: Additional arguments for completion

        Returns:
            Parsed response as Pydantic model
        """
        # Use OpenAI structured output
        response = self.client.beta.chat.completions.parse(
            model=self.model,
            messages=[
                {"role": "system", "content": system_prompt},
                {"role": "user", "content": prompt},
            ],
            response_format=response_schema,
            temperature=self.temperature,
            **kwargs,
        )

        # Parse response
        parsed = response.choices[0].message.parsed
        if not parsed:
            raise ValueError("Failed to parse structured response from LLM")

        return parsed

    def generate_text(
        self,
        prompt: str,
        system_prompt: str,
        **kwargs: Any,
    ) -> str:
        """Generate text output.

        Args:
            prompt: User prompt
            system_prompt: System prompt
            **kwargs: Additional arguments for completion

        Returns:
            Generated text
        """
        response = self.client.chat.completions.create(
            model=self.model,
            messages=[
                {"role": "system", "content": system_prompt},
                {"role": "user", "content": prompt},
            ],
            temperature=self.temperature,
            **kwargs,
        )

        return response.choices[0].message.content or ""

