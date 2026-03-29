from django.core.management.base import BaseCommand
from django.contrib.auth import get_user_model
from apps.doctors.models import Department, DoctorProfile, DoctorSchedule
from apps.patients.models import PatientProfile
from apps.appointments.models import Appointment
from datetime import date, time

User = get_user_model()


class Command(BaseCommand):
    help = 'Seed the database with sample data'

    def handle(self, *args, **kwargs):
        self.stdout.write('Seeding database...')

        # Admin
        admin, _ = User.objects.get_or_create(username='admin', defaults={
            'email': 'admin@healthcare.com', 'role': 'admin',
            'first_name': 'System', 'last_name': 'Admin', 'is_staff': True, 'is_superuser': True,
        })
        admin.set_password('admin123')
        admin.save()

        # Departments
        cardio, _ = Department.objects.get_or_create(name='Cardiology', defaults={'description': 'Heart and cardiovascular care'})
        neuro, _ = Department.objects.get_or_create(name='Neurology', defaults={'description': 'Brain and nervous system'})
        general, _ = Department.objects.get_or_create(name='General Medicine', defaults={'description': 'General health consultations'})

        # Doctors
        doc1, _ = User.objects.get_or_create(username='dr_ahmed', defaults={
            'email': 'ahmed@healthcare.com', 'role': 'doctor',
            'first_name': 'Ahmed', 'last_name': 'Rahman',
        })
        doc1.set_password('doctor123')
        doc1.save()
        dp1, _ = DoctorProfile.objects.get_or_create(user=doc1, defaults={
            'department': cardio, 'specialization': 'Cardiologist',
            'license_number': 'LIC-001', 'years_of_experience': 10,
            'consultation_fee': 500, 'is_available': True,
        })
        DoctorSchedule.objects.get_or_create(doctor=dp1, day_of_week=0, defaults={'start_time': time(9, 0), 'end_time': time(17, 0)})
        DoctorSchedule.objects.get_or_create(doctor=dp1, day_of_week=2, defaults={'start_time': time(9, 0), 'end_time': time(17, 0)})

        doc2, _ = User.objects.get_or_create(username='dr_sara', defaults={
            'email': 'sara@healthcare.com', 'role': 'doctor',
            'first_name': 'Sara', 'last_name': 'Khan',
        })
        doc2.set_password('doctor123')
        doc2.save()
        dp2, _ = DoctorProfile.objects.get_or_create(user=doc2, defaults={
            'department': general, 'specialization': 'General Physician',
            'license_number': 'LIC-002', 'years_of_experience': 7,
            'consultation_fee': 300, 'is_available': True,
        })

        # Patient
        pat1, _ = User.objects.get_or_create(username='john_doe', defaults={
            'email': 'john@example.com', 'role': 'patient',
            'first_name': 'John', 'last_name': 'Doe',
        })
        pat1.set_password('patient123')
        pat1.save()
        pp1, _ = PatientProfile.objects.get_or_create(user=pat1, defaults={
            'blood_group': 'O+', 'emergency_contact_name': 'Jane Doe',
            'emergency_contact_phone': '+8801700000000',
        })

        # Sample appointment
        Appointment.objects.get_or_create(
            patient=pat1, doctor=doc1,
            appointment_date=date(2026, 4, 5),
            defaults={
                'appointment_time': time(10, 0),
                'status': 'confirmed',
                'appointment_type': 'in_person',
                'reason': 'Routine cardiac checkup',
            }
        )

        self.stdout.write(self.style.SUCCESS(
            '\n✅ Seed complete!\n\n'
            'Accounts:\n'
            '  Admin    → username: admin      password: admin123\n'
            '  Doctor 1 → username: dr_ahmed   password: doctor123\n'
            '  Doctor 2 → username: dr_sara    password: doctor123\n'
            '  Patient  → username: john_doe   password: patient123\n'
        ))
