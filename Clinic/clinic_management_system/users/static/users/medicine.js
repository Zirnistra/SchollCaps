const API_URL = "http://127.0.0.1:8000/api/medicines/";
let editingId = null;
let sortByExpiry = false;
let stockSortOrder = null;
let medicinesData = [];

// ✅ Modal controls
function openForm(medicine = null) {
  document.getElementById("medicineModal").style.display = "block";
  if (medicine) {
    document.getElementById("name").value = medicine.name || "";
    document.getElementById("expiry_date").value = medicine.expiry_date || "";
    document.getElementById("manufacturer").value = medicine.manufacturer || "";
    document.getElementById("stocks").value = medicine.stocks || "";
    editingId = medicine.id;
  } else {
    document.getElementById("medicineForm").reset();
    editingId = null;
  }
}

function closeForm() {
  document.getElementById("medicineModal").style.display = "none";
}

// ✅ Toggle sort by expiry
function toggleSort() {
  sortByExpiry = !sortByExpiry;
  loadMedicines();
}

// ✅ Toggle stock sorting
function toggleStockSort() {
  if (stockSortOrder === null) {
    stockSortOrder = "asc";
  } else if (stockSortOrder === "asc") {
    stockSortOrder = "desc";
  } else {
    stockSortOrder = null;
  }
  loadMedicines();
}

// ✅ Load all medicines
async function loadMedicines() {
  try {
    const response = await fetch(API_URL);
    medicinesData = await response.json();

    // Sort by expiry
    if (sortByExpiry) {
      medicinesData.sort((a, b) => new Date(a.expiry_date) - new Date(b.expiry_date));
    }

    // Sort by stock
    if (stockSortOrder === "asc") {
      medicinesData.sort((a, b) => a.stocks - b.stocks);
    } else if (stockSortOrder === "desc") {
      medicinesData.sort((a, b) => b.stocks - a.stocks);
    }

    renderMedicines(medicinesData);
  } catch (error) {
    console.error("Error loading medicines:", error);
  }
}

// ✅ Render medicines to table
function renderMedicines(medicines) {
  const table = document.getElementById("medicinesTable");
  table.innerHTML = `
    <tr>
      <th>Medicine Name</th>
      <th>Expiry Date</th>
      <th>Manufacturer</th>
      <th>Stocks</th>
      <th>Actions</th>
    </tr>
  `;

  medicines.forEach(m => {
    const expiryDate = new Date(m.expiry_date);
    const today = new Date();
    const isNearExpiry = (expiryDate - today) / (1000 * 60 * 60 * 24) <= 30;

    const row = table.insertRow(-1);
    row.innerHTML = `
      <td>${m.name}</td>
      <td style="color:${isNearExpiry ? 'red' : 'black'};">${m.expiry_date}</td>
      <td>${m.manufacturer}</td>
      <td style="color:${m.stocks < 10 ? 'red' : m.stocks < 20 ? 'orange' : 'black'};
                 font-weight:${m.stocks < 20 ? 'bold' : 'normal'};">
        ${m.stocks ?? 0}
      </td>
      <td>
        <button onclick='openForm(${JSON.stringify(m)})'>Edit</button>
        <button onclick='deleteMedicine(${m.id})'>Delete</button>
      </td>
    `;
  });
}

// ✅ Search function
function filterMedicines() {
  const query = document.getElementById("searchInput").value.toLowerCase();
  const filtered = medicinesData.filter(m =>
    m.name.toLowerCase().includes(query) ||
    m.expiry_date.toLowerCase().includes(query) ||
    m.manufacturer.toLowerCase().includes(query)
  );
  renderMedicines(filtered);
}

// ✅ Save medicine
async function saveMedicine() {
  const data = {
    name: document.getElementById("name").value,
    expiry_date: document.getElementById("expiry_date").value,
    manufacturer: document.getElementById("manufacturer").value,
    stocks: Number(document.getElementById("stocks").value),
  };

  try {
    let response;
    if (editingId) {
      response = await fetch(`${API_URL}${editingId}/`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
    } else {
      response = await fetch(API_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
    }

    if (response.ok) {
      closeForm();
      loadMedicines();
    } else {
      console.error("Error saving medicine:", await response.text());
    }
  } catch (error) {
    console.error("Request failed:", error);
  }
}

// ✅ Delete medicine
async function deleteMedicine(id) {
  if (!confirm("Are you sure you want to delete this medicine?")) return;

  try {
    const response = await fetch(`${API_URL}${id}/`, { method: "DELETE" });
    if (response.ok) {
      loadMedicines();
    } else {
      console.error("Error deleting medicine:", await response.text());
    }
  } catch (error) {
    console.error("Delete failed:", error);
  }
}

// ✅ Initialize
document.addEventListener("DOMContentLoaded", loadMedicines);
