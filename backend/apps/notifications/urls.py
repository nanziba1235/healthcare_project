from django.urls import path
from . import views

urlpatterns = [
    path('', views.NotificationListView.as_view(), name='notification_list'),
    path('<int:pk>/', views.NotificationMarkReadView.as_view(), name='notification_detail'),
    path('mark-all-read/', views.NotificationMarkAllReadView.as_view(), name='notification_mark_all'),
]
