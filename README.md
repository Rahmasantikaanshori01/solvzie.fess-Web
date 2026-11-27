# Solvzie.fess Web

Solvzie.fess is a web application developed as part of the Solvzie.fess platform. This repository contains the web application, including the backend and frontend.

## Tech Stack

### Backend
- Laravel
- PHP

### Frontend
- Next.js
- React
- JavaScript / TypeScript

## Project Structure

```text
solvzie.fess-Web/
├── backend/     # Laravel backend
└── frontend/    # Next.js frontend
```

## Getting Started

### 1. Clone Repository

```bash
git clone https://github.com/Rahmasantikaanshori01/solvzie.fess-Web.git
```

### 2. Navigate to Project Directory

```bash
cd solvzie.fess-Web
```

## Backend Setup

### 1. Navigate to Backend

```bash
cd backend
```

### 2. Install Dependencies

```bash
composer install
```

### 3. Configure Environment

Copy the environment file:

```bash
cp .env.example .env
```

Generate application key:

```bash
php artisan key:generate
```

Configure your database connection in the `.env` file.

### 4. Run Migrations

```bash
php artisan migrate
```

### 5. Run Backend Server

```bash
php artisan serve
```

## Frontend Setup

### 1. Navigate to Frontend Directory

From the repository root:

```bash
cd frontend
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Run Development Server

```bash
npm run dev
```

## Development

### Backend

```bash
php artisan
```

### Frontend

```bash
npm run dev
```

## Repository

[Solvzie.fess Web](https://github.com/Rahmasantikaanshori01/solvzie.fess-Web)
