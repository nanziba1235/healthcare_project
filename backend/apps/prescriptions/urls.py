from django.urls import path
from . import views

urlpatterns = [
    path('', views.PrescriptionListCreateView.as_view(), name='prescription_list'),
    path('<int:pk>/', views.PrescriptionDetailView.as_view(), name='prescription_detail'),
]
