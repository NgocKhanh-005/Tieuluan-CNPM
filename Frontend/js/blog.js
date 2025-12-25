// js/blog.js

document.addEventListener('DOMContentLoaded', function() {
    
    // ============================================================
    // 1. LOGIC KIỂM TRA ĐĂNG NHẬP (Đã sửa hiển thị tên gọn gàng)
    // ============================================================
    const currentUser = JSON.parse(localStorage.getItem('nk_currentUser'));
    const loginBtn = document.getElementById('login-btn');
    const userNameSpan = document.getElementById('user-name');
    const logoutBtn = document.getElementById('logout-btn');

    if (currentUser && loginBtn) {
        // 1. Ẩn nút Login
        loginBtn.style.display = 'none'; 
        
        // 2. Cấu hình hiển thị User (Fix lỗi vỡ layout)
        userNameSpan.style.display = 'flex';
        userNameSpan.style.alignItems = 'center';
        userNameSpan.style.whiteSpace = 'nowrap'; // Quan trọng: Không cho xuống dòng
        
        // Giới hạn độ dài tên
        userNameSpan.style.maxWidth = '150px'; 
        userNameSpan.style.overflow = 'hidden';
        userNameSpan.style.textOverflow = 'ellipsis'; // Hiện dấu ... nếu dài quá

        // 3. Hiển thị tên (Dùng "Hi" cho ngắn)
        const roleIcon = currentUser.role === 'admin' ? '<i class="fa-solid fa-crown text-warning ms-1"></i>' : '';
        userNameSpan.innerHTML = `Hi, ${currentUser.name} ${roleIcon}`;
        userNameSpan.title = currentUser.name; // Di chuột vào mới thấy tên đầy đủ

        // 4. Hiện nút Logout
        logoutBtn.style.display = 'inline-block';
        
        // Gán sự kiện logout
        logoutBtn.addEventListener('click', (e) => {
             e.preventDefault();
             if(confirm('Bạn có chắc muốn đăng xuất?')) {
                 localStorage.removeItem('nk_currentUser');
                 window.location.reload();
             }
        });
    }

    // ============================================================
    // 2. LOGIC TÌM KIẾM (Giả lập)
    // ============================================================
    const searchForm = document.querySelector('.sidebar-widget form');
    if (searchForm) {
        searchForm.addEventListener('submit', function(e) {
            e.preventDefault();
            const input = this.querySelector('input').value.trim();
            if (input) {
                alert(`Đang tìm kiếm bài viết với từ khóa: "${input}"...\n(Tính năng đang được phát triển)`);
            }
        });
    }

    // ============================================================
    // 3. CẬP NHẬT BADGE GIỎ HÀNG
    // ============================================================
    // Hàm này nằm ở file js/style.js nên phải đảm bảo file đó load trước
    if (typeof updateCartBadge === 'function') {
        updateCartBadge();
    }

    // ============================================================
    // 4. HIỆU ỨNG ANIMATION KHI CUỘN (Cho các thẻ Blog)
    // ============================================================
    const blogCards = document.querySelectorAll('.blog-card');
    
    // Sử dụng Intersection Observer để hiện hiệu ứng khi cuộn tới
    if ('IntersectionObserver' in window) {
        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.style.opacity = '1';
                    entry.target.style.transform = 'translateY(0)';
                    observer.unobserve(entry.target);
                }
            });
        }, { threshold: 0.1 });

        blogCards.forEach(card => {
            // Set trạng thái ban đầu (ẩn và dịch xuống dưới)
            card.style.opacity = '0';
            card.style.transform = 'translateY(20px)';
            card.style.transition = 'opacity 0.6s ease-out, transform 0.6s ease-out';
            
            observer.observe(card);
        });
    }
});