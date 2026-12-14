// ==============================
// שליפת הסל והצגת פריטים
// ==============================
let cart = JSON.parse(localStorage.getItem("cart")) || [];

const cartList = document.getElementById("cartList");
const totalPriceElement = document.getElementById("totalPrice");

function renderCart() {
  cartList.innerHTML = "";
  let total = 0;

  if (cart.length === 0) {
    cartList.innerHTML = "<li>לא נבחרו מוצרים</li>";
    totalPriceElement.textContent = "₪0";
    return;
  }

  // ✅ שלב 1: מאחדים מוצרים זהים לפי קוד
  const mergedCart = {};
  cart.forEach(item => {
    const code = item.code || item.productCode;
    if (!mergedCart[code]) {
      mergedCart[code] = { ...item, quantity: 1 };
    } else {
      mergedCart[code].quantity++;
    }
  });

  // הפיכה למערך
  const uniqueItems = Object.values(mergedCart);

  // ✅ שלב 2: הצגת פריטים עם כמות
  uniqueItems.forEach((item, index) => {
    const li = document.createElement("li");
    li.className = "cart-item";

    const img = document.createElement("img");
    let imageUrl;
    if (item.image.startsWith('http://') || item.image.startsWith('https://')) {
      imageUrl = item.image;
    } else if (item.image.includes('pictures')) {
      imageUrl = item.image;
    } else {
      imageUrl = `http://localhost:5000/uploads/${item.image}`;
    }
    img.src = imageUrl;
    img.alt = item.name;
    img.className = "cart-image";

    const details = document.createElement("div");
    details.className = "cart-item-details";

    const name = document.createElement("div");
    name.className = "cart-item-name";
    name.textContent = item.name;

    const price = document.createElement("div");
    price.className = "cart-item-price";
    const itemPrice = parseFloat(item.cost) || 0;
    const itemTotal = itemPrice * item.quantity;
    price.textContent = `₪${itemTotal.toFixed(2)} (x${item.quantity})`;

    total += itemTotal;

    details.appendChild(name);
    details.appendChild(price);

    // ✅ כפתור להסרה אחת (מוחק את כל הכמות)
    const removeBtn = document.createElement("button");
    removeBtn.textContent = "×";
    removeBtn.className = "remove-btn";
    removeBtn.onclick = () => removeProductCompletely(item.code || item.productCode);

    li.appendChild(img);
    li.appendChild(details);
    li.appendChild(removeBtn);

    cartList.appendChild(li);
  });

  totalPriceElement.textContent = `₪${total.toFixed(2)}`;
}

function removeProductCompletely(code) {
  cart = cart.filter(item => (item.code || item.productCode) !== code);
  localStorage.setItem("cart", JSON.stringify(cart));
  renderCart();
}

function removeFromCart(index) {
  cart.splice(index, 1);
  localStorage.setItem("cart", JSON.stringify(cart));
  renderCart();
}

function goBackToStore() {
  window.location.href = "../store/store.html";
}

renderCart();

// ==============================
// שליפת פרטי משתמש מה-token
// ==============================
let currentUser = null;

async function loadUserData() {
  const token = sessionStorage.getItem("token");
  
  console.log("🔑 Token from sessionStorage:", token);
  
  if (!token) {
    console.log("❌ אין token - משתמש אורח");
    return;
  }

  try {
    console.log("📤 Sending request to /auth...");
    
    const res = await fetch("http://localhost:5000/auth", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${token}`
      }
    });

    console.log("📥 Response status:", res.status);

    if (!res.ok) {
      const errorData = await res.json();
      console.error("❌ Server error:", errorData);
      throw new Error(`HTTP ${res.status}: ${errorData.msg || 'Unknown error'}`);
    }
    
    const userData = await res.json();
    console.log("✅ User data received:", userData);

    currentUser = userData;

    if (userData && userData.name) {
      // מילוי השדות אם הם קיימים
      const fullnameInput = document.querySelector('input[name="fullname"]');
      const phoneInput = document.querySelector('input[name="phone"]');
      const emailInput = document.querySelector('input[name="email"]');
      
      if (fullnameInput) fullnameInput.value = userData.name || "";
      if (phoneInput) phoneInput.value = userData.phone || "";
      if (emailInput) emailInput.value = userData.email || "";
      
      console.log("✅ Fields filled successfully!");
    }
  } catch (err) {
    console.error("🔥 שגיאה בשליפת פרטי משתמש:", err);
  }
}

loadUserData();

// ==============================
// שליחת הזמנה ל-DB
// ==============================
document.getElementById("orderForm").addEventListener("submit", async function(e) {
  e.preventDefault();
  
  // 🔍 שליפת השדות מהטופס - עם בדיקה
  const fullnameInput = document.querySelector('input[name="fullname"]');
  const phoneInput = document.querySelector('input[name="phone"]');
  const emailInput = document.querySelector('input[name="email"]');
  const addressInput = document.querySelector('input[name="address"]');
  const notesInput = document.querySelector('textarea[name="notes"]');
  
  // בדיקה שהשדות קיימים
  if (!fullnameInput || !phoneInput || !addressInput) {
    console.error("❌ לא נמצאו שדות בטופס!");
    alert("שגיאה: לא ניתן למצוא את שדות הטופס");
    return;
  }
  
  const fullname = fullnameInput.value.trim();
  const phone = phoneInput.value.trim();
  const email = emailInput ? emailInput.value.trim() : "";
  const address = addressInput.value.trim();
  const notes = notesInput ? notesInput.value.trim() : "";
  
  console.log("📝 Form values:", { fullname, phone, email, address, notes });
  
  // וולידציה בסיסית
  if (!fullname || !phone || !address) {
    alert("אנא מלא את כל השדות החובה (שם מלא, טלפון, כתובת)");
    return;
  }
  
  // בדיקת פורמט טלפון (אופציונלי)
  const phoneRegex = /^0\d{8,9}$/;
  if (!phoneRegex.test(phone)) {
    alert("אנא הזן מספר טלפון תקין (מתחיל ב-0 ו-9-10 ספרות)");
    return;
  }
  
  // חישוב סכום כולל
  const totalAmount = cart.reduce((sum, item) => sum + (parseFloat(item.cost) || 0), 0);
  
  // בניית מערך המוצרים להזמנה
  const productsInOrder = cart.map(item => ({
    code: item.code || item.productCode || 0,
    amount: item.quantity || 1
  }));
  
  console.log("🛒 Cart items:", cart);
  console.log("📦 Products in order:", productsInOrder);
  
  // בניית אובייקט ההזמנה
  const orderData = {
    pay: totalAmount,
    address: address,
    status: 'ממתינה',
    productsInOrder: productsInOrder,
    text: notes || "ללא הערות",
    customerId: currentUser?.code || 0,
    custName: fullname,
    phone: phone,
    email: email
  };
  
  console.log("📦 Order data to send:", orderData);
  console.log("👤 Current user:", currentUser);
  
  try {
    const response = await fetch("http://localhost:5000/orders", {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify(orderData)
    });
    
    console.log("📥 Response status:", response.status);
    
    if (!response.ok) {
      const errorData = await response.json();
      console.error("❌ Server error:", errorData);
      console.error("❌ Full error details:", JSON.stringify(errorData, null, 2));
      
      if (errorData.error?.message) {
        alert(`שגיאה: ${errorData.error.message}`);
      } else {
        alert("שגיאה בשמירת ההזמנה. אנא נסה שוב.");
      }
      return;
    }

// ==============================
// עדכון מלאי מוצרים אחרי הזמנה
// ==============================
async function updateProductStock(productsInOrder) {
  for (const item of productsInOrder) {
    try {
      // נניח שיש לך endpoint כזה בשרת:
      // PUT http://localhost:5000/products/:code
      const res = await fetch(`http://localhost:5000/products/${item.code}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          // נניח שבשרת השדה הוא "amount" — כמה נשאר במלאי
          changeAmount: -item.amount // נוריד מהמלאי
        })
      });

      if (!res.ok) {
        const text = await res.text();
        throw new Error(`עדכון מוצר ${item.code} נכשל: ${res.status} ${text}`);
      }

      console.log(`✅ עודכן מלאי למוצר ${item.code}`);
    } catch (err) {
      console.error("❌ שגיאה בעדכון מלאי:", err);
      alert(`שגיאה בעדכון מלאי למוצר ${item.code}: ${err.message}`);
    }
  }
}
    
    const savedOrder = await response.json();
    console.log("✅ Order saved successfully:", savedOrder);
    // עדכון מלאי אחרי הזמנה
    await updateProductStock(productsInOrder);

    
    showSuccessModal(fullname, savedOrder.code, totalAmount);
    
  } catch (error) {
    console.error("🔥 שגיאה בשליחת ההזמנה:", error);
    alert("אופס! משהו השתבש בשליחת ההזמנה.\nאנא נסה שוב או פנה לתמיכה.");
  }
});

// ==============================
// Success Modal Functions
// ==============================
function showSuccessModal(customerName, orderNumber, totalAmount) {
  const modal = document.getElementById('successModal');
  if (!modal) {
    console.error('❌ Modal element not found!');
    alert(`תודה ${customerName}! ההזמנה נשלחה בהצלחה 🎉\nמספר הזמנה: ${orderNumber}`);
    localStorage.removeItem("cart");
    window.location.href = "../store/store.html";
    return;
  }

  document.getElementById('modalCustomerName').textContent = customerName;
  document.getElementById('modalOrderNumber').textContent = '#' + orderNumber;
  document.getElementById('modalTotalAmount').textContent = '₪' + totalAmount.toFixed(2);
  
  const logoContainer = document.getElementById('modalLogo');
  if (logoContainer) {
    logoContainer.innerHTML = `<img src="../לוגו בקטן.png" alt="Logo">`;
  }
  
  modal.classList.add('active');
  document.body.style.overflow = 'hidden';
}

function closeSuccessModal() {
  const modal = document.getElementById('successModal');
  if (modal) {
    modal.classList.remove('active');
  }
  document.body.style.overflow = 'auto';
  
  localStorage.removeItem("cart");
  window.location.href = "../store/store.html";
}

document.addEventListener('DOMContentLoaded', function() {
  const modal = document.getElementById('successModal');
  if (modal) {
    modal.addEventListener('click', function(e) {
      if (e.target === this) {
        closeSuccessModal();
      }
    });
  }
});