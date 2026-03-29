from rest_framework import generics, permissions
from .models import DoctorProfile, DoctorSchedule, Department
from .serializers import DoctorProfileSerializer, DoctorScheduleSerializer, DepartmentSerializer
from apps.accounts.permissions import IsAdmin, IsDoctor


class DepartmentListCreateView(generics.ListCreateAPIView):
    serializer_class = DepartmentSerializer
    queryset = Department.objects.all()

    def get_permissions(self):
        if self.request.method == 'POST':
            return [IsAdmin()]
        return [permissions.IsAuthenticated()]


class DoctorListView(generics.ListAPIView):
    serializer_class = DoctorProfileSerializer
    queryset = DoctorProfile.objects.select_related('user', 'department').all()
    search_fields = ['user__first_name', 'user__last_name', 'specialization']
    filterset_fields = ['department', 'is_available']


class DoctorDetailView(generics.RetrieveAPIView):
    serializer_class = DoctorProfileSerializer
    queryset = DoctorProfile.objects.all()


class DoctorProfileView(generics.RetrieveUpdateAPIView):
    serializer_class = DoctorProfileSerializer
    permission_classes = [IsDoctor]

    def get_object(self):
        profile, _ = DoctorProfile.objects.get_or_create(
            user=self.request.user,
            defaults={'specialization': '', 'license_number': f'LIC-{self.request.user.id}'}
        )
        return profile


class DoctorScheduleView(generics.ListCreateAPIView):
    serializer_class = DoctorScheduleSerializer
    permission_classes = [IsDoctor]

    def get_queryset(self):
        return DoctorSchedule.objects.filter(doctor__user=self.request.user)

    def perform_create(self, serializer):
        profile, _ = DoctorProfile.objects.get_or_create(user=self.request.user,
            defaults={'specialization': '', 'license_number': f'LIC-{self.request.user.id}'})
        serializer.save(doctor=profile)


class DoctorScheduleDetailView(generics.RetrieveUpdateDestroyAPIView):
    serializer_class = DoctorScheduleSerializer
    permission_classes = [IsDoctor]

    def get_queryset(self):
        return DoctorSchedule.objects.filter(doctor__user=self.request.user)
