const API_URL = "http://127.0.0.1:8000/api/users/";
let editingId = null;
let patientsData = [];

function formatDateTime(dateString) {
  if (!dateString) return "-";
  const date = new Date(dateString);
  const options = {
    month: "2-digit",
    day: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hour12: true
  };
  return date.toLocaleString("en-US", options);
}

// Modal controls
function openForm(patient = null) {
  const modal = document.getElementById("patientModal");
  modal.style.display = "flex"; // show modal
  document.querySelector(".modal-content h3").innerText = patient ? "Edit Patient" : "Add Patient";

  if (patient) {
  document.getElementById("firstName").value = patient.first_name;
  document.getElementById("lastName").value = patient.last_name;
  document.getElementById("email").value = patient.email;
  document.getElementById("medicine").value = patient.medicine;
  document.getElementById("symptoms").value = patient.symptoms;
  document.getElementById("doctor").value = patient.doctor;
  document.getElementById("date_of_consultation").value = patient.date_of_consultation;
  editingId = patient.id;document.getElementById("date_of_consultation").value =
  patient.date_of_consultation
    ? new Date(patient.date_of_consultation).toISOString().slice(0, 16)
    : "";
} else {
  document.getElementById("patientForm").reset();
  editingId = null;
}
}

function closeForm() {
  document.getElementById("patientModal").style.display = "none"; // hide modal
}

// Load patients
async function loadPatients() {
  const table = document.getElementById("usersTable");
  table.innerHTML = "<tr><td colspan='6'>Loading...</td></tr>";

  try {
    let response = await fetch(API_URL);
    patientsData = await response.json();
    renderPatients(patientsData);
  } catch (error) {
    console.error("Error loading patients:", error);
    table.innerHTML = "<tr><td colspan='6'>Failed to load data.</td></tr>";
  }
}

// Render table
function renderPatients(patients) {
  const table = document.getElementById("usersTable");
  table.innerHTML = `
  <tr>
    <th>First Name</th>
    <th>Last Name</th>
    <th>Email</th>
    <th>Medicine</th>
    <th>Symptoms</th>
    <th>Doctor</th>
    <th>Date of Consultation</th>
    <th>Actions</th>
  </tr>
`;

patients.forEach((p, i) => {
  table.innerHTML += `
    <tr>
      <td>${p.first_name}</td>
      <td>${p.last_name}</td>
      <td>${p.email}</td>
      <td>${p.medicine}</td>
      <td>${p.symptoms}</td>
      <td>${p.doctor || '-'}</td>
      <td>${formatDateTime(p.date_of_consultation)}</td>
      <td>
        <button onclick="editPatient(${i})">Edit</button>
        <button onclick="deletePatient(${p.id})">Delete</button>
      </td>
    </tr>
  `;
});
}

function editPatient(index) {
  openForm(patientsData[index]);
}

// Search filter
function filterPatients() {
  const query = document.getElementById("searchInput").value.toLowerCase();
  const filtered = patientsData.filter(p =>
    p.first_name.toLowerCase().includes(query) ||
    p.last_name.toLowerCase().includes(query) ||
    p.email.toLowerCase().includes(query) ||
    p.medicine.toLowerCase().includes(query) ||
    p.symptoms.toLowerCase().includes(query) ||
    p.doctor.toLowerCase().includes(query) ||
    p.date_of_consultation.toLowerCase().includes(query) 
  );
  renderPatients(filtered);
}

// Save patient
async function savePatient() {
  const data = {
  first_name: document.getElementById("firstName").value,
  last_name: document.getElementById("lastName").value,
  email: document.getElementById("email").value,
  medicine: document.getElementById("medicine").value,
  symptoms: document.getElementById("symptoms").value,
  doctor: document.getElementById("doctor").value,
  date_of_consultation: document.getElementById("date_of_consultation").value,
};


  try {
    let response = editingId
      ? await fetch(`${API_URL}${editingId}/`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(data),
        })
      : await fetch(API_URL, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(data),
        });

    if (response.ok) {
      closeForm();
      loadPatients();
    } else {
      console.error("Error saving patient:", await response.text());
    }
  } catch (error) {
    console.error("Request failed:", error);
  }
}

// Delete patient
async function deletePatient(id) {
  if (!confirm("Are you sure you want to delete this patient?")) return;

  try {
    let response = await fetch(`${API_URL}${id}/`, { method: "DELETE" });
    if (response.ok) {
      loadPatients();
    } else {
      console.error("Error deleting patient:", await response.text());
    }
  } catch (error) {
    console.error("Delete failed:", error);
  }
}

// Close modal when clicking outside
window.addEventListener("click", e => {
  const modal = document.getElementById("patientModal");
  if (e.target === modal) {
    closeForm();
  }
});

// Load data on page load
document.addEventListener("DOMContentLoaded", loadPatients);
