const BASE = "http://localhost:5000/users";

async function loginCust() {
    const username = document.getElementById('username').value;
    const password = document.getElementById('password').value;
    console.log(username, password);
    try {
        const response1 = await fetch('http://localhost:5000/login', { 
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ name: username, password: password }),
        });

        if (!response1.ok) throw new Error(`HTTP ${response1.status}`);
        const data1 = await response1.json();
        if (data1.token) {
            console.log('Login successful');
            sessionStorage.setItem('token', data1.token);
            window.location.href = "../store/store.html"
        } 
    } catch(err) { 
        console.error("שגיאה בשליפת לקוחות :(", err); 
    }
}
document.getElementById('customer').addEventListener('click', loginCust);

async function loginMannager() {
    const username = document.getElementById('username').value;
    const password = document.getElementById('password').value;
    console.log(username, password);
    try {
        const response1 = await fetch('http://localhost:5000/login', { 
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ name: username, password: password }),
        });

        if (!response1.ok) throw new Error(`HTTP ${response1.status}`);
        const data1 = await response1.json();
        if (data1.token) {
            console.log('Login successful');
            sessionStorage.setItem('token', data1.token);
            const response = await fetch('http://localhost:5000/auth', { 
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${data1.token}` 
                }
            });
            if (!response.ok) throw new Error(`HTTP ${response.status}`);
            const data = await response.json();
            console.log(data.ok, data1.token)
            if (data.ok == 'V') { 
                window.location.href = "../admin/admin.html"
            } else {
                alert("אינך בעל הרשאת מנהל!!!!!");
            }
        }
    } catch(err) { 
        console.error("שגיאה בשליפת לקוחות :(", err); 
    }
}
document.getElementById('mannager').addEventListener('click', loginMannager);

async function newCustomer() {
    document.getElementById('form').style.display = 'block'; 
    document.querySelector('.container').classList.add('hidden');
}
document.getElementById('newClient').addEventListener('click', newCustomer);

function cancelRegistration() {
    document.getElementById('form').style.display = 'none'; 
    document.querySelector('.container').classList.remove('hidden');
    document.getElementById('form').reset();
}
document.getElementById('cancelBtn').addEventListener('click', cancelRegistration);

document.getElementById("form").addEventListener("submit", async function(event) {
    event.preventDefault();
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

        alert("ההרשמה בוצעה בהצלחה!");
        document.getElementById('form').style.display = 'none'; 
        document.querySelector('.container').classList.remove('hidden'); 
        document.getElementById('form').reset();

    } catch (err) {
        console.error("שגיאה ביצירת לקוח", err);
        alert("שגיאה ביצירה: " + err.message);
    }
});