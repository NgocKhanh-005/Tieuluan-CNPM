
let isBuyNowMode = false;
let currentStorageKey = 'nk_cart_items'; 

document.addEventListener('DOMContentLoaded', function() {
    checkLoginForCart();
    
    const urlParams = new URLSearchParams(window.location.search);
    isBuyNowMode = urlParams.get('payment') === 'now';

    if (isBuyNowMode) {
        currentStorageKey = 'nk_buynow_temp'; 
    }

    if(document.getElementById('cart-items-body')) {
        loadCart();
    }
    
    if (typeof window.updateCartCountUI === 'function') {
        window.updateCartCountUI();
    }
});

window.addToCartGlobal = function(name, price, img, showToast = true) {
    let cartItems = JSON.parse(localStorage.getItem('nk_cart_items')) || [];
    const existingItem = cartItems.find(item => item.name === name);
    
    if (existingItem) {
        existingItem.quantity += 1;
    } else {
        cartItems.push({ id: Date.now(), name: name, price: price, img: img, quantity: 1 });
    }
    
    localStorage.setItem('nk_cart_items', JSON.stringify(cartItems));
    window.updateCartCountUI();
    
    if (showToast) {
        const toastEl = document.getElementById('cartToast');
        if(toastEl) {
            const toast = new bootstrap.Toast(toastEl);
            toast.show();
        }
    }
}

window.buyNowDirectly = function(name, price, img) {
    const newItem = { id: Date.now(), name: name, price: price, img: img, quantity: 1 };
    localStorage.setItem('nk_buynow_temp', JSON.stringify([newItem]));
    window.location.href = 'cart.html?payment=now';
}

window.updateCartCountUI = function() {
    const badges = document.querySelectorAll('#cart-count, #cart-count-badge');
    const cartItems = JSON.parse(localStorage.getItem('nk_cart_items')) || [];
    const totalQty = cartItems.reduce((sum, item) => sum + item.quantity, 0);

    badges.forEach(el => {
        el.innerText = totalQty;
        el.style.display = totalQty > 0 ? 'inline-block' : 'none';
        if (totalQty > 0) {
            el.classList.remove('animate__bounceIn');
            void el.offsetWidth; 
            el.classList.add('animate__animated', 'animate__bounceIn');
        }
    });
}

function checkLoginForCart() {
    const currentUser = JSON.parse(localStorage.getItem('nk_currentUser'));
    const loginBtn = document.getElementById('login-btn');
    const userNameSpan = document.getElementById('user-name');
    const logoutBtn = document.getElementById('logout-btn');

    if (currentUser && loginBtn) {
        loginBtn.style.display = 'none';
        userNameSpan.style.display = 'inline-block';
        userNameSpan.innerHTML = `Hi, ${currentUser.name}`;
        
        if(logoutBtn) {
            logoutBtn.style.display = 'inline-block';
            const newLogout = logoutBtn.cloneNode(true);
            logoutBtn.parentNode.replaceChild(newLogout, logoutBtn);
            newLogout.addEventListener('click', (e) => {
                 e.preventDefault();
                 if(confirm('Bạn có chắc muốn đăng xuất?')) {
                    localStorage.removeItem('nk_currentUser');
                    window.location.href = 'index.html';
                 }
            });
        }
    }
}

function loadCart(selectedIndices = []) {
    const cartItems = JSON.parse(localStorage.getItem(currentStorageKey)) || [];
    const cartBody = document.getElementById('cart-items-body');
    const cartEmpty = document.getElementById('cart-empty');
    const cartContent = document.getElementById('cart-content');

    window.updateCartCountUI(); 

    if (!cartBody) return; 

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
        const isChecked = 'checked'; 

        html += `
            <tr>
                <td data-label="Chọn">
                    <input type="checkbox" class="cart-checkbox" data-index="${index}" onchange="window.calculateTotal()" ${isChecked}>
                </td>
                <td data-label="Sản phẩm">
                    <div class="cart-product-info">
                        <img src="${item.img}" alt="${item.name}" onerror="this.src='assets/logo – Đã sửa.png'">
                        <h6><a href="#" class="text-decoration-none text-dark">${item.name}</a></h6>
                    </div>
                </td>
                <td data-label="Giá">${formatCurrency(item.price)}</td>
                <td data-label="Số lượng">
                    <input type="number" class="quantity-input" value="${item.quantity}" min="1" onchange="window.updateQuantity(${index}, this.value)">
                </td>
                <td data-label="Tạm tính" class="fw-bold text-primary">${formatCurrency(subtotal)}</td>
                <td data-label="Xóa">
                    <button class="btn-remove" onclick="window.removeItem(${index})"><i class="fa-solid fa-trash"></i></button>
                </td>
            </tr>
        `;
    });
    cartBody.innerHTML = html;
    window.calculateTotal();
}

window.calculateTotal = function() {
    const cartItems = JSON.parse(localStorage.getItem(currentStorageKey)) || [];
    let total = 0;
    
    document.querySelectorAll('.cart-checkbox:checked').forEach(box => {
        const index = box.getAttribute('data-index');
        if(cartItems[index]) total += cartItems[index].price * cartItems[index].quantity;
    });

    const subTotalEl = document.getElementById('subtotal-price');
    const totalEl = document.getElementById('total-price');
    if(subTotalEl) subTotalEl.innerText = formatCurrency(total);
    if(totalEl) totalEl.innerText = formatCurrency(total);
    
    const checkAllBox = document.getElementById('check-all');
    if(checkAllBox) {
        const checkboxes = document.querySelectorAll('.cart-checkbox');
        const checkedCount = document.querySelectorAll('.cart-checkbox:checked').length;
        checkAllBox.checked = (checkboxes.length > 0 && checkboxes.length === checkedCount);
    }
}

window.toggleAll = function(source) {
    const checkboxes = document.querySelectorAll('.cart-checkbox');
    checkboxes.forEach(box => {
        box.checked = source.checked;
    });
    window.calculateTotal();
}

window.updateQuantity = function(index, newQty) {
    let cartItems = JSON.parse(localStorage.getItem(currentStorageKey));
    newQty = parseInt(newQty);
    if (newQty < 1) {
        alert("Số lượng phải ít nhất là 1");
        loadCart();
        return;
    }
    cartItems[index].quantity = newQty;
    localStorage.setItem(currentStorageKey, JSON.stringify(cartItems));
    loadCart(); 
}

window.removeItem = function(index) {
    if (confirm("Xóa sản phẩm này?")) {
        let cartItems = JSON.parse(localStorage.getItem(currentStorageKey));
        cartItems.splice(index, 1); 
        localStorage.setItem(currentStorageKey, JSON.stringify(cartItems));
        loadCart(); 
        if (!isBuyNowMode) window.updateCartCountUI();
    }
}

window.clearCart = function() {
    if (confirm("Xóa toàn bộ giỏ hàng?")) {
        localStorage.removeItem(currentStorageKey);
        loadCart();
        if (!isBuyNowMode) window.updateCartCountUI();
    }
}

window.checkout = function() {
    const selectedCheckboxes = document.querySelectorAll('.cart-checkbox:checked');
    if (selectedCheckboxes.length === 0) {
        alert("Vui lòng chọn ít nhất một sản phẩm để thanh toán!");
        return;
    }
    let cartItems = JSON.parse(localStorage.getItem(currentStorageKey)) || [];
    let itemsToPay = [];
    selectedCheckboxes.forEach(box => {
        const index = parseInt(box.getAttribute('data-index'));
        itemsToPay.push(cartItems[index]);
    });
    
    const currentUser = JSON.parse(localStorage.getItem('nk_currentUser'));
    let customerName = currentUser ? currentUser.name : prompt("Nhập họ tên người nhận:");
    if(!customerName) return; 
    
    let customerPhone = "";
    if (currentUser && currentUser.phone && !currentUser.phone.includes('@') && currentUser.phone.length > 8) {
        customerPhone = currentUser.phone;
    } else {
        customerPhone = prompt("Nhập số điện thoại nhận hàng (Bắt buộc):");
    }
    
    if(!customerPhone || customerPhone.trim() === "") {
        alert("Bạn cần cung cấp số điện thoại để chúng tôi liên hệ giao hàng!");
        return;
    }

    const now = new Date();
    const fullTimeStr = now.toLocaleTimeString('vi-VN') + " " + now.toLocaleDateString('vi-VN');
    const invoiceId = 'HD' + now.getTime().toString().slice(-6);

    showBillModal(itemsToPay, invoiceId, fullTimeStr, customerName, customerPhone);
}

function showBillModal(itemsArray, invoiceId, timeStr, name, phone) {
    let billHtml = '';
    let totalBill = 0;

    billHtml += `
        <div class="bill-header">
            <img src="assets/logo – Đã sửa.png" alt="Logo" style="width: 80px; display: block; margin: 0 auto 5px;">
            <h5>NK-BEAUTY COSMETICS</h5>
            <div class="bill-info">
                <p>Mã đơn: <strong>${invoiceId}</strong></p>
                <p>Thời gian: <strong>${timeStr}</strong></p>
                <p>Khách hàng: <strong>${name}</strong></p>
                <p>SĐT: <strong>${phone}</strong></p>
            </div>
        </div>
        <table class="bill-table table table-bordered">
            <thead><tr><th>Tên SP</th><th>SL</th><th>Thành tiền</th></tr></thead>
            <tbody>
    `;

    itemsArray.forEach(item => {
        const itemTotal = item.price * item.quantity;
        totalBill += itemTotal;
        billHtml += `<tr><td>${item.name}</td><td>${item.quantity}</td><td>${formatCurrency(itemTotal)}</td></tr>`;
    });

    billHtml += `
            </tbody>
        </table>
        <div class="d-flex justify-content-between fw-bold mt-3">
            <span>TỔNG TIỀN:</span>
            <span class="text-danger">${formatCurrency(totalBill)}</span>
        </div>
    `;

    const contentEl = document.getElementById('bill-content');
    if(contentEl) {
        contentEl.innerHTML = billHtml;
        const billModal = new bootstrap.Modal(document.getElementById('billModal'));
        billModal.show();
        
        window.currentOrderData = {
            id: invoiceId,
            date: timeStr, 
            customerName: name,
            phone: phone, 
            total: totalBill,
            items: itemsArray
        };
    }
}

window.confirmPayment = function() {
    const orderData = window.currentOrderData;
    if (!orderData) return;

    const newOrder = {
        id: orderData.id,
        customerName: orderData.customerName,
        phone: orderData.phone, 
        date: orderData.date,   
        total: orderData.total,
        status: 'pending', 
        items: orderData.items
    };

    let orders = JSON.parse(localStorage.getItem('nk_orders')) || [];
    orders.push(newOrder);
    localStorage.setItem('nk_orders', JSON.stringify(orders));

    if (isBuyNowMode) {
        localStorage.removeItem('nk_buynow_temp');
        window.location.href = 'index.html'; 
    } else {
        const selectedCheckboxes = document.querySelectorAll('.cart-checkbox:checked');
        if (selectedCheckboxes.length > 0) {
            let cartItems = JSON.parse(localStorage.getItem('nk_cart_items')) || [];
            let selectedIndices = [];
            selectedCheckboxes.forEach(box => selectedIndices.push(parseInt(box.getAttribute('data-index'))));
            
            const remainingItems = cartItems.filter((item, index) => !selectedIndices.includes(index));
            
            if (remainingItems.length === 0) localStorage.removeItem('nk_cart_items');
            else localStorage.setItem('nk_cart_items', JSON.stringify(remainingItems));
            
            loadCart();
        }
    }

    bootstrap.Modal.getInstance(document.getElementById('billModal')).hide();
    alert("Thanh toán thành công! Chúng tôi sẽ liên hệ qua SĐT: " + orderData.phone);
    if (!isBuyNowMode) window.updateCartCountUI();
}

window.printBill = function() {
    const printContent = document.getElementById('bill-content').innerHTML;
    const printWindow = window.open('', '', 'height=800,width=1000');
    printWindow.document.write('<html><head><title>Hóa đơn</title>');
    printWindow.document.write(`
        <style>
            @import url('https://fonts.googleapis.com/css2?family=Roboto+Mono:wght@400;700&display=swap');
            body { font-family: 'Roboto Mono', monospace; padding: 20px; display: flex; flex-direction: column; align-items: center; }
            .bill-wrapper { width: 100%; max-width: 800px; }
            .bill-header { text-align: center; border-bottom: 2px dashed #000; padding-bottom: 15px; margin-bottom: 20px; }
            .bill-header img { width: 100px; display: block; margin: 0 auto; filter: grayscale(100%); }
            .bill-table { width: 100%; border-collapse: collapse; margin-bottom: 20px; }
            .bill-table th { border-top: 2px solid #000; border-bottom: 2px solid #000; padding: 10px 0; text-align: left; }
            .bill-table td { padding: 10px 0; border-bottom: 1px dotted #ccc; }
            .col-price { text-align: right; } .col-qty { text-align: center; }
            .bill-total-section { border-top: 2px solid #000; padding-top: 15px; width: 100%; }
            .bill-row { display: flex; justify-content: space-between; margin-bottom: 5px; }
            .bill-row.final { font-size: 18px; font-weight: bold; margin-top: 10px; border-top: 1px dashed #000; padding-top: 10px; }
            .bill-footer { text-align: center; margin-top: 30px; font-style: italic; }
        </style>
    `);
    printWindow.document.write('</head><body><div class="bill-wrapper">' + printContent + '</div></body></html>');
    printWindow.document.close();
    printWindow.focus();
    setTimeout(() => { printWindow.print(); printWindow.close(); }, 500);
}

function getCurrentUserName() {
    const u = JSON.parse(localStorage.getItem('nk_currentUser'));
    return u ? u.name : 'Khách vãng lai';
}

function formatCurrency(amount) {
    return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(amount);
}