from fastapi.testclient import TestClient

def test_register_user(client: TestClient):
    payload = {
        "email": "testuser@example.com",
        "password": "testpassword",
        "full_name": "Test User",
        "role": "employee",
        "is_active": True
    }
    response = client.post("/api/v1/auth/register", json=payload)
    assert response.status_code == 211 or response.status_code == 201
    data = response.json()
    assert data["email"] == "testuser@example.com"
    assert "id" in data
    assert "hashed_password" not in data

def test_login_user(client: TestClient):
    # Register first
    client.post("/api/v1/auth/register", json={
        "email": "testuser@example.com",
        "password": "testpassword",
        "full_name": "Test User"
    })
    
    # Login
    response = client.post("/api/v1/auth/login", data={
        "username": "testuser@example.com",
        "password": "testpassword"
    })
    assert response.status_code == 200
    data = response.json()
    assert "access_token" in data
    assert data["token_type"] == "bearer"

def test_get_me(client: TestClient):
    # Register and Login
    client.post("/api/v1/auth/register", json={
        "email": "testuser@example.com",
        "password": "testpassword",
        "full_name": "Test User"
    })
    login_response = client.post("/api/v1/auth/login", data={
        "username": "testuser@example.com",
        "password": "testpassword"
    })
    token = login_response.json()["access_token"]
    
    # Fetch profile
    headers = {"Authorization": f"Bearer {token}"}
    response = client.get("/api/v1/auth/me", headers=headers)
    assert response.status_code == 200
    assert response.json()["email"] == "testuser@example.com"
