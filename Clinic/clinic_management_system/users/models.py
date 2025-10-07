from django.db import models

class Patient(models.Model):
    first_name = models.CharField(max_length=100)
    last_name = models.CharField(max_length=100)
    email = models.EmailField(unique=True)
    medicine = models.CharField(max_length=200)
    symptoms = models.TextField()
    doctor = models.CharField(max_length=100)
    date_of_consultation = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"{self.first_name} {self.last_name}"


class Medicine(models.Model):
    name = models.CharField(max_length=200)
    expiry_date = models.DateField()
    manufacturer = models.CharField(max_length=200)
    stocks = models.IntegerField()

    def __str__(self):
        return self.name
