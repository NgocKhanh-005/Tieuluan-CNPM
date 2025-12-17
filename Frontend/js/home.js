
document.addEventListener('DOMContentLoaded', function() {

   
    if (document.querySelector('.slide')) {
        var swiper = new Swiper(".slide", {
            slidesPerView: 1,
            spaceBetween: 0,
            loop: true,
            effect: "slide",
            speed: 800,
            autoplay: {
                delay: 1500,
                disableOnInteraction: false,
                pauseOnMouseEnter: true,
            },
            pagination: {
                el: ".swiper-pagination",
                clickable: true,
            },
            navigation: {
                nextEl: ".swiper-button-next",
                prevEl: ".swiper-button-prev",
            },
        });
    }


    const currentUser = JSON.parse(localStorage.getItem('nk_currentUser'));
    
    const loginBtn = document.getElementById('login-btn');
    const userNameSpan = document.getElementById('user-name');
    const logoutBtn = document.getElementById('logout-btn');

    if (currentUser && loginBtn) {
   
        loginBtn.style.display = 'none'; 
        
     
        userNameSpan.style.display = 'flex';
        userNameSpan.style.alignItems = 'center';
        userNameSpan.style.whiteSpace = 'nowrap'; 
        userNameSpan.style.maxWidth = '150px'; 
        userNameSpan.style.overflow = 'hidden';
        userNameSpan.style.textOverflow = 'ellipsis'; 

       
        const roleIcon = currentUser.role === 'admin' ? '<i class="fa-solid fa-crown text-warning ms-1"></i>' : '';
      
        userNameSpan.innerHTML = `Hi, ${currentUser.name} ${roleIcon}`;
     
        logoutBtn.style.display = 'inline-block';
    }

    const buyButtons = document.querySelectorAll('.product-card .btn-primary');
    
    buyButtons.forEach(btn => {

        btn.addEventListener('click', function(e) {
           
            if(this.innerText.toUpperCase().includes("MUA NGAY")) {
                e.preventDefault(); 
                addToCartFromIndex(this);
            }
        });
    });

    if (typeof updateCartBadge === 'function') {
        updateCartBadge();
    }
});

function addToCartFromIndex(btnElement) {
  
    const currentUser = localStorage.getItem('nk_currentUser');
    if (!currentUser) {
        const check = confirm("Bạn cần đăng nhập để mua hàng.\nChuyển đến trang đăng nhập ngay?");
        if (check) window.location.href = "login.html"; 
        return; 
    }

    const card = btnElement.closest('.product-card');
    
    if (!card) return; 
    const imgElem = card.querySelector('.card-img-top');
    const imgSrc = imgElem ? imgElem.src : 'assets/logo – Đã sửa.png';

    let name = "Sản phẩm chưa đặt tên";
    const titleElem = card.querySelector('h4, .h6, .card-title');
    if (titleElem) name = titleElem.innerText.trim();


    let price = 0;
    const priceElem = card.querySelector('.price');
    if (priceElem) {
     
        let priceText = priceElem.childNodes[0].nodeValue.trim(); 
     
        price = parseInt(priceText.replace(/\./g, '').replace(/[^\d]/g, ''));
    }

    const newProduct = {
        id: name, 
        name: name,
        price: price,
        img: imgSrc,
        quantity: 1
    };

 
    let cartItems = JSON.parse(localStorage.getItem('nk_cart_items')) || [];

    const existingIndex = cartItems.findIndex(item => item.name === newProduct.name);

    if (existingIndex > -1) {
        cartItems[existingIndex].quantity += 1;
    } else {       
        cartItems.push(newProduct);
    }

    localStorage.setItem('nk_cart_items', JSON.stringify(cartItems));

    if (typeof updateCartBadge === 'function') updateCartBadge();
    
    alert(`Đã thêm "${name}" vào giỏ hàng thành công!`);
}