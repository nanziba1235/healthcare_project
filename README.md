# 🏥 Healthcare Web Application

A full-stack healthcare management system built with **React + Django + MySQL**.

## Tech Stack
- **Frontend**: React 18, React Router, Axios, TailwindCSS
- **Backend**: Django 4.2, Django REST Framework, SimpleJWT
- **Database**: MySQL 8.0

## Project Structure
```
healthcare_project/
├── backend/                  # Django REST API
│   ├── healthcare_api/       # Main Django project
│   ├── apps/
│   │   ├── accounts/         # Auth, users, roles
│   │   ├── patients/         # Patient profiles & medical history
│   │   ├── doctors/          # Doctor profiles & schedules
│   │   ├── appointments/     # Booking system
│   │   ├── prescriptions/    # Digital prescriptions
│   │   └── notifications/    # Real-time alerts
│   ├── requirements.txt
│   └── manage.py
└── frontend/                 # React SPA
    ├── src/
    │   ├── components/       # Reusable UI components
    │   ├── pages/            # Route-level pages
    │   ├── services/         # Axios API calls
    │   ├── context/          # Auth & global state
    │   └── hooks/            # Custom hooks
    └── package.json
```

## Quick Start

### 1. Backend Setup
```bash
cd backend
python -m venv venv
source venv/bin/activate       # Windows: venv\Scripts\activate
pip install -r requirements.txt

# Configure MySQL in healthcare_api/settings/local.py
python manage.py makemigrations
python manage.py migrate
python manage.py createsuperuser
python manage.py runserver
```

### 2. Frontend Setup
```bash
cd frontend
npm install
npm start
```

### 3. MySQL Setup
```sql
CREATE DATABASE healthcare_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
CREATE USER 'healthcare_user'@'localhost' IDENTIFIED BY 'yourpassword';
GRANT ALL PRIVILEGES ON healthcare_db.* TO 'healthcare_user'@'localhost';
FLUSH PRIVILEGES;
```

## API Base URL
- Backend: `http://localhost:8000/api/`
- Frontend: `http://localhost:3000`

## Default Roles
- **Admin**: Full access
- **Doctor**: Appointments, patients, prescriptions
- **Patient**: Own profile, appointments, records
