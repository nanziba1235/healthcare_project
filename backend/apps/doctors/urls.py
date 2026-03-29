from django.urls import path
from . import views

urlpatterns = [
    path('', views.DoctorListView.as_view(), name='doctor_list'),
    path('<int:pk>/', views.DoctorDetailView.as_view(), name='doctor_detail'),
    path('profile/', views.DoctorProfileView.as_view(), name='doctor_profile'),
    path('schedule/', views.DoctorScheduleView.as_view(), name='doctor_schedule'),
    path('schedule/<int:pk>/', views.DoctorScheduleDetailView.as_view(), name='doctor_schedule_detail'),
    path('departments/', views.DepartmentListCreateView.as_view(), name='departments'),
]
