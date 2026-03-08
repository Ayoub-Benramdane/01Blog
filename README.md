# 01Blog Platform

A modern full-stack **blogging platform** built with **Spring Boot** and **Angular**, supporting posts, comments, follows, notifications, and admin moderation.

---

# Tech Stack

### Backend

* **Java 21**
* **Spring Boot**
* **Spring Security + JWT**
* **Spring Data JPA**
* **PostgreSQL**
* **WebSocket (notifications)**
* **Lombok**

### Frontend

* **Angular 21**
* **TypeScript**
* **RxJS**
* **Standalone Components**

### DevOps

* Git
* REST API architecture
* Environment configuration

---

# Features

### Authentication

* User registration
* Login with JWT authentication
* Secure password hashing
* Protected routes

### Posts

* Create posts
* Edit and delete posts
* Explore feed
* Home feed (following users)
* Infinite scrolling

### Social

* Follow / Unfollow users
* User profiles
* Followers & following lists

### Interactions

* Like posts
* Bookmark posts
* Comment on posts

### Notifications

* Follow notifications
* Like notifications
* Comment notifications
* Real-time updates

### Admin Panel

* Moderate posts
* Manage users
* Review reports

---

# Project Architecture

```
Backend (Spring Boot)
│
├── controller
├── service
├── repository
├── model
├── dto
├── security
└── config
```

```
Frontend (Angular)
│
├── components
├── services
├── models
├── guards
└── shared
```

---

# API Overview

Example endpoints:

```
POST /api/auth/register
POST /api/auth/login

GET /api/posts/explore
POST /api/posts
DELETE /api/posts/{id}

POST /api/users/{id}/follow

GET /api/notifications
```

---

# Installation

## 1 Clone repository

```
git clone https://github.com/Ayoub-Benramdane/01Blog
cd 01Blog
```

---

## 2 Backend Setup

```
cd backend
./mvnw spring-boot:run
```

Backend runs on:

```
http://localhost:8080
```

---

## 3 Frontend Setup

```
cd frontend
npm install
ng serve
```

Frontend runs on:

```
http://localhost:4200
```

---

# Environment Variables

Example backend configuration:

```
spring.datasource.url=jdbc:postgresql://localhost:5432/blog
spring.datasource.username=postgres
spring.datasource.password=******

jwt.secret=YOUR_SECRET
jwt.expiration=86400000
```

---

# Future Improvements

* Redis caching
* Docker containerization
* Email notifications
* Image optimization
* Search functionality
* Two-factor authentication
* Full-text search

---

# Screenshots

(Add UI screenshots here)

---

# Author

Built by **AYOUB BENRAMDANE**

Full-stack developer focused on **Spring Boot, Angular, and scalable web applications**.
