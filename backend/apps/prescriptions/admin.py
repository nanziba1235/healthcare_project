from django.contrib import admin
from .models import Prescription, Medication


class MedicationInline(admin.TabularInline):
    model = Medication
    extra = 1


@admin.register(Prescription)
class PrescriptionAdmin(admin.ModelAdmin):
    list_display = ['patient', 'doctor', 'diagnosis', 'follow_up_date', 'is_active', 'created_at']
    list_filter = ['is_active']
    search_fields = ['patient__first_name', 'doctor__first_name', 'diagnosis']
    inlines = [MedicationInline]
