

const API = 'http://localhost:3000';



document.querySelectorAll('a[href^="#"]').forEach(link => {
  link.addEventListener('click', e => {
    e.preventDefault();
    const t = document.querySelector(link.getAttribute('href'));
    if (t) t.scrollIntoView({ behavior: 'smooth' });
  });
});


function toast(msg, type = '') {
  document.querySelectorAll('.toast').forEach(t => t.remove());
  const div = document.createElement('div');
  div.className = `toast ${type}`;
  div.textContent = msg;
  document.body.appendChild(div);
  setTimeout(() => div.remove(), 3000);
}



function showLogin() {
  document.getElementById('loginModal').classList.add('open');
}

function hideLogin(e) {
  if (!e || e.target.id === 'loginModal') {
    document.getElementById('loginModal').classList.remove('open');
  }
}



function showSignup() {
  document.getElementById('signupModal').classList.add('open');
  document.getElementById('loginModal').classList.remove('open');
}

function hideSignup(e) {
  if (!e || e.target.id === 'signupModal') {
    document.getElementById('signupModal').classList.remove('open');
  }
}



async function doSignup(e) {
  e.preventDefault();
  const data = {
    fullName: document.getElementById('s_name').value,
    email:    document.getElementById('s_email').value,
    username: document.getElementById('s_user').value,
    password: document.getElementById('s_pass').value,
    role:     document.getElementById('s_role').value
  };

  try {
    const res    = await fetch(`${API}/register`, {
      method:  'POST',
      headers: { 'Content-Type': 'application/json' },
      body:    JSON.stringify(data)
    });
    const result = await res.json();

    if (!res.ok) { toast(result.message, 'error'); return; }

    toast('Account created! Login now.', 'success');
    hideSignup();
    showLogin();
  } catch {
    toast('Not connecting to the server.', 'error');
  }
}



async function doLogin(e) {
  e.preventDefault();
  const data = {
    username: document.getElementById('username').value,
    password: document.getElementById('password').value
  };

  try {
    const res    = await fetch(`${API}/api/login`, {
      method:  'POST',
      headers: { 'Content-Type': 'application/json' },
      body:    JSON.stringify(data)
    });
    const result = await res.json();

    if (!res.ok) { toast(result.message, 'error'); return; }

    window.currentUser = result.user;
    hideLogin();
    openDashboard(result.user);
  } catch {
    toast('Server is not running  — Run node server.js ', 'error');
  }
}




async function openDashboard(user) {
  document.getElementById('dashModal').classList.add('open');
  document.getElementById('roleTag').textContent = user.Role;

  
  try {
    const res  = await fetch(`${API}/dashboard`);
    const data = await res.json();
    document.getElementById('c1').textContent = data.totalCustomers;
    document.getElementById('c2').textContent = data.totalVehicles;
    document.getElementById('c3').textContent = data.totalSales;
    document.getElementById('c4').textContent = 'PKR ' + Number(data.totalRevenue).toLocaleString();
  } catch {
    toast('Stats not loading', 'error');
  }

  
  const box = document.getElementById('dashActions');
  box.innerHTML = '';

  const actions = [
    { name: '👤 Customers',   roles: ['admin', 'employee'], fn: openCustomers },
    { name: '🚗 Vehicles',    roles: ['admin', 'employee'], fn: openVehicles  },
    { name: '📊 Sales',       roles: ['admin', 'employee'], fn: openSales     },
    { name: '📋 Report',      roles: ['admin'],             fn: openReport    },
  ];

  actions.forEach(a => {
    if (a.roles.includes(user.Role)) {
      const btn = document.createElement('button');
      btn.className  = 'dash-action-btn';
      btn.textContent = a.name;
      btn.onclick    = a.fn;
      box.appendChild(btn);
    }
  });
}

function hideDash(e) {
  if (!e || e.target.id === 'dashModal') {
    document.getElementById('dashModal').classList.remove('open');
  }
}



function openCustomers() {
  document.getElementById('custModal').classList.add('open');
  loadCustomers();
}

function closeCust(e) {
  if (!e || e.target.id === 'custModal') {
    document.getElementById('custModal').classList.remove('open');
  }
}


async function loadCustomers() {
  try {
    const res  = await fetch(`${API}/customers`);
    const data = await res.json();
    const body = document.getElementById('custBody');

    if (!data.length) {
      body.innerHTML = '<tr><td colspan="4" style="color:#aaa;text-align:center">Cant find any customer</td></tr>';
      return;
    }

    body.innerHTML = data.map(c => `
      <tr>
        <td>${c.CustomerID}</td>
        <td>${c.Name}</td>
        <td>${c.Contact}</td>
        <td>
          <button class="tbl-btn" onclick="editCustomer(${c.CustomerID}, '${c.Name}', '${c.Contact}')">Edit</button>
          <button class="tbl-btn del" onclick="deleteCustomer(${c.CustomerID})">Delete</button>
        </td>
      </tr>
    `).join('');
  } catch {
    toast('Customers not loaded', 'error');
  }
}


function editCustomer(id, name, contact) {
  document.getElementById('cust_id').value      = id;
  document.getElementById('cust_name').value    = name;
  document.getElementById('cust_contact').value = contact;
}


function clearCustForm() {
  document.getElementById('cust_id').value      = '';
  document.getElementById('cust_name').value    = '';
  document.getElementById('cust_contact').value = '';
}


async function saveCustomer() {
  const id      = document.getElementById('cust_id').value;
  const name    = document.getElementById('cust_name').value.trim();
  const contact = document.getElementById('cust_contact').value.trim();

  if (!name || !contact) { toast('Name and Contact is compulsory', 'error'); return; }

  try {
    const url    = id ? `${API}/customers/${id}` : `${API}/customers`;
    const method = id ? 'PUT' : 'POST';

    const res = await fetch(url, {
      method,
      headers: { 'Content-Type': 'application/json' },
      body:    JSON.stringify({ name, contact })
    });

    if (!res.ok) { toast('Error ho gaya', 'error'); return; }

    toast(id ? 'Customer updated ' : 'Customer added ', 'success');
    clearCustForm();
    loadCustomers();
  } catch {
    toast('Server error', 'error');
  }
}


async function deleteCustomer(id) {
  if (!confirm('Do you want to delete this customer?')) return;

  try {
    await fetch(`${API}/customers/${id}`, { method: 'DELETE' });
    toast('Customer deleted', 'success');
    loadCustomers();
  } catch {
    toast('not deleted', 'error');
  }
}



function openVehicles() {
  document.getElementById('vehModal').classList.add('open');
  loadVehicles();
}

function closeVeh(e) {
  if (!e || e.target.id === 'vehModal') {
    document.getElementById('vehModal').classList.remove('open');
  }
}

async function loadVehicles() {
  try {
    const res  = await fetch(`${API}/vehicles`);
    const data = await res.json();
    const body = document.getElementById('vehBody');

    if (!data.length) {
      body.innerHTML = '<tr><td colspan="5" style="color:#aaa;text-align:center">NO Vehicle found</td></tr>';
      return;
    }

    body.innerHTML = data.map(v => `
      <tr>
        <td>${v.VehicleID}</td>
        <td>${v.Model}</td>
        <td>PKR ${Number(v.Price).toLocaleString()}</td>
        <td>${v.Stock}</td>
        <td>
          <button class="tbl-btn" onclick="editVehicle(${v.VehicleID}, '${v.Model}', ${v.Price}, ${v.Stock})">Edit</button>
          <button class="tbl-btn del" onclick="deleteVehicle(${v.VehicleID})">Delete</button>
        </td>
      </tr>
    `).join('');
  } catch {
    toast('Vehicles not loaded ', 'error');
  }
}

function editVehicle(id, model, price, stock) {
  document.getElementById('veh_id').value    = id;
  document.getElementById('veh_model').value = model;
  document.getElementById('veh_price').value = price;
  document.getElementById('veh_stock').value = stock;
}

function clearVehForm() {
  document.getElementById('veh_id').value    = '';
  document.getElementById('veh_model').value = '';
  document.getElementById('veh_price').value = '';
  document.getElementById('veh_stock').value = '1';
}

async function saveVehicle() {
  const id    = document.getElementById('veh_id').value;
  const model = document.getElementById('veh_model').value.trim();
  const price = document.getElementById('veh_price').value;
  const stock = document.getElementById('veh_stock').value;

  if (!model || !price) { toast('Model and price is compulsory', 'error'); return; }

  try {
    const url    = id ? `${API}/vehicles/${id}` : `${API}/vehicles`;
    const method = id ? 'PUT' : 'POST';

    const res = await fetch(url, {
      method,
      headers: { 'Content-Type': 'application/json' },
      body:    JSON.stringify({ model, price, stock })
    });

    if (!res.ok) { toast('Error done', 'error'); return; }

    toast(id ? 'Vehicle updated ' : 'Vehicle added', 'success');
    clearVehForm();
    loadVehicles();
  } catch {
    toast('Server error', 'error');
  }
}

async function deleteVehicle(id) {
  if (!confirm('Do you want to delete this vehicle?')) return;

  try {
    await fetch(`${API}/vehicles/${id}`, { method: 'DELETE' });
    toast('Vehicle deleted', 'success');
    loadVehicles();
  } catch {
    toast('Not deleted', 'error');
  }
}



async function openSales() {
  document.getElementById('saleModal').classList.add('open');

 
  try {
    const [custs, vehs] = await Promise.all([
      fetch(`${API}/customers`).then(r => r.json()),
      fetch(`${API}/vehicles`).then(r => r.json())
    ]);

    const custSel = document.getElementById('sale_cust');
    const vehSel  = document.getElementById('sale_veh');

    custSel.innerHTML = '<option value=""> Choose customer </option>' +
      custs.map(c => `<option value="${c.CustomerID}">${c.Name}</option>`).join('');

    vehSel.innerHTML = '<option value=""> Choose Vehicle  </option>' +
      vehs.map(v => `<option value="${v.VehicleID}" data-price="${v.Price}">${v.Model} — PKR ${Number(v.Price).toLocaleString()}</option>`).join('');

 
    vehSel.onchange = () => {
      const opt = vehSel.options[vehSel.selectedIndex];
      document.getElementById('sale_amount').value = opt.dataset.price || '';
    };
  } catch {
    toast('Cant load Dropdowns', 'error');
  }

  loadSales();
}

function closeSale(e) {
  if (!e || e.target.id === 'saleModal') {
    document.getElementById('saleModal').classList.remove('open');
  }
}

async function loadSales() {
  try {
    const res  = await fetch(`${API}/sales`);
    const data = await res.json();
    const body = document.getElementById('saleBody');

    if (!data.length) {
      body.innerHTML = '<tr><td colspan="6" style="color:#aaa;text-align:center">Koi sale nahi mili</td></tr>';
      return;
    }

    body.innerHTML = data.map(s => `
      <tr>
        <td>${s.SaleID}</td>
        <td>${s.CustomerName}</td>
        <td>${s.VehicleModel}</td>
        <td>PKR ${Number(s.Amount).toLocaleString()}</td>
        <td>${s.SaleDate}</td>
        <td><button class="tbl-btn del" onclick="deleteSale(${s.SaleID})">Del</button></td>
      </tr>
    `).join('');
  } catch {
    toast('Sales load nahi hue', 'error');
  }
}

async function saveSale() {
  const customerId = document.getElementById('sale_cust').value;
  const vehicleId  = document.getElementById('sale_veh').value;
  const amount     = document.getElementById('sale_amount').value;

  if (!customerId || !vehicleId || !amount) {
    toast('Customer, vehicle and amount is compulsory', 'error');
    return;
  }

  try {
    const res = await fetch(`${API}/sales`, {
      method:  'POST',
      headers: { 'Content-Type': 'application/json' },
      body:    JSON.stringify({ customerId, vehicleId, amount })
    });

    if (!res.ok) { toast('Sale record nahi hua', 'error'); return; }

    toast('Sale record ho gaya ', 'success');
    document.getElementById('sale_cust').value   = '';
    document.getElementById('sale_veh').value    = '';
    document.getElementById('sale_amount').value = '';
    loadSales();
  } catch {
    toast('Servererror', 'error');
  }
}

async function deleteSale(id) {
  if (!confirm('Do you want to delete the sale?')) return;

  try {
    await fetch(`${API}/sales/${id}`, { method: 'DELETE' });
    toast('Sale deleted', 'success');
    loadSales();
  } catch {
    toast('Not Deleted', 'error');
  }
}



async function openReport() {
  document.getElementById('reportModal').classList.add('open');

  try {
    const res  = await fetch(`${API}/report`);
    const data = await res.json();
    const body = document.getElementById('reportBody');

    if (!data.length) {
      body.innerHTML = '<tr><td colspan="3" style="color:#aaa;text-align:center">No data</td></tr>';
      return;
    }

    body.innerHTML = data.map(r => `
      <tr>
        <td>${r.CustomerName}</td>
        <td>${r.TotalSales}</td>
        <td>PKR ${Number(r.TotalAmount).toLocaleString()}</td>
      </tr>
    `).join('');
  } catch {
    toast('Report not load ', 'error');
  }
}

function closeReport(e) {
  if (!e || e.target.id === 'reportModal') {
    document.getElementById('reportModal').classList.remove('open');
  }
}


function handleContact(e) {
  e.preventDefault();
  toast('Message sent! ', 'success');
  e.target.reset();
}



document.addEventListener('keydown', e => {
  if (e.key !== 'Escape') return;
  ['loginModal','signupModal','dashModal','custModal','vehModal','saleModal','reportModal']
    .forEach(id => document.getElementById(id)?.classList.remove('open'));
});
