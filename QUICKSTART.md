# 🚀 Quick Start Guide

## Prerequisites
- Docker Desktop (running)
- Java 17+
- Node.js 18+

## 1. Start Database (MySQL + Kafka)
```bash
cd docker
docker-compose up -d
```

## 2. Start Backend
```bash
cd backend
mvn spring-boot:run
```
*Server will start on http://localhost:8080*

## 3. Start Frontend
```bash
cd frontend-web
npm run dev
```
*App will open at http://localhost:5173*

## 🔑 Default Admin Credentials
- **Email:** `bhilareshivtejofficial@gmail.com`
- **Database User:** `root`
- **Database Password:** `pass123`
