/* ==========================================================
   SYLER Systems — JavaScript
   Scroll animations, mobile menu, smooth scroll, nav state
   ========================================================== */

document.addEventListener('DOMContentLoaded', () => {
    // --- Intersection Observer for scroll animations ---
    const animElements = document.querySelectorAll('.anim-fade-up');

    const observer = new IntersectionObserver(
        (entries) => {
            entries.forEach((entry) => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('visible');
                    observer.unobserve(entry.target);
                }
            });
        },
        {
            threshold: 0.1,
            rootMargin: '0px 0px -40px 0px',
        }
    );

    animElements.forEach((el) => observer.observe(el));

    // --- Mobile Menu Toggle ---
    const mobileToggle = document.getElementById('mobileToggle');
    const mobileMenu = document.getElementById('mobileMenu');
    const mobileLinks = document.querySelectorAll('.mobile-menu-link, .mobile-menu-cta');

    let menuOpen = false;

    function toggleMenu() {
        menuOpen = !menuOpen;
        mobileToggle.classList.toggle('active', menuOpen);
        mobileMenu.classList.toggle('active', menuOpen);
        document.body.style.overflow = menuOpen ? 'hidden' : '';
    }

    mobileToggle.addEventListener('click', toggleMenu);

    mobileLinks.forEach((link) => {
        link.addEventListener('click', () => {
            if (menuOpen) toggleMenu();
        });
    });

    // --- Smooth Scroll for anchor links ---
    document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
        anchor.addEventListener('click', (e) => {
            const targetId = anchor.getAttribute('href');
            if (targetId === '#') return;

            const target = document.querySelector(targetId);
            if (target) {
                e.preventDefault();
                const navHeight = document.getElementById('nav').offsetHeight;
                const targetPosition = target.getBoundingClientRect().top + window.scrollY - navHeight;

                window.scrollTo({
                    top: targetPosition,
                    behavior: 'smooth',
                });
            }
        });
    });

    // --- Nav scroll state (add shadow on scroll) ---
    const nav = document.getElementById('nav');
    let ticking = false;

    function updateNav() {
        const scrollY = window.scrollY;

        if (scrollY > 20) {
            nav.classList.add('scrolled');
        } else {
            nav.classList.remove('scrolled');
        }

        ticking = false;
    }

    window.addEventListener('scroll', () => {
        if (!ticking) {
            requestAnimationFrame(updateNav);
            ticking = true;
        }
    });

    // --- Keyboard accessibility for mobile menu & booking modal ---
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') {
            if (modalOpen) {
                closeBookingModal();
            } else if (menuOpen) {
                toggleMenu();
            }
        }
    });

    // --- Booking Modal Logic ---
    const bookingModal = document.getElementById('bookingModal');
    const modalClose = document.getElementById('modalClose');
    const successCloseBtn = document.getElementById('successCloseBtn');
    const bookingForm = document.getElementById('bookingForm');
    const bookingSubmitBtn = document.getElementById('bookingSubmitBtn');
    const btnText = bookingSubmitBtn.querySelector('.btn-text');
    const btnSpinner = bookingSubmitBtn.querySelector('.btn-loader-spinner');
    const btnIcon = bookingSubmitBtn.querySelector('.btn-arrow-icon');
    const modalStateForm = document.getElementById('modalStateForm');
    const modalStateSuccess = document.getElementById('modalStateSuccess');

    // Select all triggers
    const bookingTriggers = document.querySelectorAll('.book-call-trigger');

    let modalOpen = false;

    // Helper: Show Modal
    function openBookingModal(e) {
        if (e) e.preventDefault();
        bookingModal.classList.add('active');
        bookingModal.setAttribute('aria-hidden', 'false');
        document.body.classList.add('modal-open');
        modalOpen = true;
        
        // Auto-focus first field
        setTimeout(() => {
            document.getElementById('bookingName').focus();
        }, 100);
    }

    // Helper: Close Modal
    function closeBookingModal() {
        bookingModal.classList.remove('active');
        bookingModal.setAttribute('aria-hidden', 'true');
        document.body.classList.remove('modal-open');
        modalOpen = false;
        
        // Reset states after animation closes
        setTimeout(() => {
            resetBookingForm();
        }, 300);
    }

    // Helper: Reset form elements
    function resetBookingForm() {
        bookingForm.reset();
        
        // Remove error states
        document.querySelectorAll('.form-group').forEach(group => {
            group.classList.remove('has-error');
        });

        // Restore original submit view
        modalStateForm.classList.add('active');
        modalStateSuccess.classList.remove('active');
        bookingSubmitBtn.disabled = false;
        btnText.textContent = "Submit Business Data & Book Call";
        btnSpinner.style.display = "none";
        btnIcon.style.display = "";
    }

    // Triggers listeners
    bookingTriggers.forEach(trigger => {
        trigger.addEventListener('click', openBookingModal);
    });

    // Close listeners
    modalClose.addEventListener('click', closeBookingModal);
    successCloseBtn.addEventListener('click', closeBookingModal);

    // Close on click outside card
    bookingModal.addEventListener('click', (e) => {
        if (e.target === bookingModal) {
            closeBookingModal();
        }
    });

    // Inputs error clearing listener
    const inputs = bookingForm.querySelectorAll('input, textarea');
    inputs.forEach(input => {
        input.addEventListener('input', () => {
            const parent = input.closest('.form-group');
            if (parent.classList.contains('has-error')) {
                parent.classList.remove('has-error');
            }
        });
    });

    // Form submission validation & AJAX
    bookingForm.addEventListener('submit', (e) => {
        e.preventDefault();

        let hasError = false;
        const nameInput = document.getElementById('bookingName');
        const companyInput = document.getElementById('bookingCompany');
        const emailInput = document.getElementById('bookingEmail');
        const messageInput = document.getElementById('bookingMessage');

        // Name Validation
        if (!nameInput.value.trim()) {
            nameInput.closest('.form-group').classList.add('has-error');
            hasError = true;
        }

        // Company Validation
        if (!companyInput.value.trim()) {
            companyInput.closest('.form-group').classList.add('has-error');
            hasError = true;
        }

        // Email Validation
        const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailInput.value.trim() || !emailPattern.test(emailInput.value.trim())) {
            emailInput.closest('.form-group').classList.add('has-error');
            hasError = true;
        }

        // Message Validation
        if (!messageInput.value.trim()) {
            messageInput.closest('.form-group').classList.add('has-error');
            hasError = true;
        }

        if (hasError) {
            // Find the first group with error and focus it
            const firstError = bookingForm.querySelector('.has-error input, .has-error textarea');
            if (firstError) firstError.focus();
            return;
        }

        // Prepare request body
        const payload = {
            Name: nameInput.value.trim(),
            Company: companyInput.value.trim(),
            Email: emailInput.value.trim(),
            Phone: document.getElementById('bookingPhone').value.trim() || "Not provided",
            Challenges: messageInput.value.trim()
        };

        // UI Loading State
        bookingSubmitBtn.disabled = true;
        btnText.textContent = "Submitting Data...";
        btnSpinner.style.display = "inline-block";
        btnIcon.style.display = "none";

        // POST request to FormSubmit API
        fetch("https://formsubmit.co/ajax/sylersystems@gmail.com", {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                "Accept": "application/json"
            },
            body: JSON.stringify(payload)
        })
        .then(response => {
            if (!response.ok) {
                throw new Error("Network error occurred");
            }
            return response.json();
        })
        .then(data => {
            // Show Success view
            modalStateForm.classList.remove('active');
            modalStateSuccess.classList.add('active');
        })
        .catch(error => {
            console.error("Booking submission error:", error);
            alert("We encountered an issue submitting your profile. Please try again or email us directly at hello@sylersystems.com.");
            
            // Reset button state
            bookingSubmitBtn.disabled = false;
            btnText.textContent = "Submit Business Data & Book Call";
            btnSpinner.style.display = "none";
            btnIcon.style.display = "";
        });
    });
});
