from django.contrib import admin
from .models import PatientProfile, MedicalHistory, LabResult, VitalRecord


@admin.register(PatientProfile)
class PatientProfileAdmin(admin.ModelAdmin):
    list_display = ['user', 'blood_group', 'insurance_provider', 'created_at']
    search_fields = ['user__first_name', 'user__last_name', 'user__email']


@admin.register(MedicalHistory)
class MedicalHistoryAdmin(admin.ModelAdmin):
    list_display = ['patient', 'category', 'title', 'date_recorded', 'is_active']
    list_filter = ['category', 'is_active']


@admin.register(LabResult)
class LabResultAdmin(admin.ModelAdmin):
    list_display = ['patient', 'test_name', 'test_date', 'uploaded_by']


@admin.register(VitalRecord)
class VitalRecordAdmin(admin.ModelAdmin):
    list_display = ['patient', 'heart_rate', 'blood_pressure_systolic', 'glucose_level', 'recorded_at']
