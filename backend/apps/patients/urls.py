from django.urls import path
from . import views

urlpatterns = [
    path('profile/', views.PatientProfileView.as_view(), name='patient_profile'),
    path('', views.PatientListView.as_view(), name='patient_list'),
    path('<int:pk>/', views.PatientDetailView.as_view(), name='patient_detail'),
    path('medical-history/', views.MedicalHistoryListCreateView.as_view(), name='medical_history'),
    path('medical-history/<int:pk>/', views.MedicalHistoryDetailView.as_view(), name='medical_history_detail'),
    path('<int:patient_id>/medical-history/', views.MedicalHistoryListCreateView.as_view(), name='patient_medical_history'),
    path('lab-results/', views.LabResultListCreateView.as_view(), name='lab_results'),
    path('<int:patient_id>/lab-results/', views.LabResultListCreateView.as_view(), name='patient_lab_results'),
    path('vitals/', views.VitalRecordListCreateView.as_view(), name='vitals'),
    path('<int:patient_id>/vitals/', views.VitalRecordListCreateView.as_view(), name='patient_vitals'),
]
