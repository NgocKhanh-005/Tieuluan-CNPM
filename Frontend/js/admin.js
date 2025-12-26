// js/admin.js

const PRODUCTS_KEY = 'nk_products';

document.addEventListener('DOMContentLoaded', () => {
    checkAdminAccess(); // 1. Kiểm tra có phải admin không
    loadProducts();     // 2. Tải danh sách ra bảng
});

// --- PHẦN BẢO MẬT ---
function checkAdminAccess() {
    const user = JSON.parse(localStorage.getItem('nk_currentUser'));
    if (!user || user.role !== 'admin') {
        alert('Cảnh báo: Bạn không có quyền truy cập!');
        window.location.href = 'index.html';
    }
}

function logoutAdmin() {
    if(confirm('Bạn muốn đăng xuất?')) {
        localStorage.removeItem('nk_currentUser');
        window.location.href = 'login.html';
    }
}

// --- PHẦN QUẢN LÝ SẢN PHẨM ---

// 1. Tải danh sách (Đã sửa hiển thị .000đ)
function loadProducts() {
    let products = JSON.parse(localStorage.getItem(PRODUCTS_KEY)) || [];
    const tbody = document.getElementById('productTableBody');
    tbody.innerHTML = '';

    if(products.length === 0) {
        tbody.innerHTML = '<tr><td colspan="5" class="text-center py-4">Kho trống. Hãy thêm sản phẩm mới!</td></tr>';
        return;
    }

    products.forEach(p => {
        // --- FORMAT GIÁ TIỀN ---
        // 1. Format số có dấu chấm: 320.000
        // 2. Cộng thêm chữ 'đ' vào cuối -> 320.000đ
        const priceVND = new Intl.NumberFormat('vi-VN').format(p.price) + 'đ';
        // -----------------------
        
        const row = `
            <tr>
                <td><img src="${p.img}" class="img-preview" onerror="this.src='assets/logo – Đã sửa.png'"></td>
                <td><span class="fw-bold text-dark">${p.name}</span></td>
                <td><span class="text-danger fw-bold fs-6">${priceVND}</span></td>
                <td><span class="badge bg-info text-dark">${p.category}</span></td>
                
                <td class="text-center">
                    <div class="d-flex justify-content-center gap-2">
                        <button class="btn-action btn-edit" onclick="editProduct(${p.id})" title="Sửa">
                            <i class="fa-solid fa-pen"></i>
                        </button>
                        <button class="btn-action btn-del" onclick="deleteProduct(${p.id})" title="Xóa">
                            <i class="fa-solid fa-trash"></i>
                        </button>
                    </div>
                </td>
            </tr>`;
        tbody.innerHTML += row;
    });
}

// 2. Lưu sản phẩm (Có logic giá thông minh)
function saveProduct() {
    const id = document.getElementById('productId').value;
    const name = document.getElementById('productName').value;
    let priceInput = document.getElementById('productPrice').value;
    const category = document.getElementById('productCategory').value;
    const img = document.getElementById('productImg').value || 'assets/logo – Đã sửa.png';

    if(!name || !priceInput) {
        alert('Vui lòng nhập tên và giá!');
        return;
    }

    // --- LOGIC GIÁ THÔNG MINH ---
    let finalPrice = Number(priceInput);
    // Nếu nhập < 10.000 (ví dụ 320), tự nhân 1000 -> 320.000
    if (finalPrice < 10000) {
        finalPrice = finalPrice * 1000;
    }
    // ----------------------------

    let products = JSON.parse(localStorage.getItem(PRODUCTS_KEY)) || [];

    if (id) {
        // Sửa
        const index = products.findIndex(p => p.id == id);
        if (index > -1) {
            products[index] = { id: Number(id), name, price: finalPrice, category, img };
        }
    } else {
        // Thêm mới
        const newId = Date.now();
        products.push({ id: newId, name, price: finalPrice, category, img });
    }

    localStorage.setItem(PRODUCTS_KEY, JSON.stringify(products));
    
    // Đóng modal & Reset
    bootstrap.Modal.getInstance(document.getElementById('productModal')).hide();
    loadProducts();
    
    // Thông báo cho người dùng biết
    const formattedPrice = new Intl.NumberFormat('vi-VN').format(finalPrice) + 'đ';
    alert(`Đã lưu thành công! Giá: ${formattedPrice}`);
}

// 3. Xóa sản phẩm
function deleteProduct(id) {
    if(confirm("Bạn có chắc chắn muốn xóa sản phẩm này?")) {
        let products = JSON.parse(localStorage.getItem(PRODUCTS_KEY)) || [];
        products = products.filter(p => p.id !== id);
        localStorage.setItem(PRODUCTS_KEY, JSON.stringify(products));
        loadProducts();
    }
}

// 4. Chuẩn bị dữ liệu để Sửa
function editProduct(id) {
    let products = JSON.parse(localStorage.getItem(PRODUCTS_KEY)) || [];
    const p = products.find(i => i.id === id);
    if(p) {
        document.getElementById('productId').value = p.id;
        document.getElementById('productName').value = p.name;
        
        // --- LOGIC HIỂN THỊ KHI SỬA ---
        // Nếu giá là 320.000 -> Hiển thị 320 trong ô nhập để dễ sửa
        let displayPrice = p.price;
        if (displayPrice >= 10000 && displayPrice % 1000 === 0) {
            displayPrice = displayPrice / 1000;
        }
        document.getElementById('productPrice').value = displayPrice;
        // ------------------------------

        document.getElementById('productCategory').value = p.category;
        document.getElementById('productImg').value = p.img;
        
        new bootstrap.Modal(document.getElementById('productModal')).show();
    }
}

// 5. Reset Form
function resetForm() {
    document.getElementById('productForm').reset();
    document.getElementById('productId').value = '';
}