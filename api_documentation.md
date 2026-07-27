# SkillSwap REST API Documentation

Detailed REST API specifications for the SkillSwap backend services.

## Base URL
All API requests are prefixed with:
`http://localhost:5000/api`

---

## 1. Authentication & Security
Manage signups, OTP verifications, logins, and password resets.

### Sign Up User
- **URL**: `/auth/signup`
- **Method**: `POST`
- **Access**: Public
- **Body**:
```json
{
  "name": "John Doe",
  "username": "johndoe",
  "email": "john@example.com",
  "password": "password123",
  "role": "student"
}
```

### Verify Email OTP
- **URL**: `/auth/verify-email`
- **Method**: `POST`
- **Access**: Public
- **Body**:
```json
{
  "email": "john@example.com",
  "otp": "123456"
}
```

### Login User
- **URL**: `/auth/login`
- **Method**: `POST`
- **Access**: Public
- **Body**:
```json
{
  "emailOrUsername": "johndoe",
  "password": "password123",
  "rememberMe": true
}
```

### Get Current User Profile
- **URL**: `/auth/me`
- **Method**: `GET`
- **Access**: Protected (Student / Teacher / Admin)

---

## 2. Skill Listings
Create, edit, and search skill offerings.

### Create Skill Listing
- **URL**: `/skills`
- **Method**: `POST`
- **Access**: Protected (Teacher)
- **Body (Multipart/Form-Data)**:
  - `title`: string
  - `description`: string
  - `category`: string (Category ID)
  - `experienceLevel`: "beginner" | "intermediate" | "expert"
  - `language`: string
  - `availability`: string
  - `images`: File[] (optional)
  - `certificates`: File[] (optional)

### Browse & Search Skills
- **URL**: `/skills`
- **Method**: `GET`
- **Access**: Public
- **Query Parameters**:
  - `search`: search term matching title/description
  - `category`: Category slug/ID
  - `experienceLevel`: level
  - `sort`: "rating" | "newest" | "title"
  - `page`: number (default 1)

---

## 3. Session Bookings
Coordinate schedules and video calls.

### Request Session Booking
- **URL**: `/bookings`
- **Method**: `POST`
- **Access**: Protected (Student)
- **Body**:
```json
{
  "skillId": "skill_mongo_id_123",
  "date": "2026-08-01",
  "timeSlot": {
    "start": "10:00",
    "end": "11:00"
  }
}
```

### Accept Session Request
- **URL**: `/bookings/:id/accept`
- **Method**: `PUT`
- **Access**: Protected (Teacher Only)

### Propose Reschedule
- **URL**: `/bookings/:id/reschedule`
- **Method**: `PUT`
- **Access**: Protected (Student / Teacher)
- **Body**:
```json
{
  "date": "2026-08-02",
  "timeSlot": {
    "start": "14:00",
    "end": "15:00"
  },
  "reason": "Prior conflict"
}
```

---

## 4. Live Chat
Direct real-time conversations.

### Send Message
- **URL**: `/chat`
- **Method**: `POST`
- **Access**: Protected
- **Body (Multipart/Form-Data)**:
  - `receiverId`: string
  - `content`: string (optional)
  - `image`: File (optional attachment)

### Load Message Logs
- **URL**: `/chat/messages/:receiverId`
- **Method**: `GET`
- **Access**: Protected

---

## 5. Administrative Moderation
Admin control panel actions.

### Get Analytics Metrics
- **URL**: `/admin/analytics`
- **Method**: `GET`
- **Access**: Protected (Admin Only)

### Suspend / Activate Account
- **URL**: `/admin/users/:id/suspend`
- **Method**: `PUT`
- **Access**: Protected (Admin Only)

### Approve Skill Listing
- **URL**: `/admin/skills/:id/approve`
- **Method**: `PUT`
- **Access**: Protected (Admin Only)

### Submit Abuse Report (User Facing)
- **URL**: `/admin/reports`
- **Method**: `POST`
- **Access**: Protected (Student / Teacher)
```json
{
  "targetUserId": "user_id_to_report",
  "reason": "Scamming",
  "description": "User requested off-platform payments."
}
```
