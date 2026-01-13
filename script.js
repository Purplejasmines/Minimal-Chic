// Hero carousel auto-rotate & background image setup
document.addEventListener('DOMContentLoaded', function () {
    // HERO CAROUSEL
    const slides = document.querySelectorAll('.hero-slide');
    slides.forEach(slide => {
        const img = slide.querySelector('img');
        if (img) {
            slide.style.backgroundImage = `url('${img.src}')`;
            img.remove();
        }
    });

    let current = 0;
    function showSlide(idx) {
        slides.forEach((slide, i) => {
            slide.classList.toggle('active', i === idx);
        });
    }
    function nextSlide() {
        current = (current + 1) % slides.length;
        showSlide(current);
    }
    setInterval(nextSlide, 3500);
    showSlide(current);

    // GALLERY SLIDER & FILTERS
    const galleryGrid = document.getElementById('galleryGrid');
    const galleryItems = Array.from(galleryGrid.children);
    const galleryPrev = document.getElementById('galleryPrev');
    const galleryNext = document.getElementById('galleryNext');
    const filters = document.querySelectorAll('.gallery-filter');
    const galleryWrapper = document.querySelector('.gallery-wrapper');
    let galleryIndex = 0;
    const itemsPerPage = 6;

    function renderGallery() {
        const totalPages = Math.ceil(galleryItems.length / itemsPerPage);
        galleryItems.forEach((item, i) => {
            item.style.display = (i >= galleryIndex * itemsPerPage && i < (galleryIndex + 1) * itemsPerPage) ? 'flex' : 'none';
            item.style.transform = '';
        });
        // Show/hide prev/next buttons
        if (galleryPrev) galleryPrev.style.display = galleryIndex > 0 ? 'block' : 'none';
        if (galleryNext) galleryNext.style.display = (galleryIndex < totalPages - 1) ? 'block' : 'none';
    }

    function slideGallery(dir) {
        // Wave animation
        const visibleItems = galleryItems.slice(galleryIndex * itemsPerPage, (galleryIndex + 1) * itemsPerPage);
        visibleItems.forEach((item, i) => {
            item.style.transform = `translateX(${dir * 40 * (i + 1)}px)`;
            setTimeout(() => {
                item.style.transform = '';
            }, 400 + i * 60);
        });
        galleryIndex += dir;
        if (galleryIndex < 0) galleryIndex = 0;
        if ((galleryIndex + 1) * itemsPerPage > galleryItems.length) galleryIndex = Math.floor((galleryItems.length - 1) / itemsPerPage);
        setTimeout(renderGallery, 350);
    }

    if (galleryPrev && galleryNext) {
        galleryPrev.addEventListener('click', () => slideGallery(-1));
        galleryNext.addEventListener('click', () => slideGallery(1));
    }

    filters.forEach(btn => {
        btn.addEventListener('click', () => {
            filters.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            const filter = btn.dataset.filter;

            // Show/hide items based on filter
            galleryItems.forEach(item => {
                if (filter === 'all' || item.dataset.category === filter) {
                    item.style.display = 'flex';
                } else {
                    item.style.display = 'none';
                }
            });

            // Handle wrapper expansion and nav buttons
            if (filter === 'all') {
                galleryWrapper.classList.add('expanded');
                if (galleryPrev) galleryPrev.style.display = 'none';
                if (galleryNext) galleryNext.style.display = 'none';
            } else {
                galleryWrapper.classList.remove('expanded');
                if (galleryPrev) galleryPrev.style.display = 'block';
                if (galleryNext) galleryNext.style.display = 'block';
            }
            galleryIndex = 0;
        });
    });

    renderGallery();

    // SIMPLE CART LOGIC
    let cart = [];

    function updateCartUI() {
        document.getElementById('cartCount').textContent = cart.length;
        const cartItems = document.getElementById('cartItems');
        cartItems.innerHTML = '';
        let total = 0;
        cart.forEach((item, idx) => {
            const li = document.createElement('li');
            li.textContent = `${item.name} x${item.qty || 1} - K${item.price * (item.qty || 1)}`;
            // Add remove button
            const removeBtn = document.createElement('button');
            removeBtn.textContent = 'Remove';
            removeBtn.className = 'remove-cart-item';
            removeBtn.onclick = function() {
                cart.splice(idx, 1);
                updateCartUI();
            };
            li.appendChild(removeBtn);
            cartItems.appendChild(li);
            total += item.price * (item.qty || 1);
        });
        document.getElementById('cartTotal').textContent = cart.length ? `Total: K${total}` : '';
    }

    document.querySelectorAll('.add-to-cart').forEach(btn => {
        btn.addEventListener('click', function () {
            const name = this.dataset.name;
            const price = parseFloat(this.dataset.price);
            // Check if already in cart
            const found = cart.find(item => item.name === name);
            if (found) {
                found.qty = (found.qty || 1) + 1;
            } else {
                cart.push({ name, price, qty: 1 });
            }
            updateCartUI();
        });
    });

    const cartIcon = document.getElementById('cartIcon');
    const cartSidebar = document.getElementById('cartSidebar');
    const closeCart = document.getElementById('closeCart');
    const checkoutBtn = document.getElementById('checkoutBtn');
    const paymentModal = document.getElementById('paymentModal');
    const closePaymentModal = document.getElementById('closePaymentModal');
    const paymentForm = document.getElementById('paymentForm');
    const confirmationPopup = document.getElementById('confirmationPopup');
    const closeConfirmation = document.getElementById('closeConfirmation');

    if (cartIcon && cartSidebar) {
        cartIcon.onclick = function () {
            cartSidebar.classList.add('open');
        };
    }
    if (closeCart && cartSidebar) {
        closeCart.onclick = function () {
            cartSidebar.classList.remove('open');
        };
    }
    if (checkoutBtn && paymentModal) {
        checkoutBtn.onclick = function () {
            if (cart.length === 0) {
                alert('Your cart is empty. Please add items before proceeding to checkout.');
                return;
            }
            cartSidebar.classList.remove('open');
            paymentModal.classList.add('active');
        };
    }
    if (closePaymentModal && paymentModal) {
        closePaymentModal.onclick = function () {
            paymentModal.classList.remove('active');
        };
    }
    if (paymentForm) {
        paymentForm.onsubmit = function (e) {
            e.preventDefault();
            const selectedPayment = document.querySelector('input[name="payment"]:checked').value;
            const paymentMethods = {
                creditCard: 'Credit Card',
                debitCard: 'Debit Card',
                mobileWallet: 'Mobile Wallet',
                bankTransfer: 'Bank Transfer'
            };
            
            paymentModal.classList.remove('active');
            confirmationPopup.classList.add('active');
            
            // Update confirmation message
            const confirmationMessage = document.getElementById('confirmationMessage');
            const total = cart.reduce((sum, item) => sum + (item.price * (item.qty || 1)), 0);
            confirmationMessage.textContent = `Your order of K${total} has been successfully placed using ${paymentMethods[selectedPayment]}.`;
            
            // Clear cart after successful order
            setTimeout(() => {
                cart = [];
                updateCartUI();
            }, 500);
        };
    }
    if (closeConfirmation && confirmationPopup) {
        closeConfirmation.onclick = function () {
            confirmationPopup.classList.remove('active');
        };
    }

    // Close modals when clicking outside
    window.onclick = function(event) {
        if (event.target === paymentModal) {
            paymentModal.classList.remove('active');
        }
        if (event.target === confirmationPopup) {
            confirmationPopup.classList.remove('active');
        }
    };

    // Hamburger button functionality
    const navToggle = document.querySelector('.nav-toggle');
    if (navToggle) {
        navToggle.addEventListener('click', function() {
            const nav = document.querySelector('nav#mainNav');
            if (nav) nav.classList.toggle('open');
            
            navToggle.classList.toggle('open');
        });
    }

    updateCartUI();
});