from rest_framework import generics, permissions, status
from rest_framework.response import Response
from rest_framework.views import APIView
from django.shortcuts import get_object_or_404
from .models import PatientProfile, MedicalHistory, LabResult, VitalRecord
from .serializers import (
    PatientProfileSerializer, MedicalHistorySerializer,
    LabResultSerializer, VitalRecordSerializer
)
from apps.accounts.permissions import IsDoctor, IsAdmin, IsDoctorOrAdmin


class PatientProfileView(generics.RetrieveUpdateAPIView):
    serializer_class = PatientProfileSerializer

    def get_object(self):
        profile, _ = PatientProfile.objects.get_or_create(user=self.request.user)
        return profile


class PatientListView(generics.ListAPIView):
    """Doctors and Admins can list patients"""
    serializer_class = PatientProfileSerializer
    permission_classes = [IsDoctorOrAdmin]
    queryset = PatientProfile.objects.select_related('user').all()
    search_fields = ['user__first_name', 'user__last_name', 'user__email']
    filterset_fields = ['blood_group']


class PatientDetailView(generics.RetrieveAPIView):
    serializer_class = PatientProfileSerializer
    permission_classes = [IsDoctorOrAdmin]
    queryset = PatientProfile.objects.all()


class MedicalHistoryListCreateView(generics.ListCreateAPIView):
    serializer_class = MedicalHistorySerializer

    def get_queryset(self):
        user = self.request.user
        if user.role in ['doctor', 'admin']:
            patient_id = self.kwargs.get('patient_id')
            return MedicalHistory.objects.filter(patient_id=patient_id)
        return MedicalHistory.objects.filter(patient__user=user)

    def perform_create(self, serializer):
        profile, _ = PatientProfile.objects.get_or_create(user=self.request.user)
        serializer.save(patient=profile)


class MedicalHistoryDetailView(generics.RetrieveUpdateDestroyAPIView):
    serializer_class = MedicalHistorySerializer

    def get_queryset(self):
        user = self.request.user
        if user.role in ['doctor', 'admin']:
            return MedicalHistory.objects.all()
        return MedicalHistory.objects.filter(patient__user=user)


class LabResultListCreateView(generics.ListCreateAPIView):
    serializer_class = LabResultSerializer

    def get_queryset(self):
        user = self.request.user
        if user.role in ['doctor', 'admin']:
            patient_id = self.kwargs.get('patient_id')
            if patient_id:
                return LabResult.objects.filter(patient_id=patient_id)
            return LabResult.objects.all()
        return LabResult.objects.filter(patient__user=user)

    def perform_create(self, serializer):
        serializer.save(uploaded_by=self.request.user)


class VitalRecordListCreateView(generics.ListCreateAPIView):
    serializer_class = VitalRecordSerializer

    def get_queryset(self):
        user = self.request.user
        if user.role in ['doctor', 'admin']:
            patient_id = self.kwargs.get('patient_id')
            if patient_id:
                return VitalRecord.objects.filter(patient_id=patient_id)
            return VitalRecord.objects.all()
        return VitalRecord.objects.filter(patient__user=user)

    def perform_create(self, serializer):
        profile, _ = PatientProfile.objects.get_or_create(user=self.request.user)
        serializer.save(patient=profile)
