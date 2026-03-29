from rest_framework import serializers
from .models import PatientProfile, MedicalHistory, LabResult, VitalRecord


class PatientProfileSerializer(serializers.ModelSerializer):
    user_name = serializers.CharField(source='user.get_full_name', read_only=True)
    user_email = serializers.CharField(source='user.email', read_only=True)

    class Meta:
        model = PatientProfile
        fields = '__all__'
        read_only_fields = ['user', 'created_at', 'updated_at']


class MedicalHistorySerializer(serializers.ModelSerializer):
    class Meta:
        model = MedicalHistory
        fields = '__all__'
        read_only_fields = ['created_at']


class LabResultSerializer(serializers.ModelSerializer):
    class Meta:
        model = LabResult
        fields = '__all__'
        read_only_fields = ['uploaded_by', 'created_at']


class VitalRecordSerializer(serializers.ModelSerializer):
    class Meta:
        model = VitalRecord
        fields = '__all__'
        read_only_fields = ['recorded_at']
