import pytest

pytestmark = pytest.mark.asyncio(loop_scope="session")


async def test_health_check(client):
    response = await client.get("/health")
    assert response.status_code == 200
    assert response.json() == {"status": "ok"}


async def test_public_projects_list_empty(client):
    response = await client.get("/api/v1/projects")
    assert response.status_code == 200
    body = response.json()
    assert body["items"] == []
    assert body["total"] == 0


async def test_admin_routes_require_auth(client):
    response = await client.post("/api/v1/projects", json={"name": "Test"})
    assert response.status_code == 401


async def test_login_with_bad_credentials_fails(client):
    response = await client.post(
        "/api/v1/auth/login", json={"email": "nobody@example.com", "password": "wrong"}
    )
    assert response.status_code == 401
