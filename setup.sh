#!/bin/bash
# ============================================================
# Healthcare Project - Full Setup Script
# Run from the project root: bash setup.sh
# ============================================================

echo ""
echo "🏥 Healthcare Web App — Setup Script"
echo "======================================"

# ── Backend ──────────────────────────────────────────────
echo ""
echo "📦 Setting up Django backend..."
cd backend

python -m venv venv
source venv/bin/activate 2>/dev/null || source venv/Scripts/activate 2>/dev/null

pip install -r requirements.txt

echo ""
echo "🗄️  Running migrations..."
python manage.py makemigrations accounts
python manage.py makemigrations patients
python manage.py makemigrations doctors
python manage.py makemigrations appointments
python manage.py makemigrations prescriptions
python manage.py makemigrations notifications
python manage.py migrate

echo ""
echo "🌱 Seeding sample data..."
python manage.py seed_data

cd ..

# ── Frontend ──────────────────────────────────────────────
echo ""
echo "⚛️  Installing React dependencies..."
cd frontend
npm install
cd ..

echo ""
echo "======================================"
echo "✅ Setup complete!"
echo ""
echo "To start the backend:"
echo "  cd backend && source venv/bin/activate && python manage.py runserver"
echo ""
echo "To start the frontend (new terminal):"
echo "  cd frontend && npm start"
echo ""
echo "Visit: http://localhost:3000"
echo "API Docs: http://localhost:8000/api/docs/"
echo ""
echo "Sample accounts:"
echo "  admin    / admin123"
echo "  dr_ahmed / doctor123"
echo "  john_doe / patient123"
echo "======================================"
