# Parfuntish Gifting — Backend API Contract (v1)

**Base URL (Local):** `http://localhost:5000`  
**Content-Type:** `application/json`  
**Authentication:** Bearer Token (`Authorization: Bearer <token>`) for protected routes.

---

## Standard Response Envelope

All endpoints return a consistent JSON structure:

### Success Response
```json
{
  "success": true,
  "message": "Action completed successfully",
  "data": {}
}