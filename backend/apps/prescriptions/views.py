from rest_framework import generics, permissions
from .models import Prescription
from .serializers import PrescriptionSerializer, PrescriptionCreateSerializer
from apps.accounts.permissions import IsDoctor


class PrescriptionListCreateView(generics.ListCreateAPIView):
    def get_serializer_class(self):
        if self.request.method == 'POST':
            return PrescriptionCreateSerializer
        return PrescriptionSerializer

    def get_permissions(self):
        if self.request.method == 'POST':
            return [IsDoctor()]
        return [permissions.IsAuthenticated()]

    def get_queryset(self):
        user = self.request.user
        if user.role == 'patient':
            return Prescription.objects.filter(patient=user).prefetch_related('medications')
        elif user.role == 'doctor':
            return Prescription.objects.filter(doctor=user).prefetch_related('medications')
        return Prescription.objects.all().prefetch_related('medications')

    def perform_create(self, serializer):
        serializer.save(doctor=self.request.user)


class PrescriptionDetailView(generics.RetrieveUpdateAPIView):
    serializer_class = PrescriptionSerializer

    def get_queryset(self):
        user = self.request.user
        if user.role == 'patient':
            return Prescription.objects.filter(patient=user)
        elif user.role == 'doctor':
            return Prescription.objects.filter(doctor=user)
        return Prescription.objects.all()
