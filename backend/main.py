"""Main entry point for the relationshipos application."""

import uvicorn
from src.api.main import app

def main():
    """Run the FastAPI application."""
    print("Starting Timeless Love API server...")
    uvicorn.run(
        "src.api.main:app",
        host="0.0.0.0",
        port=8001,
        reload=True
    )

if __name__ == "__main__":
    main()
