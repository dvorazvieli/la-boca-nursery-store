const BASE = "http://localhost:5000/categories";

function renderCategories(list) {
    const tbody = document.getElementById("category-table-body");
    tbody.innerHTML = "";

    if (!Array.isArray(list) || list.length === 0) {
        tbody.innerHTML = `<tr><td colspan="3" style="text-align:center">לא נמצאו קטגוריות</td></tr>`;
        return;
    }

    list.forEach(cat => {
        // apiId = נשתמש ב-code אם קיים, אחרת ב-_id (למקרה יש מסמכים ישנים)
        const apiId = (typeof cat.code !== 'undefined' && cat.code !== null) ? cat.code : cat._id;
        const idDisplay = cat.code ?? cat._id ?? "";

        const tr = document.createElement("tr");
        tr.innerHTML = `
      <td>${idDisplay}</td>
      <td>${cat.name ?? "ללא שם"}</td>
      <td class="actions">
        <button class="edit" onclick="editCategory('${apiId}')">ערוך</button>
        <button class="delete" onclick="deleteCategory('${apiId}')">מחק</button>
      </td>`;
        tbody.appendChild(tr);
    });
}

function editCategory(id) {
    // מוצאים את הקטגוריה מתוך הטבלה המוצגת
    const row = [...document.querySelectorAll("#category-table-body tr")]
        .find(tr => tr.querySelector("button.edit") ?.getAttribute("onclick") ?.includes(id));

    const name = row ? row.children[1].textContent : "";

    // ממלאים את הטופס
    document.getElementById("editCategoryId").value = id;
    document.getElementById("editCategoryName").value = name;

    // מציגים את הטופס
    document.getElementById("editCategoryForm").style.display = "flex";
}


async function deleteCategory(id) {
    try {
        const res = await fetch(`${BASE}/${id}`, { method: "DELETE" });
        if (!res.ok && res.status !== 204) {
            const text = await res.text();
            throw new Error(`Delete failed: ${res.status} ${text}`);
        }
        await fetchCategories();
    } catch (err) {
        console.error("שגיאה במחיקת קטגוריה", err);
        alert("שגיאה במחיקה: " + err.message);
    }
}

async function fetchCategories() {
    try {
        const res = await fetch(BASE);
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const data = await res.json();
        console.log("data from server:", data);

        let list = Array.isArray(data) ? data : (Array.isArray(data.categories) ? data.categories : null);

        if (!Array.isArray(list)) {
            console.warn("פורמט לא צפוי מהשרת:", data);
            list = [];
        }

        renderCategories(list);
    } catch (err) {
        console.error("שגיאה בשליפת קטגוריות", err);
        const tbody = document.getElementById("category-table-body");
        tbody.innerHTML = `<tr><td colspan="3" style="color:red">שגיאה בשליפת קטגוריות: ${err.message}</td></tr>`;
    }
}

//הוספה

document.addEventListener("DOMContentLoaded", () => {
    fetchCategories();

    const form = document.getElementById("addProductForm");
    const toggleBtn = document.getElementById("toggleFormBtn");

    toggleBtn.addEventListener("click", () => {
        form.style.display = form.style.display === "none" ? "flex" : "none";
    });

    form.addEventListener("submit", async e => {
        e.preventDefault();
        const name = document.getElementById("categoryName").value.trim();
        if (!name) return alert("יש להזין שם");

        try {
            const res = await fetch(BASE, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ name })
            });
            if (!res.ok) {
                const text = await res.text();
                throw new Error(`POST failed: ${res.status} ${text}`);
            }
            form.reset();
            form.style.display = "none";
            fetchCategories();
        } catch (err) {
            console.error("שגיאה ביצירת קטגוריה", err);
            alert("שגיאה ביצירה: " + err.message);
        }
    });

    //----------------------------------------------

    // טופס עריכה
    const editForm = document.getElementById("editCategoryForm");
    const cancelEditBtn = document.getElementById("cancelEditBtn");

    // שליחת טופס עריכה
    editForm.addEventListener("submit", async e => {
        e.preventDefault(); // שלא ירענן דף

        // קבלת הערכים מהטופס
        const id = document.getElementById("editCategoryId").value;
        const name = document.getElementById("editCategoryName").value.trim();

        if (!id || !name) {
            alert("חסר מידע");
            return;
        }

        try {
            // שליחת בקשת PUT לשרת
            const res = await fetch(`${BASE}/${id}`, {
                method: "PUT",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ name })
            });

            if (!res.ok) {
                const text = await res.text();
                throw new Error(`PUT failed: ${res.status} ${text}`);
            }

            // ניקוי טופס והסתרתו
            editForm.reset();
            editForm.style.display = "none";

            // ריענון הטבלה
            fetchCategories();
        } catch (err) {
            console.error("שגיאה בעדכון קטגוריה", err);
            alert("שגיאה בעדכון: " + err.message);
        }
    });

    // כפתור ביטול עריכה
    cancelEditBtn.addEventListener("click", () => {
        editForm.reset();
        editForm.style.display = "none";
    });

});