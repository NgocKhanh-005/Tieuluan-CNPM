const PRODUCTS_KEY = 'nk_products';
const USERS_KEY = 'nk_users';
const ORDERS_KEY = 'nk_orders';

let currentPage = 1;
const itemsPerPage = 5;

document.addEventListener('DOMContentLoaded', () => {
    checkAdminAccess();
    initFullProductData();
    loadDashboardStats();

    const defaultTab = document.querySelector('.menu-item.active');
    if (defaultTab) {
        const tabName = defaultTab.getAttribute('onclick').match(/'([^']+)'/)[1];
        if (tabName === 'products') loadProducts();
        if (tabName === 'orders') loadOrders();
        if (tabName === 'users') loadUsers();
    } else {
        loadProducts();
    }
});

function checkAdminAccess() {
    const user = JSON.parse(localStorage.getItem('nk_currentUser'));
    if (!user || user.role !== 'admin') {
        alert('Cảnh báo: Bạn không có quyền truy cập!');
        window.location.href = 'index.html';
    }
}

function logoutAdmin() {
    if (confirm('Bạn muốn đăng xuất?')) {
        localStorage.removeItem('nk_currentUser');
        window.location.href = 'index.html';
    }
}

function switchTab(tabName, btnElement) {
    document.querySelectorAll('.section-content').forEach(el => el.classList.remove('active'));
    document.getElementById(tabName + '-section').classList.add('active');

    document.querySelectorAll('.menu-item').forEach(el => el.classList.remove('active'));
    btnElement.classList.add('active');

    if (tabName === 'dashboard') loadDashboardStats();
    if (tabName === 'users') loadUsers();
    if (tabName === 'products') loadProducts();
    if (tabName === 'orders') loadOrders();
}

function loadProducts() {
    let products = JSON.parse(localStorage.getItem(PRODUCTS_KEY)) || [];
    const tbody = document.getElementById('productTableBody');
    if (!tbody) return;
    tbody.innerHTML = '';

    if (products.length === 0) {
        tbody.innerHTML = '<tr><td colspan="5" class="text-center py-4">Kho trống.</td></tr>';
        renderPagination(0);
        return;
    }

    products.reverse();
    const startIndex = (currentPage - 1) * itemsPerPage;
    const endIndex = startIndex + itemsPerPage;
    const paginatedProducts = products.slice(startIndex, endIndex);

    paginatedProducts.forEach(p => {
        const priceVND = new Intl.NumberFormat('vi-VN').format(p.price) + 'đ';
        const row = `
            <tr>
                <td><img src="${p.img}" class="img-preview" onerror="this.src='assets/logo – Đã sửa.png'"></td>
                <td><span class="fw-bold text-dark">${p.name}</span></td>
                <td><span class="text-danger fw-bold">${priceVND}</span></td>
                <td><span class="badge bg-info text-dark">${p.category}</span></td>
                <td class="text-center">
                    <button class="btn-action btn-edit" onclick="editProduct(${p.id})" title="Sửa"><i class="fa-solid fa-pen"></i></button>
                    <button class="btn-action btn-del" onclick="deleteProduct(${p.id})" title="Xóa"><i class="fa-solid fa-trash"></i></button>
                </td>
            </tr>`;
        tbody.innerHTML += row;
    });

    const totalEl = document.getElementById('total-products');
    if (totalEl) totalEl.innerText = products.length;
    renderPagination(products.length);
}

function renderPagination(totalItems) {
    const paginationEl = document.getElementById('productPagination');
    if (!paginationEl) return;
    paginationEl.innerHTML = '';

    const totalPages = Math.ceil(totalItems / itemsPerPage);
    if (totalPages <= 1) return;

    for (let i = 1; i <= totalPages; i++) {
        const li = document.createElement('li');
        li.className = `page-item ${i === currentPage ? 'active' : ''}`;
        li.innerHTML = `<button class="page-link" onclick="changePage(${i})">${i}</button>`;
        paginationEl.appendChild(li);
    }
}

function changePage(page) {
    currentPage = page;
    loadProducts();
}

function prepareAddProduct() {
    resetForm();
    document.getElementById('modalTitle').innerText = "Thêm Sản Phẩm Mới";
    const modal = new bootstrap.Modal(document.getElementById('productModal'));
    modal.show();
}

function saveProduct() {
    const id = document.getElementById('productId').value;
    const name = document.getElementById('productName').value;
    let priceInput = document.getElementById('productPrice').value;
    const category = document.getElementById('productCategory').value;
    const img = document.getElementById('productImg').value || 'assets/logo – Đã sửa.png';

    if (!name || !priceInput) { alert('Vui lòng nhập tên và giá!'); return; }

    let finalPrice = Number(priceInput);
    if (finalPrice < 10000) finalPrice = finalPrice * 1000;

    let products = JSON.parse(localStorage.getItem(PRODUCTS_KEY)) || [];

    if (id) {
        const index = products.findIndex(p => p.id == id);
        if (index > -1) products[index] = { id: Number(id), name, price: finalPrice, category, img };
    } else {
        products.push({ id: Date.now(), name, price: finalPrice, category, img });
    }

    localStorage.setItem(PRODUCTS_KEY, JSON.stringify(products));
    const modalEl = document.getElementById('productModal');
    const modal = bootstrap.Modal.getInstance(modalEl);
    if (modal) modal.hide();

    currentPage = 1;
    loadProducts();
    alert('Đã lưu thành công!');
}

function deleteProduct(id) {
    if (confirm("Xóa sản phẩm này?")) {
        let products = JSON.parse(localStorage.getItem(PRODUCTS_KEY)) || [];
        products = products.filter(p => p.id !== id);
        localStorage.setItem(PRODUCTS_KEY, JSON.stringify(products));
        loadProducts();
    }
}

function editProduct(id) {
    let products = JSON.parse(localStorage.getItem(PRODUCTS_KEY)) || [];
    const p = products.find(i => i.id === id);
    if (p) {
        document.getElementById('productId').value = p.id;
        document.getElementById('productName').value = p.name;
        let displayPrice = p.price >= 10000 && p.price % 1000 === 0 ? p.price / 1000 : p.price;
        document.getElementById('productPrice').value = displayPrice;
        document.getElementById('productCategory').value = p.category;
        document.getElementById('productImg').value = p.img;
        previewImage(p.img);
        document.getElementById('modalTitle').innerText = "Cập Nhật Sản Phẩm";
        new bootstrap.Modal(document.getElementById('productModal')).show();
    }
}

function resetForm() {
    document.getElementById('productForm').reset();
    document.getElementById('productId').value = '';
    previewImage('assets/logo – Đã sửa.png');
}

function previewImage(url) {
    const img = document.getElementById('imgPreview');
    img.src = url || 'assets/logo – Đã sửa.png';
    img.onerror = function () { this.src = 'assets/logo – Đã sửa.png'; }
}

function loadOrders() {
    let orders = JSON.parse(localStorage.getItem(ORDERS_KEY)) || [];
    const tbody = document.getElementById('orderTableBody');
    if (!tbody) return;
    tbody.innerHTML = '';

    const pendingCount = orders.filter(o => o.status === 'pending').length;
    const badge = document.getElementById('pending-count');
    if (badge) {
        badge.innerText = pendingCount;
        badge.style.display = pendingCount > 0 ? 'inline-block' : 'none';
    }
    const totalPendingEl = document.getElementById('total-orders-pending');
    if (totalPendingEl) totalPendingEl.innerText = pendingCount;

    if (orders.length === 0) {
        tbody.innerHTML = '<tr><td colspan="6" class="text-center py-5 text-muted fst-italic">Chưa có đơn hàng nào.</td></tr>';
        return;
    }

    [...orders].reverse().forEach(order => {
        const totalVND = new Intl.NumberFormat('vi-VN').format(order.total) + 'đ';
        let statusBadge = '';
        if (order.status === 'pending') {
            statusBadge = '<span class="badge bg-warning text-dark"><i class="fa-solid fa-hourglass-half me-1"></i> Chờ xử lý</span>';
        } else {
            statusBadge = '<span class="badge bg-success"><i class="fa-solid fa-check me-1"></i> Hoàn thành</span>';
        }

        const viewBtn = `<button class="btn btn-primary btn-sm px-3 shadow-sm" onclick="viewOrder('${order.id}')" title="Xem & Xử lý"><i class="fa-solid fa-eye"></i></button>`;

        const row = `
            <tr>
                <td class="fw-bold text-secondary">#${order.id}</td>
                <td>
                    <span class="fw-bold text-dark">${order.customerName || 'Khách vãng lai'}</span>
                </td>
                <td>${order.date}</td>
                <td class="text-danger fw-bold">${totalVND}</td>
                <td>${statusBadge}</td>
                <td class="text-center">
                    ${viewBtn}
                </td>
            </tr>`;
        tbody.innerHTML += row;
    });
}

function viewOrder(orderId) {
    let orders = JSON.parse(localStorage.getItem(ORDERS_KEY)) || [];
    const order = orders.find(o => o.id == orderId);

    if (!order) { alert("Lỗi: Không tìm thấy đơn hàng!"); return; }

    document.getElementById('detailOrderId').innerText = order.id;
    document.getElementById('detailCustomerName').innerText = order.customerName || "Khách vãng lai";

    document.getElementById('detailDate').innerText = order.date;

    let contactInfo = order.phone || "Không có";

    let iconClass = contactInfo.includes('@') ? 'fa-envelope' : 'fa-phone';

    if (!contactInfo || contactInfo === 'Không có' || contactInfo === '') {
         const users = JSON.parse(localStorage.getItem(USERS_KEY)) || [];
         const user = users.find(u => u.name === order.customerName);
         if (user) {
             contactInfo = user.email;
             iconClass = 'fa-envelope';
         }
    }
    document.getElementById('detailCustomerPhone').innerHTML = `<i class="fa-solid ${iconClass} me-2"></i>${contactInfo}`;

    const statusEl = document.getElementById('detailStatusBadge');
    const processBtn = document.getElementById('btnProcessOrder');

    if (order.status === 'pending') {
        statusEl.className = 'badge rounded-pill bg-warning text-dark';
        statusEl.innerHTML = '<i class="fa-solid fa-spinner fa-spin me-1"></i> Chờ xử lý';

        processBtn.innerHTML = '<i class="fa-solid fa-check-circle me-2"></i> XÁC NHẬN & GIAO HÀNG';
        processBtn.className = 'btn btn-success w-100 py-2 fw-bold shadow-sm rounded-pill';
        processBtn.onclick = function () { processOrder(order.id); };
    } else {
        statusEl.className = 'badge rounded-pill bg-success';
        statusEl.innerHTML = '<i class="fa-solid fa-check me-1"></i> Đã hoàn thành';

        processBtn.innerHTML = '<i class="fa-solid fa-print me-2"></i> IN HÓA ĐƠN';
        processBtn.className = 'btn btn-dark w-100 py-2 fw-bold shadow-sm rounded-pill';
        processBtn.onclick = function () { printOrder(order.id); };
    }

    const itemsBody = document.getElementById('detailItemsBody');
    itemsBody.innerHTML = '';

    if (order.items && order.items.length > 0) {
        order.items.forEach(item => {
            const itemTotal = item.price * item.quantity;
            const itemHtml = `
                <div class="d-flex align-items-center p-3 border-bottom">
                    <div class="flex-shrink-0">
                        <img src="${item.img}" style="width: 60px; height: 60px; object-fit: cover; border-radius: 8px; border: 1px solid #eee;" onerror="this.src='assets/logo – Đã sửa.png'">
                    </div>
                    <div class="flex-grow-1 ms-3">
                        <h6 class="mb-1 text-dark fw-bold" style="font-size: 0.95rem;">${item.name}</h6>
                        <div class="d-flex justify-content-between align-items-center">
                            <small class="text-muted">SL: <b class="text-dark">x${item.quantity}</b></small>
                            <span class="text-primary fw-bold">${new Intl.NumberFormat('vi-VN').format(itemTotal)}đ</span>
                        </div>
                    </div>
                </div>
            `;
            itemsBody.insertAdjacentHTML('beforeend', itemHtml);
        });
    } else {
        itemsBody.innerHTML = '<div class="p-3 text-center text-muted">Không có thông tin sản phẩm.</div>';
    }

    document.getElementById('detailTotalMoney').innerText = new Intl.NumberFormat('vi-VN').format(order.total) + 'đ';

    const modal = new bootstrap.Modal(document.getElementById('orderDetailModal'));
    modal.show();
}

function processOrder(orderId) {
    if (confirm('Xác nhận: Đơn hàng đã được xử lý và giao đi?')) {
        let orders = JSON.parse(localStorage.getItem(ORDERS_KEY)) || [];
        const index = orders.findIndex(o => o.id == orderId);

        if (index > -1) {
            orders[index].status = 'processed';
            localStorage.setItem(ORDERS_KEY, JSON.stringify(orders));

            const modalEl = document.getElementById('orderDetailModal');
            const modal = bootstrap.Modal.getInstance(modalEl);
            modal.hide();

            loadOrders();
            loadDashboardStats();

            setTimeout(() => { viewOrder(orderId); }, 500);
        }
    }
}

function printOrder(orderId) {
    let orders = JSON.parse(localStorage.getItem(ORDERS_KEY)) || [];
    const order = orders.find(o => o.id == orderId);
    if (!order) return;

    const totalVND = new Intl.NumberFormat('vi-VN').format(order.total) + 'đ';
    const dateStr = order.date; 
    
    let contactInfo = order.phone || "---";
   

    let itemsHtml = '';
    order.items.forEach(item => {
        itemsHtml += `
            <tr>
                <td style="padding: 5px 0; border-bottom: 1px dashed #ccc; text-align: left;">${item.name}</td>
                <td style="padding: 5px 0; text-align: center; border-bottom: 1px dashed #ccc;">${item.quantity}</td>
                <td style="padding: 5px 0; text-align: right; border-bottom: 1px dashed #ccc;">${new Intl.NumberFormat('vi-VN').format(item.price * item.quantity)}</td>
            </tr>
        `;
    });

    const printContent = `
        <div class="bill-container">
            <div class="header">
                <h2>NK-BEAUTY COSMETICS</h2>
                <p>📍 1/181 Hàn Mặc Tử, Vĩ Dạ, Tp.Huế</p>
                <p>📞 Hotline: 0393.119.117</p>
            </div>
            
            <div class="info">
                <p><strong>Số HĐ:</strong> ${order.id}</p>
                <p><strong>Thời gian:</strong> ${dateStr}</p>
                <p><strong>Khách hàng:</strong> ${order.customerName}</p>
                <p><strong>Liên hệ:</strong> ${contactInfo}</p>
            </div>

            <table>
                <thead>
                    <tr>
                        <th style="text-align: left; border-bottom: 1px solid #000; padding-bottom: 5px;">Sản phẩm</th>
                        <th style="text-align: center; width: 30px; border-bottom: 1px solid #000; padding-bottom: 5px;">SL</th>
                        <th style="text-align: right; width: 70px; border-bottom: 1px solid #000; padding-bottom: 5px;">Thành tiền</th>
                    </tr>
                </thead>
                <tbody>
                    ${itemsHtml}
                </tbody>
            </table>

            <div class="total">
                <p>TỔNG CỘNG: <span>${totalVND}</span></p>
            </div>

            <div class="footer">
                <p>Cảm ơn quý khách đã mua hàng!</p>
                <p>Hẹn gặp lại!</p>
            </div>

            <div class="no-print action-buttons">
                <button onclick="window.print()" class="btn-print">🖨️ In Hóa Đơn</button>
                <button onclick="window.close()" class="btn-close">❌ Đóng</button>
            </div>
        </div>
    `;

    const printWindow = window.open('', '_blank', 'height=700,width=450');
    printWindow.document.write('<html><head><title>Hóa Đơn ' + order.id + '</title>');
    printWindow.document.write(`
        <style>
            body { font-family: 'Courier New', Courier, monospace; padding: 20px; background: #f9f9f9; }
            .bill-container { 
                max-width: 350px; margin: 0 auto; background: #fff; padding: 20px; 
                box-shadow: 0 0 10px rgba(0,0,0,0.1); 
            }
            .header { text-align: center; margin-bottom: 20px; }
            .header h2 { margin: 0 0 5px 0; font-size: 18px; text-transform: uppercase; }
            .header p { margin: 2px 0; font-size: 12px; color: #555; }
            
            .info { border-top: 1px dashed #000; border-bottom: 1px dashed #000; padding: 10px 0; margin-bottom: 10px; }
            .info p { margin: 3px 0; font-size: 12px; }
            
            table { width: 100%; font-size: 12px; border-collapse: collapse; }
            th { font-weight: bold; }
            td { padding: 5px 0; }
            
            .total { margin-top: 15px; border-top: 2px solid #000; padding-top: 10px; text-align: right; }
            .total p { margin: 0; font-size: 16px; font-weight: bold; }
            
            .footer { text-align: center; margin-top: 20px; font-style: italic; font-size: 11px; color: #666; }

            .action-buttons { margin-top: 30px; display: flex; gap: 10px; justify-content: center; }
            .btn-print { background: #1a2a3a; color: #fff; border: none; padding: 10px 20px; cursor: pointer; border-radius: 5px; font-weight: bold; }
            .btn-close { background: #dc3545; color: #fff; border: none; padding: 10px 20px; cursor: pointer; border-radius: 5px; font-weight: bold; }
            .btn-print:hover { background: #2c3e50; }
            .btn-close:hover { background: #c82333; }

            @media print {
                .no-print { display: none !important; }
                .bill-container { box-shadow: none; padding: 0; margin: 0; width: 100%; }
                body { background: #fff; padding: 0; margin: 0; }
            }
        </style>
    `);
    printWindow.document.write('</head><body>');
    printWindow.document.write(printContent);
    printWindow.document.write('</body></html>');
    printWindow.document.close();

    setTimeout(() => { printWindow.focus(); }, 500);
}

function loadDashboardStats() {
    let orders = JSON.parse(localStorage.getItem(ORDERS_KEY)) || [];
    let revenue = orders.reduce((sum, order) => order.status === 'processed' ? sum + Number(order.total) : sum, 0);

    const revenueEl = document.getElementById('total-revenue');
    if (revenueEl) revenueEl.innerText = new Intl.NumberFormat('vi-VN').format(revenue) + 'đ';

    let products = JSON.parse(localStorage.getItem(PRODUCTS_KEY)) || [];
    let users = JSON.parse(localStorage.getItem(USERS_KEY)) || [];

    const prodEl = document.getElementById('total-products');
    const userEl = document.getElementById('total-users');
    if (prodEl) prodEl.innerText = products.length;
    if (userEl) userEl.innerText = users.length;
}

function loadUsers() {
    let users = JSON.parse(localStorage.getItem(USERS_KEY)) || [];
    const tbody = document.getElementById('userTableBody');
    if (!tbody) return;
    tbody.innerHTML = '';

    if (users.length === 0) {
        tbody.innerHTML = '<tr><td colspan="5" class="text-center py-4 text-muted">Chưa có khách hàng đăng ký.</td></tr>';
        return;
    }

    users.forEach((u, index) => {
        const roleBadge = u.role === 'admin' ? '<span class="badge bg-danger">Admin</span>' : '<span class="badge bg-success">Khách hàng</span>';
        const row = `
            <tr>
                <td>${index + 1}</td>
                <td><span class="fw-bold">${u.name}</span></td>
                <td>${u.email}</td>
                <td>${roleBadge}</td>
                <td class="text-center"><span class="badge bg-info">Đã đăng ký</span></td>
            </tr>`;
        tbody.innerHTML += row;
    });
}



function initFullProductData() {
    let currentProducts = JSON.parse(localStorage.getItem(PRODUCTS_KEY)) || [];
    if (currentProducts.length < 10) {
        const fullProducts = [
            { id: 1, name: 'Bơ rửa mặt & tẩy trang WAUNT', price: 450000, category: 'Skincare', img: 'assets/Dưỡng da/Bơ rửa mặt & tẩy trang WAUNT Level Up Butter Cleanser.png' },
            { id: 2, name: 'Gel dưỡng ẩm North For Men', price: 380000, category: 'Skincare', img: 'assets/Dưỡng da/Gel dưỡng ẩm North For Men Subzero 2-in-1 Moisturising Gel.png' },
            { id: 3, name: 'Gel rửa mặt & cạo râu North For Men', price: 210000, category: 'Skincare', img: 'assets/Dưỡng da/Gel rửa mặt & cạo râu North For Men Sensitive Protect Shaving & Cleansing Gel.png' },
            { id: 4, name: 'Kem chống nắng NOVAGE+', price: 90000, category: 'Skincare', img: 'assets/Dưỡng da/Kem chống nắng dưỡng da NOVAGE+ ProCeuticals Ultra Light UV-Age Day Shield + SPF 50.png' },
            { id: 5, name: 'Bút kẻ mắt nước The One', price: 220000, category: 'Makeup', img: 'assets/Bút kẻ mắt nước The One Eyeliner Stylo Waterproof.png' },
            { id: 6, name: 'Kem nền Giordani Gold', price: 720000, category: 'Makeup', img: 'assets/Kem nền dưỡng da Giordani Gold Age Defying Serum Boost Foundation SPF 12 + UVA Protection.png' },
            { id: 7, name: 'Son lì The One Matte', price: 420000, category: 'Makeup', img: 'assets/Son lì The One Colour Unlimited Matte Lipstick.png' },
            { id: 8, name: 'Phấn phủ Giordani Gold', price: 680000, category: 'Makeup', img: 'assets/Phấn phủ Giordani Gold Serum Infused Pressed Powder.png' },
            { id: 9, name: 'Cọ trang điểm The One', price: 380000, category: 'Makeup', img: 'assets/Cọ trang điểm chân mày 2 đầu The One Dual Eyebrow Brush.png' },
            { id: 10, name: 'Kem che khuyết điểm The One', price: 560000, category: 'Makeup', img: 'assets/Kem che khuyết điểm cân bằng độ ẩm The One Everlasting Sync.png' },
            { id: 11, name: 'Dầu gội giữ màu tóc DUOLOGI', price: 210000, category: 'Haircare', img: 'assets/Dầu gội giữ màu tóc nhuộm DUOLOGI Colour Protect Shampoo.png' },
            { id: 12, name: 'Nước hoa nam Eclat Homme', price: 600000, category: 'Perfume', img: 'assets/Nước hoa nam Eclat Homme Eau de Toilette.png' },
            { id: 13, name: 'Bọt rửa mặt North For Men', price: 600000, category: 'Men', img: 'assets/Nam/Bọt rửa mặt & cạo râu North For Men Subzero 2-in-1 Shaving & Cleansing Foam.png' },
            { id: 14, name: 'Dầu gội trị gàu DUOLOGI', price: 600000, category: 'Men', img: 'assets/Nam/Dầu gội ngăn ngừa vảy gàu DUOLOGI Anti-Flake Purifying Shampoo.png' },
            { id: 15, name: 'Dầu gội chống gãy rụng DUOLOGI', price: 250000, category: 'Haircare', img: 'assets/Duologi/Dầu gội ngăn ngừa gãy rụng DUOLOGI Fall Resist Shampoo.png' }
        ];
        localStorage.setItem(PRODUCTS_KEY, JSON.stringify(fullProducts));
    }
}