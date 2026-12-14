const BASE = "http://localhost:5000/users";

// הצגת לקוחות
function renderClients(list) {
  const tbody = document.getElementById("client-table-body");
  tbody.innerHTML = "";

  if (!Array.isArray(list) || list.length === 0) {
    tbody.innerHTML = `<tr><td colspan="5" style="text-align:center">לא נמצאו לקוחות</td></tr>`;
    return;
  }

  list.forEach(client => {
    const tr = document.createElement("tr");

    tr.innerHTML = `
  <td>${client.code}</td>
  <td>${client.name}</td>
  <td>${client.email}</td>
  <td>${client.phone}</td>
  <td class="actions">
    <button class="edit" onclick="editClient(${client.code})">ערוך</button>
    <button class="delete" onclick="deleteClient(${client.code})">מחק</button>
  </td>`;

    tbody.appendChild(tr);
  });
}

// מחיקת לקוח מהשרת
async function deleteClient(id) {
  if (!confirm("האם אתה בטוח שברצונך למחוק לקוח זה?")) return;
  try {
    const res = await fetch(`${BASE}/${id}`, { method: "DELETE" });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    fetchClients();
  } catch (err) {
    console.error("שגיאה במחיקה", err);
    alert("שגיאה במחיקה: " + err.message);
  }
}

// טעינת נתונים מהDB
async function fetchClients() {
  try {
    const res = await fetch(BASE);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();

    let list = Array.isArray(data) ? data : (Array.isArray(data.users) ? data.users : []);
    renderClients(list);
  } catch (err) {
    console.error("שגיאה בשליפת לקוחות", err);
    const tbody = document.getElementById("client-table-body");
    tbody.innerHTML = `<tr><td colspan="5" style="color:red">שגיאה בשליפת לקוחות: ${err.message}</td></tr>`;
  }
}

// התחלת עריכת לקוח
function startEditClient(id, name, email, phone) {
  document.getElementById("editClientId").value = id;
  document.getElementById("editClientName").value = name;
  document.getElementById("editClientEmail").value = email;
  document.getElementById("editClientPhone").value = phone;

  document.getElementById("editClientForm").style.display = "flex";
}

// עדכון לקוח
async function updateClient(e) {
  e.preventDefault();
  const id = document.getElementById("editClientId").value;
  const name = document.getElementById("editClientName").value.trim();
  const email = document.getElementById("editClientEmail").value.trim();
  const phone = document.getElementById("editClientPhone").value.trim();

  try {
    const res = await fetch(`${BASE}/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, email, phone })
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    document.getElementById("editClientForm").reset();
    document.getElementById("editClientForm").style.display = "none";
    fetchClients();
  } catch (err) {
    console.error("שגיאה בעדכון", err);
    alert("שגיאה בעדכון: " + err.message);
  }
}

// טעינת דף
document.addEventListener("DOMContentLoaded", () => {
  fetchClients();

  // פתיחת/סגירת טופס הוספה
  const toggleFormBtn = document.getElementById("toggleFormBtn");
  const form = document.getElementById("addProductForm");

  toggleFormBtn.addEventListener("click", () => {
    form.style.display = form.style.display === "none" ? "flex" : "none";
  });

  // הוספת לקוח חדש
  form.addEventListener("submit", async e => {
    e.preventDefault();
    const name = document.getElementById("clientName").value.trim();
    const email = document.getElementById("clientEmail").value.trim();
    const phone = document.getElementById("clientPhone").value.trim();
    const password = document.getElementById("clientPassword").value.trim();
  
    if (!name || !email || !phone || !password) {
      return alert("יש למלא את כל השדות");
    }
  
    try {
      const res = await fetch(BASE, { 
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, phone, password })
      });
      if (!res.ok) {
        const text = await res.text();
        throw new Error(`POST failed: ${res.status} ${text}`);
      }
      form.reset();
      form.style.display = "none";
      fetchClients(); // רענון הטבלה
    } catch (err) {
      console.error("שגיאה ביצירת לקוח", err);
      alert("שגיאה ביצירה: " + err.message);
    }
  });
  

  // טופס עריכה
  document.getElementById("editClientForm").addEventListener("submit", updateClient);

  // ביטול עריכה
  document.getElementById("cancelEditBtn").addEventListener("click", () => {
    document.getElementById("editClientForm").style.display = "none";
  });
});
