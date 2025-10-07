from django.urls import path
from . import views

urlpatterns = [
    # Home
    path('', views.home, name='home'),
    path('home/', views.home, name='home'),

    # Patients
    path('patients/', views.patients_view, name='patients'),
    path("api/users/", views.patients_api, name="patients_api"),
    path("api/users/<int:id>/", views.patient_detail_api, name="patient_detail_api"),

    # Medicines
    path('medicine/', views.medicine_view, name='medicine'),
    path("api/medicines/", views.medicines_api, name="medicines_api"),
    path("api/medicines/<int:id>/", views.medicine_detail_api, name="medicine_detail_api"),
]
