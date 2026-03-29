from rest_framework import generics, permissions, status
from rest_framework.response import Response
from rest_framework.views import APIView
from .models import Appointment
from .serializers import AppointmentSerializer, AppointmentCreateSerializer, AppointmentUpdateSerializer
from apps.accounts.permissions import IsDoctor, IsAdmin, IsDoctorOrAdmin


class AppointmentListCreateView(generics.ListCreateAPIView):
    filterset_fields = ['status', 'appointment_date', 'appointment_type']
    search_fields = ['patient__first_name', 'patient__last_name', 'doctor__first_name']
    ordering_fields = ['appointment_date', 'created_at']

    def get_serializer_class(self):
        if self.request.method == 'POST':
            return AppointmentCreateSerializer
        return AppointmentSerializer

    def get_queryset(self):
        user = self.request.user
        if user.role == 'patient':
            return Appointment.objects.filter(patient=user).select_related('doctor', 'patient')
        elif user.role == 'doctor':
            return Appointment.objects.filter(doctor=user).select_related('doctor', 'patient')
        return Appointment.objects.all().select_related('doctor', 'patient')


class AppointmentDetailView(generics.RetrieveUpdateDestroyAPIView):
    def get_serializer_class(self):
        if self.request.method in ['PUT', 'PATCH']:
            return AppointmentUpdateSerializer
        return AppointmentSerializer

    def get_queryset(self):
        user = self.request.user
        if user.role == 'patient':
            return Appointment.objects.filter(patient=user)
        elif user.role == 'doctor':
            return Appointment.objects.filter(doctor=user)
        return Appointment.objects.all()


class AppointmentStatusView(APIView):
    """Quick status update endpoint for doctors"""
    permission_classes = [IsDoctorOrAdmin]

    def patch(self, request, pk):
        appointment = generics.get_object_or_404(Appointment, pk=pk, doctor=request.user)
        new_status = request.data.get('status')
        valid = ['confirmed', 'cancelled', 'completed', 'no_show']
        if new_status not in valid:
            return Response({'error': f'Status must be one of {valid}'}, status=status.HTTP_400_BAD_REQUEST)
        appointment.status = new_status
        if request.data.get('doctor_notes'):
            appointment.doctor_notes = request.data['doctor_notes']
        appointment.save()
        return Response(AppointmentSerializer(appointment).data)
