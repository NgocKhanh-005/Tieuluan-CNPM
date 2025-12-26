// js/cart.js

document.addEventListener('DOMContentLoaded', function() {
    checkLoginForCart();
    loadCart();
});

// ============================================================
// 1. HÀM KIỂM TRA ĐĂNG NHẬP
// ============================================================
function checkLoginForCart() {
    const currentUser = JSON.parse(localStorage.getItem('nk_currentUser'));
    const loginBtn = document.getElementById('login-btn');
    const userNameSpan = document.getElementById('user-name');
    const logoutBtn = document.getElementById('logout-btn');

    if (currentUser && loginBtn) {
        loginBtn.style.display = 'none';
        userNameSpan.style.display = 'inline-block';
        userNameSpan.innerHTML = `Hi, ${currentUser.name}`;
        logoutBtn.style.display = 'inline-block';
        
        logoutBtn.addEventListener('click', (e) => {
             e.preventDefault();
             if(confirm('Bạn có chắc muốn đăng xuất?')) {
                 localStorage.removeItem('nk_currentUser');
                 window.location.reload();
             }
        });
    }
}

// ============================================================
// 2. LOGIC HIỂN THỊ GIỎ HÀNG
// ============================================================
function loadCart() {
    const cartItems = JSON.parse(localStorage.getItem('nk_cart_items')) || [];
    const cartBody = document.getElementById('cart-items-body');
    const cartEmpty = document.getElementById('cart-empty');
    const cartContent = document.getElementById('cart-content');

    if (typeof updateCartBadge === 'function') updateCartBadge();

    if (cartItems.length === 0) {
        if(cartEmpty) cartEmpty.classList.remove('d-none');
        if(cartContent) cartContent.classList.add('d-none');
        return; 
    } else {
        if(cartEmpty) cartEmpty.classList.add('d-none');
        if(cartContent) cartContent.classList.remove('d-none');
    }

    let html = '';
    
    cartItems.forEach((item, index) => {
        const subtotal = item.price * item.quantity;
        html += `
            <tr>
                <td data-label="Chọn">
                    <input type="checkbox" class="cart-checkbox" data-index="${index}" onchange="calculateTotal()">
                </td>
                <td data-label="Sản phẩm">
                    <div class="cart-product-info">
                        <img src="${item.img}" alt="${item.name}" onerror="this.src='assets/logo – Đã sửa.png'">
                        <h6><a href="#" class="text-decoration-none text-dark">${item.name}</a></h6>
                    </div>
                </td>
                <td data-label="Giá">${formatCurrency(item.price)}</td>
                <td data-label="Số lượng">
                    <input type="number" class="quantity-input" value="${item.quantity}" min="1" onchange="updateQuantity(${index}, this.value)">
                </td>
                <td data-label="Tạm tính" class="fw-bold text-primary">${formatCurrency(subtotal)}</td>
                <td data-label="Xóa">
                    <button class="btn-remove" onclick="removeItem(${index})"><i class="fa-solid fa-trash"></i></button>
                </td>
            </tr>
        `;
    });

    if(cartBody) cartBody.innerHTML = html;
    calculateTotal();
}

// ============================================================
// 3. CÁC HÀM TÍNH TOÁN
// ============================================================

function calculateTotal() {
    const cartItems = JSON.parse(localStorage.getItem('nk_cart_items')) || [];
    const checkboxes = document.querySelectorAll('.cart-checkbox');
    let total = 0;
    
    checkboxes.forEach(box => {
        if (box.checked) {
            const index = box.getAttribute('data-index');
            if(cartItems[index]) {
                total += cartItems[index].price * cartItems[index].quantity;
            }
        }
    });

    document.getElementById('subtotal-price').innerText = formatCurrency(total);
    document.getElementById('total-price').innerText = formatCurrency(total);
    
    const checkAllBox = document.getElementById('check-all');
    if(checkAllBox) {
        const checkedCount = document.querySelectorAll('.cart-checkbox:checked').length;
        checkAllBox.checked = (checkboxes.length > 0 && checkboxes.length === checkedCount);
    }
}

function toggleAll(source) {
    const checkboxes = document.querySelectorAll('.cart-checkbox');
    checkboxes.forEach(box => {
        box.checked = source.checked;
    });
    calculateTotal();
}

function updateQuantity(index, newQty) {
    let cartItems = JSON.parse(localStorage.getItem('nk_cart_items'));
    newQty = parseInt(newQty);
    if (newQty < 1) {
        alert("Số lượng phải ít nhất là 1");
        loadCart(); 
        return;
    }
    cartItems[index].quantity = newQty;
    localStorage.setItem('nk_cart_items', JSON.stringify(cartItems));
    loadCart(); 
}

function removeItem(index) {
    if (confirm("Bạn có chắc muốn xóa sản phẩm này?")) {
        let cartItems = JSON.parse(localStorage.getItem('nk_cart_items'));
        cartItems.splice(index, 1); 
        localStorage.setItem('nk_cart_items', JSON.stringify(cartItems));
        loadCart();
    }
}

function clearCart() {
    if (confirm("Xóa toàn bộ giỏ hàng?")) {
        localStorage.removeItem('nk_cart_items');
        loadCart();
    }
}

// ============================================================
// 4. LOGIC THANH TOÁN & HÓA ĐƠN
// ============================================================

function checkout() {
    const selectedCheckboxes = document.querySelectorAll('.cart-checkbox:checked');
    if (selectedCheckboxes.length === 0) {
        alert("Vui lòng chọn ít nhất một sản phẩm để thanh toán!");
        return;
    }
    showBillModal(selectedCheckboxes);
}

function showBillModal(selectedCheckboxes) {
    let cartItems = JSON.parse(localStorage.getItem('nk_cart_items')) || [];
    let billHtml = '';
    let totalBill = 0;
    let totalQty = 0;
    
    const now = new Date();
    const timeStr = now.toLocaleTimeString('vi-VN', {hour: '2-digit', minute:'2-digit'});
    const dateStr = now.toLocaleDateString('vi-VN');
    const invoiceId = 'HD' + now.getTime().toString().slice(-6);

    // Header Bill (Hiển thị trên Modal)
    billHtml += `
        <div class="bill-header">
            <img src="assets/logo – Đã sửa.png" alt="Logo" style="width: 80px !important; height: auto; display: block; margin: 0 auto 5px auto;">
            <h5>NK-BEAUTY COSMETICS</h5>
            <div class="bill-info">
                <p>📍 1/181 Hàn Mặc Tử, Vĩ Dạ, Tp.Huế</p>
                <p>📞 Hotline: 0393.119.117</p>
                <p>--------------------------------</p>
                <p>Số HĐ: <strong>${invoiceId}</strong></p>
                <p>Ngày: ${dateStr} - Giờ: ${timeStr}</p>
                <p>Thu ngân: Admin</p>
            </div>
        </div>
        
        <table class="bill-table">
            <thead>
                <tr>
                    <th class="col-name">Tên SP</th>
                    <th class="col-qty">SL</th>
                    <th class="col-price">T.Tiền</th>
                </tr>
            </thead>
            <tbody>
    `;

    selectedCheckboxes.forEach(box => {
        const index = parseInt(box.getAttribute('data-index'));
        const item = cartItems[index];
        const itemTotal = item.price * item.quantity;
        totalBill += itemTotal;
        totalQty += item.quantity;

        billHtml += `
            <tr>
                <td class="col-name">${item.name}</td>
                <td class="col-qty">${item.quantity}</td>
                <td class="col-price">${formatCurrency(itemTotal)}</td>
            </tr>
        `;
    });

    billHtml += `
            </tbody>
        </table>
        
        <div class="bill-total-section">
            <div class="bill-row">
                <span>Tổng số lượng:</span>
                <span>${totalQty}</span>
            </div>
            <div class="bill-row">
                <span>Giảm giá:</span>
                <span>0 ₫</span>
            </div>
            <div class="bill-row final">
                <span>THÀNH TIỀN:</span>
                <span>${formatCurrency(totalBill)}</span>
            </div>
        </div>
        
        <div class="bill-footer">
            <p>Cảm ơn quý khách đã mua hàng!</p>
            <p>Hẹn gặp lại quý khách lần sau ❤️</p>
            <div class="wifi-box">
                WIFI: nkbeauty123
            </div>
        </div>
    `;

    document.getElementById('bill-content').innerHTML = billHtml;
    const billModal = new bootstrap.Modal(document.getElementById('billModal'));
    billModal.show();
}

// --- HÀM IN HÓA ĐƠN (ĐÃ SỬA ĐỂ PHÓNG TO TRÊN GIẤY A4) ---
function printBill() {
    const printContent = document.getElementById('bill-content').innerHTML;
    
    // Mở cửa sổ in full màn hình
    const printWindow = window.open('', '', 'height=800,width=1000');
    
    printWindow.document.write('<html><head><title>Hóa đơn - NK Beauty</title>');
    
    printWindow.document.write(`
        <style>
            @import url('https://fonts.googleapis.com/css2?family=Roboto+Mono:wght@400;700&display=swap');
            
            body { 
                font-family: 'Roboto Mono', monospace; 
                margin: 0; 
                padding: 20px;
                color: #000;
                display: flex;
                flex-direction: column;
                align-items: center; /* Căn giữa nội dung khi in */
            }

            /* Khung hóa đơn khi in - Để width 100% để nó tự to theo khổ giấy */
            .bill-wrapper {
                width: 100%; 
                max-width: 800px; /* Giới hạn tối đa để không bị vỡ trên màn hình to quá */
                padding: 10px;
            }

            /* Header */
            .bill-header { text-align: center; border-bottom: 2px dashed #000; padding-bottom: 15px; margin-bottom: 20px; }
            
            /* Logo to hơn khi in A4 */
            .bill-header img { width: 120px !important; height: auto; display: block; margin: 0 auto 10px; filter: grayscale(100%); }
            
            .bill-header h5 { font-size: 20px; font-weight: bold; margin: 10px 0; text-transform: uppercase; }
            .bill-info p { margin: 4px 0; font-size: 14px; }
            
            /* Bảng */
            .bill-table { width: 100%; border-collapse: collapse; margin-bottom: 20px; table-layout: fixed; }
            .bill-table th { border-top: 2px solid #000; border-bottom: 2px solid #000; padding: 10px 5px; text-align: left; font-size: 14px; font-weight: bold; }
            .bill-table td { padding: 10px 5px; border-bottom: 1px dotted #ccc; vertical-align: top; font-size: 14px; word-wrap: break-word; }
            
            /* Căn cột */
            .col-name { width: 50%; text-align: left; }
            .col-qty { width: 10%; text-align: center; }
            .col-price { width: 40%; text-align: right; }
            
            /* Tổng tiền */
            .bill-total-section { border-top: 2px solid #000; padding-top: 15px; margin-top: 10px; }
            .bill-row { display: flex; justify-content: space-between; margin-bottom: 5px; font-size: 14px; }
            .bill-row.final { font-size: 18px; font-weight: bold; margin-top: 15px; border-top: 1px dashed #000; padding-top: 10px; }
            
            /* Footer */
            .bill-footer { text-align: center; margin-top: 30px; font-style: italic; font-size: 13px; }
            .wifi-box { border: 2px solid #000; display: inline-block; padding: 8px 20px; margin-top: 15px; font-weight: bold; font-size: 14px; }
            
            @media print {
                @page { margin: 1cm; size: auto; } /* Căn lề giấy in */
                body { margin: 0; }
                .bill-wrapper { width: 100%; max-width: none; } /* Bắt buộc full giấy khi in */
            }
        </style>
    `);
    
    printWindow.document.write('</head><body>');
    
    // Bọc nội dung vào div wrapper
    printWindow.document.write('<div class="bill-wrapper">');
    printWindow.document.write(printContent);
    printWindow.document.write('</div>');
    
    printWindow.document.write('</body></html>');
    
    printWindow.document.close();
    printWindow.focus();
    
    setTimeout(() => {
        printWindow.print();
        printWindow.close();
    }, 500);
}

function confirmPayment() {
    const selectedCheckboxes = document.querySelectorAll('.cart-checkbox:checked');
    let cartItems = JSON.parse(localStorage.getItem('nk_cart_items')) || [];
    let selectedIndices = [];

    selectedCheckboxes.forEach(box => {
        selectedIndices.push(parseInt(box.getAttribute('data-index')));
    });

    const remainingItems = cartItems.filter((item, index) => !selectedIndices.includes(index));

    if (remainingItems.length === 0) {
        localStorage.removeItem('nk_cart_items');
    } else {
        localStorage.setItem('nk_cart_items', JSON.stringify(remainingItems));
    }

    const modalEl = document.getElementById('billModal');
    const modal = bootstrap.Modal.getInstance(modalEl);
    modal.hide();

    alert("Thanh toán thành công! Cảm ơn bạn.");
    loadCart();
}

function formatCurrency(amount) {
    return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(amount);
}