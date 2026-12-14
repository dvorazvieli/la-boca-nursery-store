const BASE = "http://localhost:5000/products";

async function loadProducts() { //פונקציה שמביאה נתונים מהשרת
    try {
        const res = await fetch(BASE);
        const data = await res.json();
        renderProducts(data);
    } catch (err) {
        console.error("שגיאה בשליפת מוצרים:", err);
        const tbody = document.getElementById("product-table-body");
        tbody.innerHTML = `<tr><td colspan="3" style="color:red">שגיאה בשליפת מוצרים: ${err.message}</td></tr>`;
    }
}

function renderProducts(list) {
    const tbody = document.getElementById("product-table-body");
    tbody.innerHTML = "";

    if (!Array.isArray(list) || list.length === 0) {
        tbody.innerHTML = `<tr><td colspan="6" style="text-align:center">לא נמצאו מוצרים</td></tr>`;
        return;
    }

    list.forEach(prod => {
        const tr = document.createElement("tr");

        let apiId;
        if (prod && prod.code != null) apiId = prod.code;
        else if (prod && prod._id != null) apiId = prod._id;
        else apiId = "";

        // בנה URL תקין דרך השרת
        let imageUrl;
        if (prod.image.startsWith('http://') || prod.image.startsWith('https://')) {
            imageUrl = prod.image;
        } else if (prod.image.includes('pictures')) {
            imageUrl = prod.image; // תמונות ישנות
        } else {
            // תמונות חדשות מ-uploads
            imageUrl = `http://localhost:5000/uploads/${prod.image}`;
        }

        // הוסף timestamp למניעת cache
        const imageUrlWithTimestamp = imageUrl.includes('?') 
            ? `${imageUrl}&t=${Date.now()}` 
            : `${imageUrl}?t=${Date.now()}`;

        tr.innerHTML = `
      <td>${apiId}</td>
      <td><img src="${imageUrlWithTimestamp}" alt="${prod.name}" style="width:50px"></td>
      <td>${prod.name}</td>
      <td>${prod.cost}</td>
      <td>${prod.category}</td>
      <td>${prod.stock}</td>
      <td class="actions">
        <button class="edit" onclick="editProduct('${apiId}')">ערוך</button>
        <button class="delete" onclick="deleteProduct('${apiId}')">מחק</button>
      </td>`;

        tbody.appendChild(tr);
    });
}

//זימון הפונקציה מיד עם טעינת הדף
document.addEventListener("DOMContentLoaded", loadProducts);




async function fetchProducts() {
    try {
        const res = await fetch(BASE);
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const data = await res.json();
        console.log("data from server:", data);

        let list = Array.isArray(data) ? data : (Array.isArray(data.products) ? data.products : null);

        if (!Array.isArray(list)) {
            console.warn("פורמט לא צפוי מהשרת:", data);
            list = [];
        }

        renderProducts(list);
    } catch (err) {
        console.error("שגיאה בשליפת מוצרים", err);
        const tbody = document.getElementById("product-table-body");
        tbody.innerHTML = `<tr><td colspan="3" style="color:red">שגיאה בשליפת מוצרים: ${err.message}</td></tr>`;
    }
}




//-------------------טיפול בהוספת מוצר
const toggleFormBtn = document.getElementById("toggleFormBtn");
const form = document.getElementById("addProductForm");

// לחיצה על הכפתור - מחליפה בין הצגה להסתתרות של הטופס
toggleFormBtn.addEventListener("click", () => {
    form.style.display = form.style.display === "none" ? "flex" : "none";
});

// החלף את ה-form.addEventListener הקיים בזה:

form.addEventListener("submit", async e => {
    e.preventDefault();

    // בדיקה שהתמונה נבחרה
    const imageInput = document.querySelector('input[name="image"]');
    if (imageInput.type === 'file' && !imageInput.files[0]) {
        alert('נא לבחור תמונה');
        return;
    }

    const formData = new FormData(form);

    // בדיקה מה נשלח (למטרות debug)
    console.log('FormData contents:');
    for (let pair of formData.entries()) {
        console.log(pair[0] + ': ', pair[1]);
    }

    try {
        const res = await fetch(BASE, {
            method: "POST",
            body: formData,
        });

        if (!res.ok) {
            const text = await res.text();
            throw new Error(`POST failed: ${res.status} ${text}`);
        }

        form.reset();
        form.style.display = "none";
        loadProducts();
    } catch (err) {
        console.error("שגיאה ביצירת מוצר", err);
        alert("שגיאה ביצירה: " + err.message);
    }
});






//--------------------------מחיקת מוצר
async function deleteProduct(id) {
    try {
        const res = await fetch(`${BASE}/${id}`, { method: "DELETE" });
        if (!res.ok && res.status !== 204) {
            const text = await res.text();
            throw new Error(`Delete failed: ${res.status} ${text}`);
        }
        await fetchProducts();
    } catch (err) {
        console.error("שגיאה במחיקת מוצר ", err);
        alert("שגיאה במחיקה: " + err.message);
    }
}







//------------------------עריכת מוצר

//טופס
const editForm = document.getElementById("editProductForm");
const cancelEditBtn = document.getElementById("cancelEditBtn");

editForm.addEventListener("submit", async e => {
    e.preventDefault();

    const id = document.getElementById("editProductId").value;
    const formData = new FormData(editForm);

    try {
        const res = await fetch(`${BASE}/${id}`, {
            method: "PUT",
            body: formData
        });

        if (!res.ok) {
            const text = await res.text();
            throw new Error(`PUT failed: ${res.status} ${text}`);
        }

        editForm.reset();
        editForm.style.display = "none";
        loadProducts();
    } catch (err) {
        console.error("שגיאה בעדכון מוצר", err);
        alert("שגיאה בעדכון: " + err.message);
    }
});

// כפתור ביטול עריכה
cancelEditBtn.addEventListener("click", () => {
    editForm.reset();
    editForm.style.display = "none";
});


function editProduct(id) {
    const row = [...document.querySelectorAll("#product-table-body tr")]
        .find(tr => tr.querySelector("button.edit")?.getAttribute("onclick")?.includes(id));

    if (!row) return;

    const cells = row.children;
    const image = cells[1].querySelector("img").src;
    const name = cells[2].textContent;
    const cost = cells[3].textContent;
    const category = cells[4].textContent;
    const stock = cells[5].textContent;

    document.getElementById("editProductId").value = id;
    document.getElementById("editProductName").value = name;
    document.getElementById("editProductCost").value = cost;
    document.getElementById("editProductCategory").value = category;
    document.getElementById("editProductStock").value = stock;

    const previewDiv = document.getElementById("currentImagePreview");
    previewDiv.innerHTML = `
        <p>תמונה נוכחית:</p>
        <img src="${image}" width="100">
        <p>בחר קובץ חדש רק אם רוצה לשנות</p>
    `;

    document.getElementById("editProductForm").style.display = "flex";
}

