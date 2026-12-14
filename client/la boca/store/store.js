const BASE = "http://localhost:5000/categories";
const BASEP = "http://localhost:5000/products";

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
  }
}

let products = [];

async function loadProducts() {
  try {
    const res = await fetch(BASEP);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();

    products = Array.isArray(data) ? data : (Array.isArray(data.products) ? data.products : []);

    displayProducts(products);
  } catch (err) {
    console.error("שגיאה בשליפת מוצרים:", err);
  }
}

// טעינת הסל מה-localStorage אם קיים
let cart = JSON.parse(localStorage.getItem("cart")) || [];
updateCartCount();

// עדכון עגלה ב-localStorage בכל שינוי
function saveCart() {
  localStorage.setItem("cart", JSON.stringify(cart));
  updateCartCount();
}

// עדכון מונה פריטים בעגלה
function updateCartCount() {
  const cartCount = document.getElementById("cartCount");
  if (cartCount) {
    cartCount.innerText = cart.length;
  }
}

// יצירת טאבים
fetchCategories();

function renderCategories(list) {
  const categoriesTabs = document.getElementById("categoriesTabs");
  categoriesTabs.innerHTML = ""; 
  
  const allTab = document.createElement("div");
  allTab.className = "category-tab active";
  allTab.innerText = "הכל";
  allTab.onclick = (event) => filterProducts("all", event);
  categoriesTabs.appendChild(allTab);

  if (!Array.isArray(list) || list.length === 0) {
    categoriesTabs.innerHTML += `<div style="text-align:center; padding:10px;">לא נמצאו קטגוריות</div>`;
    return;
  }

  list.forEach(cat => {
    const tab = document.createElement("div");
    tab.className = "category-tab";
    tab.innerText = cat.name;
    tab.onclick = (event) => filterProducts(cat.name, event);
    categoriesTabs.appendChild(tab);
  });
}

// הצגת מוצרים
loadProducts();

function displayProducts(list) {
  const container = document.getElementById("productsContainer");
  
  if (!list || list.length === 0) {
    container.innerHTML = '<div class="empty-state">לא נמצאו מוצרים להצגה</div>';
    return;
  }
  
  container.innerHTML = "";
  
  list.forEach(prod => {
    const card = document.createElement("div");
    card.className = "product-card";

    // כתובת תמונה
    let imageUrl;
    if (prod.image.startsWith('http://') || prod.image.startsWith('https://')) {
      imageUrl = prod.image;
    } else if (prod.image.includes('pictures')) {
      imageUrl = prod.image;
    } else {
      imageUrl = `http://localhost:5000/uploads/${prod.image}`;
    }

    // האם המוצר אזל מהמלאי?
    const outOfStock = !prod.stock || prod.quantity === 0;

    card.innerHTML = `
      <div class="product-image-container ${outOfStock ? 'out-of-stock' : ''}">
        <img src="${imageUrl}" alt="${prod.name}">
        ${outOfStock ? `
          <div class="overlay">
            <span class="material-icons">block</span>
            <p>אזל מהמלאי</p>
          </div>
        ` : ''}
      </div>
      <h3>${prod.name}</h3>
      <p class="product-price">₪${prod.cost}</p>
      
      <div class="quantity-control">
        <button class="qty-btn minus" ${outOfStock ? 'disabled' : ''} onclick="changeQty(${prod.code}, -1)">−</button>
        <span id="qty-${prod.code}" class="qty-value">1</span>
        <button class="qty-btn plus" ${outOfStock ? 'disabled' : ''} onclick="changeQty(${prod.code}, 1)">+</button>
      </div>
      
      <button class="add-btn" ${outOfStock ? 'disabled' : ''} onclick="addToCart(${prod.code})">
        <span class="material-icons">add_shopping_cart</span>
        הוסף לסל
      </button>
    `;
    container.appendChild(card);
  });
}

// סינון לפי קטגוריה
function filterProducts(catName, event) { 
  document.querySelectorAll(".category-tab").forEach(t => t.classList.remove("active")); 
  event.target.classList.add("active"); 
  
  if (catName === "all") { 
    displayProducts(products); 
  } else { 
    displayProducts(products.filter(p => p.category === catName)); 
  } 
}

// ניהול כמויות
const quantities = {};

function changeQty(code, delta) {
  const product = products.find(p => p.code === code);
  if (!product) return;

  const maxStock = product.quantity || product.stock || 0; // גודל מלאי בפועל

  if (!quantities[code]) quantities[code] = 1;

  let newQty = quantities[code] + delta;

  // לא מאפשר פחות מ-1
  if (newQty < 1) newQty = 1;

  // לא מאפשר יותר מהמלאי
  if (newQty > maxStock) {
    newQty = maxStock;
    alert(`לא ניתן להזמין יותר מ-${maxStock} יחידות מהמוצר "${product.name}"`);
  }

  quantities[code] = newQty;
  document.getElementById(`qty-${code}`).innerText = newQty;
}

// הוספה לסל
function addToCart(productCode) {
  const product = products.find(p => p.code === productCode);
  if (!product) {
    alert('מוצר לא נמצא');
    return;
  }

  const qty = quantities[productCode] || 1;
  const maxStock = product.quantity || product.stock || 0;

  // בדיקה אם כבר יש בעגלה את המוצר הזה
  const alreadyInCart = cart.filter(p => p.code === productCode).length;

  if (alreadyInCart + qty > maxStock) {
    alert(`אין מספיק מלאי! ניתן להזמין עד ${maxStock} יחידות מהמוצר "${product.name}".`);
    return;
  }

  for (let i = 0; i < qty; i++) {
    cart.push(product);
  }

  saveCart();

  const cartCount = document.getElementById("cartCount");
  cartCount.style.transform = 'scale(1.3)';
  setTimeout(() => {
    cartCount.style.transform = 'scale(1)';
  }, 200);

  alert(`${product.name} נוסף לסל (${qty} יחידות)!`);

  quantities[productCode] = 1;
  document.getElementById(`qty-${productCode}`).innerText = 1;
}

// מעבר להזמנה
function goToOrder() {
  if (cart.length === 0) {
    alert('העגלה ריקה! הוסף מוצרים לפני המעבר להזמנה.');
    return;
  }
  
  localStorage.setItem("cart", JSON.stringify(cart));
  window.location.href = "../orderForm/orderForm.html";
}

// הפיכת הפונקציות לגלובליות
window.filterProducts = filterProducts;
window.changeQty = changeQty;
window.addToCart = addToCart;
window.goToOrder = goToOrder;