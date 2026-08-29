"""Test fixtures. Requires a real Postgres instance (DATABASE_URL env var) —
see docs/DEPLOYMENT.md#cicd. SQLite is intentionally not used as a test
substitute: the schema relies on Postgres-specific types (UUID, ARRAY) that
don't behave the same way elsewhere, and this project deliberately avoids
maintaining two schema dialects.
"""
import pytest_asyncio
from httpx import ASGITransport, AsyncClient

from app.db.session import AsyncSessionLocal, engine
from app.main import app
from app.models import Base


@pytest_asyncio.fixture(scope="session", autouse=True)
async def _create_schema():
    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.create_all)
    yield
    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.drop_all)


@pytest_asyncio.fixture
async def client():
    transport = ASGITransport(app=app)
    async with AsyncClient(transport=transport, base_url="http://test") as ac:
        yield ac


@pytest_asyncio.fixture
async def db_session():
    async with AsyncSessionLocal() as session:
        yield session
