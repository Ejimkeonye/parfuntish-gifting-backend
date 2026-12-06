# Parfuntish Gifting — Backend API Contract (v1.0)

> **Single Source of Truth** for Web Frontend, Mobile App, and QA integration.

---

## 1. Environment & Connection Details

| Property | Value |
| :--- | :--- |
| **Base URL (Local)** | `http://localhost:5000` |
| **Base URL (Staging)** | `https://staging-api.parfuntish.com` *(TBD)* |
| **API Prefix** | `/api` |
| **Content-Type** | `application/json` |
| **Auth Scheme** | Bearer Token (`Authorization: Bearer <token>`) |

---

## 2. Standard Response Envelope

Every endpoint returns a uniform JSON envelope so frontend and mobile clients can handle state predictably.

### Success Response (`200 OK` / `201 Created`)

```json
{
  "success": true,
  "message": "Action completed successfully",
  "data": {}
}

 ```jSON
{
  "success": false,
  "message": "Descriptive error message",
  "errors": [
    {
      "field": "email",
      "message": "Valid email address is required"
    }
  ]
}
```

---

## 3. Endpoint Directory

| Module | Method | Endpoint | Auth Required | Description |
| :--- | :--- | :--- | :---: | :--- |
| **System** | `GET` | `/api/health` | No | Service health and uptime check |
| **Auth** | `POST` | `/api/auth/register` | No | Create a new user account |
| **Auth** | `POST` | `/api/auth/login` | No | Authenticate user and retrieve token |
| **Auth** | `GET` | `/api/auth/me` | **Yes** | Get authenticated user profile |
| **Wishlists** | `GET` | `/api/wishlists` | **Yes** | List all wishlists belonging to current user |
| **Wishlists** | `GET` | `/api/wishlists/:wishlistId` | No | View a public/shared wishlist by ID |
| **Wishlists** | `POST` | `/api/wishlists` | **Yes** | Create a new wishlist |
| **Wishlists** | `PATCH` | `/api/wishlists/:wishlistId` | **Yes** | Update wishlist metadata or visibility |
| **Wishlists** | `DELETE` | `/api/wishlists/:wishlistId` | **Yes** | Delete a wishlist |
| **Wishlists** | `POST` | `/api/wishlists/:wishlistId/items` | **Yes** | Add an item to a wishlist |
| **Wishlists** | `DELETE` | `/api/wishlists/:wishlistId/items/:itemId` | **Yes** | Remove an item from a wishlist |
| **Gifting** | `POST` | `/api/gifting/initiate` | No | Create a gift order and initialize Paystack checkout |
| **Gifting** | `GET` | `/api/gifting/verify/:reference` | No | Verify Paystack transaction and gift status |
| **Gifting** | `GET` | `/api/gifting/received` | **Yes** | List gifts received by the authenticated user |
| **Payments** | `POST` | `/api/payments/webhook` | Signature | Paystack webhook listener (`x-paystack-signature`) |

---

---

## 4. Authentication Endpoints

### 4.1 Register User
- **Endpoint:** `POST /api/auth/register`
- **Auth:** Public

**Request Body:**

```json
{
  "fullName": "Chidubem Dickson",
  "email": "dickson@example.com",
  "password": "StrongPassword123!"
}

```JSON
{
  "success": true,
  "message": "Account registered successfully",
  "data": {
    "user": {
      "id": "usr_01HXYZ",
      "fullName": "Chidubem Dickson",
      "email": "dickson@example.com",
      "createdAt": "2026-12-06T12:00:00.000Z"
    },
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
  }
}

```JSON
{
  "email": "dickson@example.com",
  "password": "StrongPassword123!"
}

```JSON
{
  "success": true,
  "message": "Login successful",
  "data": {
    "user": {
      "id": "usr_01HXYZ",
      "fullName": "Chidubem Dickson",
      "email": "dickson@example.com"
    },
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
  }
}

```JSON
{
  "success": true,
  "message": "User profile retrieved",
  "data": {
    "id": "usr_01HXYZ",
    "fullName": "Chidubem Dickson",
    "email": "dickson@example.com",
    "createdAt": "2026-12-06T12:00:00.000Z"
  }
}

---

### Next Piece: Section 5 (Wishlist Endpoints)

Paste this right below Section 4 and save (`Ctrl+S`):

```markdown

---

## 5. Wishlist Endpoints

### 5.1 Get My Wishlists
- **Endpoint:** `GET /api/wishlists`
- **Auth:** `Authorization: Bearer <token>`

**Response (`200 OK`):**

```json
{
  "success": true,
  "message": "Wishlists retrieved successfully",
  "data": [
    {
      "id": "wl_101",
      "ownerId": "usr_01HXYZ",
      "title": "Birthday Wishlist",
      "description": "Tech and lifestyle items for my birthday",
      "isPublic": true,
      "items": [
        {
          "id": "itm_501",
          "name": "Sony WH-1000XM5 Headphones",
          "price": 450000,
          "currency": "NGN",
          "imageUrl": "https://example.com/headphones.png",
          "productUrl": "https://store.example.com/sony-xm5",
          "status": "AVAILABLE"
        }
      ],
      "createdAt": "2026-12-06T12:15:00.000Z"
    }
  ]
}

```JSON
{
  "success": true,
  "message": "Wishlist retrieved successfully",
  "data": {
    "id": "wl_101",
    "title": "Birthday Wishlist",
    "description": "Tech and lifestyle items for my birthday",
    "ownerName": "Chidubem Dickson",
    "isPublic": true,
    "items": [
      {
        "id": "itm_501",
        "name": "Sony WH-1000XM5 Headphones",
        "price": 450000,
        "currency": "NGN",
        "imageUrl": "https://example.com/headphones.png",
        "productUrl": "https://store.example.com/sony-xm5",
        "status": "AVAILABLE"
      }
    ]
  }
}

```JSON
{
  "title": "Birthday Wishlist",
  "description": "Tech and lifestyle items for my birthday",
  "isPublic": true
}

```JSON
{
  "success": true,
  "message": "Wishlist created successfully",
  "data": {
    "id": "wl_101",
    "ownerId": "usr_01HXYZ",
    "title": "Birthday Wishlist",
    "description": "Tech and lifestyle items for my birthday",
    "isPublic": true,
    "items": [],
    "createdAt": "2026-12-06T12:15:00.000Z"
  }
}

```JSON
{
  "name": "Sony WH-1000XM5 Headphones",
  "price": 450000,
  "currency": "NGN",
  "imageUrl": "https://example.com/headphones.png",
  "productUrl": "https://store.example.com/sony-xm5"
}

```JSON
{
  "success": true,
  "message": "Item added to wishlist",
  "data": {
    "id": "itm_501",
    "wishlistId": "wl_101",
    "name": "Sony WH-1000XM5 Headphones",
    "price": 450000,
    "currency": "NGN",
    "imageUrl": "https://example.com/headphones.png",
    "productUrl": "https://store.example.com/sony-xm5",
    "status": "AVAILABLE"
  }
}

```JSON
{
  "success": true,
  "message": "Item removed from wishlist",
  "data": {
    "wishlistId": "wl_101",
    "itemId": "itm_501"
  }
}

---

## 6. Gifting & Paystack Payment Endpoints

### 6.1 Initiate Gift & Payment
- **Endpoint:** `POST /api/gifting/initiate`
- **Auth:** Public (guest gifting supported)

**Request Body:**

```json
{
  "wishlistId": "wl_101",
  "itemId": "itm_501",
  "gifterName": "Alex Okafor",
  "gifterEmail": "alex@example.com",
  "amount": 450000,
  "currency": "NGN",
  "message": "Happy Birthday! Enjoy the headphones."
}

```JSON
{
  "success": true,
  "message": "Gift payment initialized",
  "data": {
    "giftId": "gft_901",
    "reference": "PRF_1733487300_901",
    "status": "PENDING",
    "payment": {
      "provider": "paystack",
      "authorizationUrl": "[https://checkout.paystack.com/xyz123abc](https://checkout.paystack.com/xyz123abc)",
      "accessCode": "xyz123abc",
      "reference": "PRF_1733487300_901"
    }
  }
}

```JSON
{
  "success": true,
  "message": "Gift payment verified",
  "data": {
    "giftId": "gft_901",
    "reference": "PRF_1733487300_901",
    "paymentStatus": "PAID",
    "itemStatus": "GIFTED",
    "amount": 450000,
    "currency": "NGN",
    "paidAt": "2026-12-06T12:35:10.000Z"
  }
}

```JSON
{
  "success": true,
  "message": "Webhook processed",
  "data": {}
}