const API_URL = 'http://localhost:5000';

let ordersData = [];

// ========== אתחול ==========
document.addEventListener('DOMContentLoaded', () => {
  loadOrders();
  initFilters();
});

// ========== טעינת הזמנות ==========
async function loadOrders() {
  try {
    const response = await fetch(`${API_URL}/orders`);
    if (!response.ok) throw new Error('שגיאה בטעינת הזמנות');
    
    ordersData = await response.json();
    
    // סינון אוטומטי להזמנות ממתינות בטעינה ראשונה
    const waitingOrders = ordersData.filter(order => order.status === 'ממתינה');
    renderOrders(waitingOrders);
    
    // עדכון הסלקט להצגת "ממתינה"
    document.getElementById('filterStatus').value = 'ממתינה';
  } catch (error) {
    console.error('שגיאה בטעינת הזמנות:', error);
    showError('לא ניתן לטעון את ההזמנות. אנא נסה שוב.');
  }
}

// ========== הצגת הזמנות ==========
function renderOrders(orders) {
  const tbody = document.getElementById('orders-table-body');
  
  if (orders.length === 0) {
    tbody.innerHTML = '<tr><td colspan="8" style="text-align: center; padding: 20px;">לא נמצאו הזמנות</td></tr>';
    return;
  }

  tbody.innerHTML = orders.map(order => {
    const isWaiting = order.status === 'ממתינה';
    const actionButton = isWaiting 
      ? `<button class="status-change" onclick="quickStatusChange(${order.code})">📦 סמן כנשלחה</button>`
      : `<button class="delete" onclick="deleteOrder(${order.code})">מחק</button>`;
    
    return `
      <tr>
        <td>${order.code}</td>
        <td>${order.customerId || 'אורח'}</td>
        <td>${order.custName || 'לא צוין'}</td>
        <td>${order.address || 'לא צוינה'}</td>
        <td>${formatDate(order.createdAt)}</td>
        <td><span class="status-badge status-${order.status || 'ממתינה'}">${order.status || 'ממתינה'}</span></td>
        <td>₪${order.pay || 0}</td>
        <td class="actions">
          <button class="view" onclick="viewOrderDetails(${order.code})">צפייה</button>
          ${actionButton}
        </td>
      </tr>
    `;
  }).join('');
}

function formatDate(dateString) {
  if (!dateString) return 'לא צוין';
  const date = new Date(dateString);
  return date.toLocaleDateString('he-IL', { 
    year: 'numeric', 
    month: '2-digit', 
    day: '2-digit' 
  });
}

// ========== סינון הזמנות ==========
function initFilters() {
  document.getElementById('searchCustomer').addEventListener('input', filterOrders);
  document.getElementById('filterStatus').addEventListener('change', filterOrders);
}

function filterOrders() {
  const searchTerm = document.getElementById('searchCustomer').value.trim().toLowerCase();
  const statusFilter = document.getElementById('filterStatus').value;

  let filtered = ordersData;

  // סינון לפי שם לקוח או מספר הזמנה או קוד לקוח
  if (searchTerm) {
    filtered = filtered.filter(order => 
      (order.custName || '').toLowerCase().includes(searchTerm) ||
      order.code.toString().includes(searchTerm) ||
      (order.customerId && order.customerId.toString().includes(searchTerm))
    );
  }

  // סינון לפי סטטוס
  if (statusFilter) {
    filtered = filtered.filter(order => order.status === statusFilter);
  }

  renderOrders(filtered);
}

// ========== שינוי מהיר של סטטוס ==========
async function quickStatusChange(code) {
  if (!confirm(`האם לסמן הזמנה ${code} כנשלחה?`)) return;

  try {
    const getResponse = await fetch(`${API_URL}/orders/${code}`);
    if (!getResponse.ok) throw new Error('שגיאה בטעינת הזמנה');
    
    const order = await getResponse.json();
    
    const cleanProducts = order.productsInOrder?.map(item => ({
      code: item.code,
      amount: item.amount
    })) || [];
    
    const updateData = {
      customerId: order.customerId,
      custName: order.custName,
      phone: order.phone,
      email: order.email,
      address: order.address,
      text: order.text,
      pay: order.pay,
      status: 'נשלחה',
      productsInOrder: cleanProducts
    };
    
    const response = await fetch(`${API_URL}/orders/${code}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(updateData)
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error('Server error:', errorText);
      throw new Error('שגיאה בעדכון סטטוס');
    }

    showSuccess('ההזמנה סומנה כנשלחה!');
    loadOrders();
  } catch (error) {
    console.error('שגיאה בעדכון סטטוס:', error);
    showError('לא ניתן לעדכן את הסטטוס');
  }
}

// ========== צפייה בפרטי הזמנה ==========
async function viewOrderDetails(code) {
  try {
    const response = await fetch(`${API_URL}/orders/${code}`);
    if (!response.ok) throw new Error('שגיאה בטעינת הזמנה');
    
    const order = await response.json();

    // מוצרים – רק קוד וכמות
    let productsHTML = '<ul class="products-list">';
    if (order.productsInOrder && order.productsInOrder.length > 0) {
      productsHTML += order.productsInOrder.map(item => `
        <li>
          <span class="product-code">קוד: ${item.code}</span>
          <span class="product-amount">כמות: ${item.amount}</span>
        </li>
      `).join('');
    } else {
      productsHTML += '<li>אין מוצרים בהזמנה</li>';
    }
    productsHTML += '</ul>';

    // מוצרים – רק קוד וכמות, מאוחדים לפי קוד
let unitedProductsHTML = '<ul class="products-list">';

if (order.productsInOrder && order.productsInOrder.length > 0) {
  // 1️⃣ מאחדים מוצרים עם אותו code
  const mergedProducts = {};
  order.productsInOrder.forEach(item => {
    if (!mergedProducts[item.code]) {
      mergedProducts[item.code] = { code: item.code, amount: 0 };
    }
    mergedProducts[item.code].amount += item.amount;
  });

  // 2️⃣ ממירים לרשימה ומכינים HTML
  const mergedList = Object.values(mergedProducts);
  unitedProductsHTML += mergedList.map(item => `
    <li>
      <span class="product-code">קוד: ${item.code}</span>
      <span class="product-amount">כמות: ${item.amount}</span>
    </li>
  `).join('');
} else {
  unitedProductsHTML += '<li>אין מוצרים בהזמנה</li>';
}

unitedProductsHTML += '</ul>';

    // הצגת פרטי הזמנה
    document.getElementById('modalOrderDetails').innerHTML = `
      <div class="order-info-section">
        <h4>📋 פרטי הזמנה</h4>
        <div class="info-grid">
          <div class="info-item"><span class="info-label">מספר הזמנה:</span> <span class="info-value">#${order.code}</span></div>
          <div class="info-item"><span class="info-label">תאריך הזמנה:</span> <span class="info-value">${formatDate(order.createdAt)}</span></div>
          <div class="info-item"><span class="info-label">כתובת למשלוח:</span> <span class="info-value">${order.address || 'לא צוינה כתובת'}</span></div>
          <div class="info-item"><span class="info-label">סטטוס:</span> <span class="info-value"><span class="status-badge status-${order.status || 'ממתינה'}">${order.status || 'ממתינה'}</span></span></div>
        </div>
      </div>

      <div class="order-info-section">
        <h4>👤 פרטי לקוח</h4>
        <div class="info-grid">
          <div class="info-item"><span class="info-label">קוד לקוח:</span> <span class="info-value">${order.customerId === 0 ? 'אורח' : '#' + order.customerId}</span></div>
          <div class="info-item"><span class="info-label">שם מלא:</span> <span class="info-value">${order.custName || 'לא צוין'}</span></div>
          <div class="info-item"><span class="info-label">טלפון:</span> <span class="info-value">${order.phone || 'לא צוין'}</span></div>
          <div class="info-item"><span class="info-label">אימייל:</span> <span class="info-value">${order.email || 'לא צוין'}</span></div>
        </div>
      </div>

      <div class="order-info-section">
        <h4>🛒 מוצרים בהזמנה</h4>
        ${unitedProductsHTML}
      </div>

      <div class="order-info-section">
        <h4>💰 פרטי תשלום</h4>
        <div class="payment-box">
          <span>סכום לתשלום:</span>
          <span class="total-amount">₪${order.pay || 0}</span>
        </div>
      </div>
    `;

    // הצגת המודל
    document.getElementById('orderModal').style.display = 'block';

  } catch (error) {
    console.error('שגיאה בטעינת פרטי הזמנה:', error);
    showError('לא ניתן לטעון את פרטי ההזמנה');
  }
}

// ניהול סגירת מודל
document.querySelector('.close')?.addEventListener('click', () => {
  document.getElementById('orderModal').style.display = 'none';
});

window.addEventListener('click', (event) => {
  const modal = document.getElementById('orderModal');
  if (event.target === modal) modal.style.display = 'none';
});

// ========== הודעות למשתמש ==========
function showError(message) {
  alert('❌ ' + message);
}

function showSuccess(message) {
  alert('✅ ' + message);
}

// ========== מחיקת הזמנה ==========
async function deleteOrder(code) {
  if (!confirm(`האם אתה בטוח שברצונך למחוק את ההזמנה מספר ${code}?`)) return;

  try {
    const response = await fetch(`${API_URL}/orders/${code}`, {
      method: 'DELETE'
    });

    if (!response.ok) throw new Error('שגיאה במחיקת ההזמנה');

    // הסרה מקומית ממערך הנתונים
    ordersData = ordersData.filter(order => order.code !== code);

    showSuccess('ההזמנה נמחקה בהצלחה!');

    // הפעלת סינון מחדש לפי מצב המשתמש (חיפוש/סטטוס נבחר)
    filterOrders();

  } catch (error) {
    console.error('שגיאה במחיקת הזמנה:', error);
    showError('לא ניתן היה למחוק את ההזמנה');
  }
}

