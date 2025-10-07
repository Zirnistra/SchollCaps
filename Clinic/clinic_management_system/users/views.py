from django.http import JsonResponse
from django.views.decorators.csrf import csrf_exempt
from django.forms.models import model_to_dict
from .models import Medicine, Patient
from django.utils import timezone
import json


# ---------- Pages ----------
def home(request):
    from django.shortcuts import render
    return render(request, "home.html")

def patients_view(request):
    from django.shortcuts import render
    return render(request, "patients.html")

def medicine_view(request):
    from django.shortcuts import render
    return render(request, "medicine.html")


# ---------- Patients API ----------
@csrf_exempt
def patients_api(request):
    if request.method == "GET":
        patients = list(Patient.objects.values())
        return JsonResponse(patients, safe=False)

    elif request.method == "POST":
        data = json.loads(request.body)
        patient = Patient.objects.create(
            first_name=data.get("first_name"),
            last_name=data.get("last_name"),
            email=data.get("email"),
            medicine=data.get("medicine"),
            symptoms=data.get("symptoms"),
            doctor=data.get("doctor"),
            date_of_consultation=data.get("date_of_consultation") or timezone.now(),
        )
        return JsonResponse(model_to_dict(patient), status=201)


@csrf_exempt
def patient_detail_api(request, id):
    try:
        patient = Patient.objects.get(id=id)
    except Patient.DoesNotExist:
        return JsonResponse({"error": "Patient not found"}, status=404)

    if request.method == "GET":
        return JsonResponse(model_to_dict(patient))

    elif request.method == "PUT":
        data = json.loads(request.body)
        patient.first_name = data.get("first_name", patient.first_name)
        patient.last_name = data.get("last_name", patient.last_name)
        patient.email = data.get("email", patient.email)
        patient.medicine = data.get("medicine", patient.medicine)
        patient.symptoms = data.get("symptoms", patient.symptoms)
        patient.doctor = data.get("doctor", patient.doctor)
        patient.date_of_consultation = data.get("date_of_consultation", patient.date_of_consultation)
        patient.save()
        return JsonResponse(model_to_dict(patient))

    elif request.method == "DELETE":
        patient.delete()
        return JsonResponse({"message": "Patient deleted successfully"})


# ---------- Medicines API ----------
@csrf_exempt
def medicines_api(request):
    if request.method == "GET":
        medicines = list(Medicine.objects.values())
        return JsonResponse(medicines, safe=False)
    elif request.method == "POST":
        data = json.loads(request.body)
        medicine = Medicine.objects.create(
            name=data.get("name"),
            expiry_date=data.get("expiry_date"),
            manufacturer=data.get("manufacturer"),
            stocks=data.get("stocks"),
        )
        return JsonResponse(model_to_dict(medicine), status=201)


@csrf_exempt
def medicine_detail_api(request, id):
    try:
        medicine = Medicine.objects.get(id=id)
    except Medicine.DoesNotExist:
        return JsonResponse({"error": "Medicine not found"}, status=404)

    if request.method == "GET":
        return JsonResponse(model_to_dict(medicine))
    elif request.method == "PUT":
        data = json.loads(request.body)
        medicine.name = data.get("name", medicine.name)
        medicine.expiry_date = data.get("expiry_date", medicine.expiry_date)
        medicine.manufacturer = data.get("manufacturer", medicine.manufacturer)
        medicine.stocks = data.get("stocks", medicine.stocks)
        medicine.save()
        return JsonResponse(model_to_dict(medicine))
    elif request.method == "DELETE":
        medicine.delete()
        return JsonResponse({"message": "Medicine deleted successfully"})
