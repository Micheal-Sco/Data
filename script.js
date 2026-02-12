// MTN Data Bundle Purchase Platform
// Main JavaScript file for frontend functionality

// ============================================
// CONFIGURATION
// ============================================

// Paystack Configuration
// IMPORTANT: Replace with your actual Paystack public key
// Test key for development (always starts with 'pk_test_')
// Live key for production (always starts with 'pk_live_')
const PAYSTACK_PUBLIC_KEY = 'pk_test_xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx';
// const PAYSTACK_PUBLIC_KEY = 'pk_live_xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx'; // Live key

// Data bundles with prices in GHS (Ghanaian Cedis)
// Prices are in Ghana Pesewas for Paystack (multiply by 100)
const DATA_BUNDLES = [
    { id: 1, size: '1GB', price: 5.00, category: 'small', popular: false },
    { id: 2, size: '2GB', price: 9.00, category: 'small', popular: false },
    { id: 3, size: '3GB', price: 12.00, category: 'small', popular: false },
    { id: 4, size: '4GB', price: 15.00, category: 'small', popular: true },
    { id: 5, size: '5GB', price: 18.00, category: 'small', popular: false },
    { id: 6, size: '6GB', price: 21.00, category: 'medium', popular: false },
    { id: 7, size: '7GB', price: 24.00, category: 'medium', popular: false },
    { id: 8, size: '8GB', price: 27.00, category: 'medium', popular: true },
    { id: 9, size: '9GB', price: 30.00, category: 'medium', popular: false },
    { id: 10, size: '10GB', price: 32.00, category: 'medium', popular: false },
    { id: 11, size: '11GB', price: 35.00, category: 'medium', popular: false },
    { id: 12, size: '12GB', price: 38.00, category: 'medium', popular: false },
    { id: 13, size: '13GB', price: 40.00, category: 'medium', popular: false },
    { id: 14, size: '14GB', price: 43.00, category: 'medium', popular: false },
    { id: 15, size: '15GB', price: 45.00, category: 'medium', popular: true },
    { id: 16, size: '16GB', price: 48.00, category: 'large', popular: false },
    { id: 17, size: '17GB', price: 50.00, category: 'large', popular: false },
    { id: 18, size: '18GB', price: 53.00, category: 'large', popular: false },
    { id: 19, size: '19GB', price: 55.00, category: 'large', popular: false },
    { id: 20, size: '20GB', price: 58.00, category: 'large', popular: true },
    { id: 21, size: '21GB', price: 60.00, category: 'large', popular: false },
    { id: 22, size: '22GB', price: 63.00, category: 'large', popular: false },
    { id: 23, size: '23GB', price: 65.00, category: 'large', popular: false },
    { id: 24, size: '24GB', price: 68.00, category: 'large', popular: false },
    { id: 25, size: '25GB', price: 70.00, category: 'large', popular: false }
];

// ============================================
// GLOBAL VARIABLES
// ============================================
let selectedBundle = null;
let currentFilter = 'all';

// ============================================
// DOM ELEMENTS
// ============================================
const bundleGrid = document.getElementById('bundleGrid');
const paymentModal = document.getElementById('paymentModal');
const successModal = document.getElementById('successModal');
const closeModalBtn = document.getElementById('closeModal');
const cancelPaymentBtn = document.getElementById('cancelPayment');
const paymentForm = document.getElementById('paymentForm');
const payButton = document.getElementById('payButton');
const paymentSpinner = document.getElementById('paymentSpinner');
const closeSuccessModalBtn = document.getElementById('closeSuccessModal');
const buyAnotherBundleBtn = document.getElementById('buyAnotherBundle');
const filterButtons = document.querySelectorAll('.filter-btn');
const phoneNumberInput = document.getElementById('phoneNumber');
const currentYearSpan = document.getElementById('currentYear');

// Summary elements
const summaryBundleSize = document.getElementById('summaryBundleSize');
const summaryPrice = document.getElementById('summaryPrice');

// Success modal elements
const successMessage = document.getElementById('successMessage');
const successBundle = document.getElementById('successBundle');
const successPhone = document.getElementById('successPhone');
const successTime = document.getElementById('successTime');
const smsBundleSize = document.getElementById('smsBundleSize');
const smsPhoneNumber = document.getElementById('smsPhoneNumber');

// ============================================
// INITIALIZATION
// ============================================
document.addEventListener('DOMContentLoaded', function() {
    // Set current year in footer
    currentYearSpan.textContent = new Date().getFullYear();
    
    // Render bundle cards
    renderBundles(DATA_BUNDLES);
    
    // Setup event listeners
    setupEventListeners();
    
    // Initialize phone number validation
    setupPhoneValidation();
    
    console.log('MTN Data Bundle Platform initialized successfully');
    console.log('Paystack Key:', PAYSTACK_PUBLIC_KEY.substring(0, 15) + '...');
});

// ============================================
// BUNDLE RENDERING FUNCTIONS
// ============================================
function renderBundles(bundles) {
    bundleGrid.innerHTML = '';
    
    bundles.forEach(bundle => {
        const bundleCard = createBundleCard(bundle);
        bundleGrid.appendChild(bundleCard);
    });
}

function createBundleCard(bundle) {
    const card = document.createElement('div');
    card.className = `bundle-card ${bundle.popular ? 'popular' : ''}`;
    card.dataset.category = bundle.category;
    
    let popularBadge = '';
    if (bundle.popular) {
        popularBadge = `<div class="popular-badge">Most Popular</div>`;
    }
    
    card.innerHTML = `
        ${popularBadge}
        <div class="bundle-size">${bundle.size}</div>
        <div class="bundle-price">GHS <span class="price">${bundle.price.toFixed(2)}</span></div>
        <ul class="bundle-features">
            <li><i class="fas fa-check"></i> High-speed 4G LTE</li>
            <li><i class="fas fa-check"></i> Valid for 30 days</li>
            <li><i class="fas fa-check"></i> Unlimited nights (12AM-5AM)</li>
            <li><i class="fas fa-check"></i> Instant activation</li>
        </ul>
        <div class="bundle-actions">
            <button class="btn btn-primary buy-btn" data-id="${bundle.id}">
                <i class="fas fa-shopping-cart"></i> Buy Now
            </button>
        </div>
    `;
    
    // Add event listener to buy button
    const buyBtn = card.querySelector('.buy-btn');
    buyBtn.addEventListener('click', () => handleBuyBundle(bundle));
    
    return card;
}

// ============================================
// FILTER FUNCTIONALITY
// ============================================
filterButtons.forEach(button => {
    button.addEventListener('click', function() {
        // Update active filter button
        filterButtons.forEach(btn => btn.classList.remove('active'));
        this.classList.add('active');
        
        // Get filter category
        currentFilter = this.dataset.filter;
        
        // Filter bundles
        let filteredBundles;
        if (currentFilter === 'all') {
            filteredBundles = DATA_BUNDLES;
        } else {
            filteredBundles = DATA_BUNDLES.filter(bundle => bundle.category === currentFilter);
        }
        
        // Render filtered bundles
        renderBundles(filteredBundles);
    });
});

// ============================================
// BUNDLE PURCHASE FLOW
// ============================================
function handleBuyBundle(bundle) {
    selectedBundle = bundle;
    
    // Update summary in modal
    summaryBundleSize.textContent = bundle.size;
    summaryPrice.textContent = `GHS ${bundle.price.toFixed(2)}`;
    
    // Set hidden fields
    document.getElementById('selectedBundleSize').value = bundle.size;
    document.getElementById('selectedBundlePrice').value = bundle.price;
    document.getElementById('selectedBundleId').value = bundle.id;
    
    // Clear phone number input
    phoneNumberInput.value = '';
    
    // Open payment modal
    paymentModal.classList.add('active');
    
    // Focus on phone input
    setTimeout(() => {
        phoneNumberInput.focus();
    }, 300);
}

// ============================================
// MODAL CONTROLS
// ============================================
function setupEventListeners() {
    // Close payment modal
    closeModalBtn.addEventListener('click', closePaymentModal);
    cancelPaymentBtn.addEventListener('click', closePaymentModal);
    
    // Close success modal
    closeSuccessModalBtn.addEventListener('click', closeSuccessModal);
    buyAnotherBundleBtn.addEventListener('click', function() {
        closeSuccessModal();
        // Optionally scroll to bundles
        document.querySelector('.bundle-section').scrollIntoView({ behavior: 'smooth' });
    });
    
    // Close modals when clicking outside
    [paymentModal, successModal].forEach(modal => {
        modal.addEventListener('click', function(e) {
            if (e.target === this) {
                if (modal === paymentModal) closePaymentModal();
                if (modal === successModal) closeSuccessModal();
            }
        });
    });
    
    // Form submission
    paymentForm.addEventListener('submit', handlePayment);
    
    // Keyboard shortcuts
    document.addEventListener('keydown', function(e) {
        if (e.key === 'Escape') {
            if (paymentModal.classList.contains('active')) closePaymentModal();
            if (successModal.classList.contains('active')) closeSuccessModal();
        }
    });
}

function closePaymentModal() {
    paymentModal.classList.remove('active');
    // Reset form
    paymentForm.reset();
    // Reset button state
    payButton.disabled = false;
    paymentSpinner.classList.add('hidden');
    payButton.querySelector('.btn-text').textContent = 'Pay Now';
}

function closeSuccessModal() {
    successModal.classList.remove('active');
}

// ============================================
// PHONE NUMBER VALIDATION
// ============================================
function setupPhoneValidation() {
    phoneNumberInput.addEventListener('input', function(e) {
        // Remove any non-digit characters
        let value = e.target.value.replace(/\D/g, '');
        
        // Format as Ghanaian phone number
        if (value.length > 0) {
            if (value.startsWith('0')) {
                // Format as 0XX XXX XXXX
                if (value.length <= 3) {
                    value = value;
                } else if (value.length <= 6) {
                    value = `${value.substring(0, 3)} ${value.substring(3)}`;
                } else {
                    value = `${value.substring(0, 3)} ${value.substring(3, 6)} ${value.substring(6, 10)}`;
                }
            } else {
                // Format as XXX XXX XXXX
                if (value.length <= 3) {
                    value = value;
                } else if (value.length <= 6) {
                    value = `${value.substring(0, 3)} ${value.substring(3)}`;
                } else {
                    value = `${value.substring(0, 3)} ${value.substring(3, 6)} ${value.substring(6, 10)}`;
                }
            }
        }
        
        e.target.value = value;
    });
}

function validatePhoneNumber(phone) {
    // Clean phone number
    const cleanPhone = phone.replace(/\s/g, '');
    
    // Check if it's a valid Ghanaian number
    const ghanaRegex = /^(0|233)?(20|24|25|26|27|28|29|30|50|54|55|56|57|59|53)[0-9]{7}$/;
    
    if (!ghanaRegex.test(cleanPhone)) {
        return {
            valid: false,
            message: 'Please enter a valid Ghanaian phone number'
        };
    }
    
    // Format for display
    let formattedPhone = cleanPhone;
    if (cleanPhone.startsWith('0')) {
        formattedPhone = cleanPhone;
    } else if (cleanPhone.startsWith('233')) {
        formattedPhone = '0' + cleanPhone.substring(3);
    }
    
    return {
        valid: true,
        clean: cleanPhone,
        formatted: formattedPhone
    };
}

// ============================================
// PAYMENT HANDLING
// ============================================
function handlePayment(e) {
    e.preventDefault();
    
    // Get form values
    const phone = phoneNumberInput.value.trim();
    const network = document.getElementById('network').value;
    const bundleSize = document.getElementById('selectedBundleSize').value;
    const bundlePrice = parseFloat(document.getElementById('selectedBundlePrice').value);
    
    // Validate inputs
    if (!phone) {
        alert('Please enter your phone number');
        phoneNumberInput.focus();
        return;
    }
    
    const phoneValidation = validatePhoneNumber(phone);
    if (!phoneValidation.valid) {
        alert(phoneValidation.message);
        phoneNumberInput.focus();
        return;
    }
    
    if (!selectedBundle) {
        alert('Please select a data bundle');
        return;
    }
    
    // Disable pay button and show spinner
    payButton.disabled = true;
    paymentSpinner.classList.remove('hidden');
    payButton.querySelector('.btn-text').textContent = 'Processing...';
    
    // Prepare payment data
    const paymentData = {
        email: `customer${Date.now()}@mtnreseller.gh`, // In production, use actual customer email
        amount: bundlePrice * 100, // Convert to pesewas
        currency: 'GHS',
        metadata: {
            phone_number: phoneValidation.formatted,
            network: network,
            bundle_size: bundleSize,
            bundle_id: selectedBundle.id
        },
        callback: function(response) {
            // This function will be called after payment is successful
            handlePaymentSuccess(response, phoneValidation.formatted, bundleSize, bundlePrice);
        },
        onClose: function() {
            // This function will be called when payment modal is closed
            console.log('Payment modal closed');
            resetPaymentButton();
        }
    };
    
    // Initialize Paystack payment
    initializePaystackPayment(paymentData);
}

function initializePaystackPayment(paymentData) {
    // Check if Paystack is loaded
    if (typeof PaystackPop === 'undefined') {
        alert('Payment service is temporarily unavailable. Please try again later.');
        resetPaymentButton();
        return;
    }
    
    // Create Paystack handler
    const handler = PaystackPop.setup({
        key: PAYSTACK_PUBLIC_KEY,
        email: paymentData.email,
        amount: paymentData.amount,
        currency: paymentData.currency,
        metadata: paymentData.metadata,
        callback: function(response) {
            // Payment was successful
            console.log('Payment successful:', response);
            paymentData.callback(response);
        },
        onClose: function() {
            // User closed the payment modal
            console.log('Payment modal closed by user');
            paymentData.onClose();
        }
    });
    
    // Open Paystack payment modal
    handler.openIframe();
}

function resetPaymentButton() {
    payButton.disabled = false;
    paymentSpinner.classList.add('hidden');
    payButton.querySelector('.btn-text').textContent = 'Pay Now';
}

// ============================================
// PAYMENT SUCCESS HANDLING
// ============================================
function handlePaymentSuccess(response, phone, bundleSize, bundlePrice) {
    console.log('Payment response:', response);
    
    // Close payment modal
    closePaymentModal();
    
    // Update success modal with transaction details
    successBundle.textContent = bundleSize;
    successPhone.textContent = phone;
    successTime.textContent = new Date().toLocaleString('en-GH', {
        dateStyle: 'medium',
        timeStyle: 'short'
    });
    
    // Update SMS simulation
    smsBundleSize.textContent = bundleSize;
    smsPhoneNumber.textContent = phone;
    
    // Update success message
    successMessage.textContent = `Your data bundle of ${bundleSize} has been successfully sent to ${phone}.`;
    
    // Show success modal
    successModal.classList.add('active');
    
    // ============================================
    // BACKEND INTEGRATION POINT
    // ============================================
    // In a real application, here you would:
    // 1. Send the transaction details to your backend API
    // 2. The backend would:
    //    - Verify the payment with Paystack API
    //    - Log the transaction in your database
    //    - Trigger actual data bundle delivery via MTN API
    //    - Send real SMS notification to the customer
    //    - Update user transaction history
    
    // For now, we'll simulate the backend process with a timeout
    simulateBackendProcessing(response.reference, phone, bundleSize);
}

function simulateBackendProcessing(reference, phone, bundleSize) {
    console.log(`Simulating backend processing for reference: ${reference}`);
    
    // Simulate API call to backend
    setTimeout(() => {
        console.log(`Backend: Data bundle ${bundleSize} delivered to ${phone}`);
        console.log(`Backend: Transaction ${reference} logged successfully`);
        console.log(`Backend: SMS notification sent to ${phone}`);
        
        // In a real app, you would update the UI based on backend response
        // For example, show a "Delivery confirmed" message
    }, 2000);
}

// ============================================
// HELPER FUNCTIONS
// ============================================
function formatCurrency(amount) {
    return new Intl.NumberFormat('en-GH', {
        style: 'currency',
        currency: 'GHS'
    }).format(amount);
}

// ============================================
// PAYSTACK KEY INSTRUCTIONS
// ============================================
/*
INSTRUCTIONS FOR PAYSTACK INTEGRATION:

1. SIGN UP FOR PAYSTACK:
   - Go to https://paystack.com
   - Sign up for an account (select Ghana as country)
   - Complete the verification process

2. GET YOUR API KEYS:
   - Log into your Paystack dashboard
   - Go to Settings > API Keys & Webhooks
   - Copy your Public Key (starts with 'pk_live_' for live, 'pk_test_' for test)

3. REPLACE THE TEST KEY:
   - In this file, replace the PAYSTACK_PUBLIC_KEY constant
   - Change from test key to live key when going to production
   - Never commit live keys to public repositories

4. BACKEND INTEGRATION (For production):
   - You need a backend server to verify transactions
   - Use Paystack's transaction verify API endpoint
   - Example with Node.js:
     
     const Paystack = require('paystack')(process.env.PAYSTACK_SECRET_KEY);
     
     app.post('/verify-payment', async (req, res) => {
       const { reference } = req.body;
       
       try {
         const response = await Paystack.transaction.verify(reference);
         
         if (response.data.status === 'success') {
           // Update your database
           // Trigger data bundle delivery
           // Send confirmation SMS
           res.json({ success: true, data: response.data });
         } else {
           res.status(400).json({ success: false, message: 'Payment verification failed' });
         }
       } catch (error) {
         res.status(500).json({ success: false, message: error.message });
       }
     });

5. SECURITY NOTES:
   - Always use HTTPS in production
   - Never expose your secret key in frontend code
   - Validate all webhook signatures from Paystack
   - Implement proper error handling and logging
*/