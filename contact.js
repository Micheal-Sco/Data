// MTN Data Reseller - Contact Page JavaScript
// Professional contact page with Formspree integration

// ============================================
// CONFIGURATION
// ============================================

// IMPORTANT: Replace with your actual Formspree form ID
// Get your form ID from: https://formspree.io
const FORMSPREE_FORM_ID = 'your-form-id-here'; // Replace with your actual Formspree form ID
const FORMSPREE_ENDPOINT = `https://formspree.io/f/${FORMSPREE_FORM_ID}`;

// Business Information (Update these with your details)
const BUSINESS_INFO = {
    whatsapp: '233241234567', // Update with your WhatsApp number
    phone: '0241234567',      // Update with your business phone
    email: 'support@mtndatareseller.gh', // Update with your business email
    supportHours: '24/7',
    responseTime: '15 minutes'
};

// ============================================
// DOM ELEMENTS
// ============================================

// Form Elements
const contactForm = document.getElementById('contactForm');
const submitBtn = document.getElementById('submitBtn');
const submitSpinner = document.getElementById('submitSpinner');
const btnText = submitBtn.querySelector('.btn-text');
const resetFormBtn = document.getElementById('resetForm');

// Form Inputs
const fullNameInput = document.getElementById('fullName');
const phoneInput = document.getElementById('phoneNumber');
const emailInput = document.getElementById('email');
const issueTypeSelect = document.getElementById('issueType');
const messageTextarea = document.getElementById('message');
const urgentCheckbox = document.getElementById('urgent');

// Error Elements
const nameError = document.getElementById('nameError');
const phoneError = document.getElementById('phoneError');
const emailError = document.getElementById('emailError');
const issueError = document.getElementById('issueError');
const messageError = document.getElementById('messageError');

// Message Containers
const successMessage = document.getElementById('successMessage');
const errorMessage = document.getElementById('errorMessage');
const referenceIdSpan = document.getElementById('referenceId');

// Other Elements
const currentYearSpan = document.getElementById('currentYear');
const buyDataBtn = document.getElementById('buyDataBtn');

// ============================================
// INITIALIZATION
// ============================================

document.addEventListener('DOMContentLoaded', function() {
    console.log('MTN Data Reseller Contact Page Initialized');
    
    // Set current year in footer
    if (currentYearSpan) {
        currentYearSpan.textContent = new Date().getFullYear();
    }
    
    // Generate reference ID for display
    generateReferenceId();
    
    // Setup event listeners
    setupEventListeners();
    
    // Setup form validation
    setupFormValidation();
    
    // Setup phone number formatting
    setupPhoneFormatting();
    
    // Update WhatsApp link with business number
    updateWhatsAppLinks();
    
    console.log('Business WhatsApp:', BUSINESS_INFO.whatsapp);
    console.log('Formspree Endpoint:', FORMSPREE_ENDPOINT);
});

// ============================================
// EVENT LISTENERS SETUP
// ============================================

function setupEventListeners() {
    // Form submission
    if (contactForm) {
        contactForm.addEventListener('submit', handleFormSubmit);
    }
    
    // Form reset
    if (resetFormBtn) {
        resetFormBtn.addEventListener('click', resetForm);
    }
    
    // Buy Data button
    if (buyDataBtn) {
        buyDataBtn.addEventListener('click', function() {
            // In production, this would redirect to the data purchase page
            window.location.href = 'index.html';
        });
    }
    
    // Real-time validation
    if (fullNameInput) {
        fullNameInput.addEventListener('blur', validateName);
    }
    
    if (phoneInput) {
        phoneInput.addEventListener('blur', validatePhone);
    }
    
    if (emailInput) {
        emailInput.addEventListener('blur', validateEmail);
    }
    
    if (issueTypeSelect) {
        issueTypeSelect.addEventListener('change', validateIssueType);
    }
    
    if (messageTextarea) {
        messageTextarea.addEventListener('blur', validateMessage);
    }
    
    // Mobile menu toggle (if implemented)
    const mobileMenuBtn = document.querySelector('.mobile-menu-btn');
    if (mobileMenuBtn) {
        mobileMenuBtn.addEventListener('click', toggleMobileMenu);
    }
}

// ============================================
// FORM VALIDATION
// ============================================

function setupFormValidation() {
    console.log('Form validation setup complete');
}

function validateName() {
    const name = fullNameInput.value.trim();
    
    if (!name) {
        showError(nameError, 'Full name is required');
        return false;
    }
    
    if (name.length < 2) {
        showError(nameError, 'Name must be at least 2 characters');
        return false;
    }
    
    hideError(nameError);
    return true;
}

function validatePhone() {
    const phone = phoneInput.value.trim();
    
    if (!phone) {
        showError(phoneError, 'Phone number is required');
        return false;
    }
    
    // Ghana phone number validation
    const ghanaRegex = /^(0|233)?(20|24|25|26|27|28|29|30|50|54|55|56|57|59)[0-9]{7}$/;
    const cleanPhone = phone.replace(/\D/g, '');
    
    if (!ghanaRegex.test(cleanPhone)) {
        showError(phoneError, 'Please enter a valid Ghanaian phone number');
        return false;
    }
    
    hideError(phoneError);
    return true;
}

function validateEmail() {
    const email = emailInput.value.trim();
    
    // Email is optional, but if provided must be valid
    if (email && !isValidEmail(email)) {
        showError(emailError, 'Please enter a valid email address');
        return false;
    }
    
    hideError(emailError);
    return true;
}

function validateIssueType() {
    const issueType = issueTypeSelect.value;
    
    if (!issueType) {
        showError(issueError, 'Please select an issue type');
        return false;
    }
    
    hideError(issueError);
    return true;
}

function validateMessage() {
    const message = messageTextarea.value.trim();
    
    if (!message) {
        showError(messageError, 'Message is required');
        return false;
    }
    
    if (message.length < 10) {
        showError(messageError, 'Please provide more details (at least 10 characters)');
        return false;
    }
    
    hideError(messageError);
    return true;
}

function isValidEmail(email) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
}

// ============================================
// FORM SUBMISSION HANDLER
// ============================================

async function handleFormSubmit(e) {
    e.preventDefault();
    
    console.log('Form submission initiated');
    
    // Validate all fields
    const isNameValid = validateName();
    const isPhoneValid = validatePhone();
    const isEmailValid = validateEmail();
    const isIssueValid = validateIssueType();
    const isMessageValid = validateMessage();
    
    if (!isNameValid || !isPhoneValid || !isEmailValid || !isIssueValid || !isMessageValid) {
        showErrorMessage('Please fix the errors in the form');
        return;
    }
    
    // Get form data
    const formData = new FormData(contactForm);
    const formObject = Object.fromEntries(formData.entries());
    
    // Add timestamp and reference ID
    formObject.timestamp = new Date().toISOString();
    formObject.referenceId = referenceIdSpan.textContent;
    formObject.pageUrl = window.location.href;
    
    console.log('Form data:', formObject);
    
    // Show loading state
    setLoadingState(true);
    
    try {
        // Send to Formspree
        const response = await fetch(FORMSPREE_ENDPOINT, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Accept': 'application/json'
            },
            body: JSON.stringify(formObject)
        });
        
        if (response.ok) {
            // Success
            showSuccessMessage();
            console.log('Form submitted successfully');
            
            // In production, you might want to:
            // 1. Send to your own backend API
            // 2. Log to database
            // 3. Send confirmation email/SMS
            // 4. Create support ticket
            
            // Reset form after successful submission
            setTimeout(() => {
                resetForm();
                generateReferenceId(); // New reference for next submission
            }, 3000);
            
        } else {
            // Formspree error
            throw new Error('Form submission failed');
        }
        
    } catch (error) {
        // Network or other error
        console.error('Form submission error:', error);
        showErrorMessage('Network error. Please try again or contact us via WhatsApp.');
    } finally {
        // Reset loading state
        setLoadingState(false);
    }
}

// ============================================
// UI STATE MANAGEMENT
// ============================================

function setLoadingState(isLoading) {
    if (isLoading) {
        submitBtn.disabled = true;
        submitSpinner.classList.remove('hidden');
        btnText.textContent = 'Sending...';
    } else {
        submitBtn.disabled = false;
        submitSpinner.classList.add('hidden');
        btnText.innerHTML = '<i class="fas fa-paper-plane"></i> Send Message';
    }
}

function showSuccessMessage() {
    // Hide any existing messages
    errorMessage.classList.add('hidden');
    
    // Show success message
    successMessage.classList.remove('hidden');
    
    // Scroll to success message
    successMessage.scrollIntoView({ behavior: 'smooth', block: 'center' });
}

function showErrorMessage(message) {
    // You can customize this to show specific error messages
    errorMessage.classList.remove('hidden');
    successMessage.classList.add('hidden');
    
    // Scroll to error message
    errorMessage.scrollIntoView({ behavior: 'smooth', block: 'center' });
}

function showError(errorElement, message) {
    errorElement.textContent = message;
    errorElement.style.display = 'block';
    
    // Add error class to input
    const input = errorElement.previousElementSibling;
    if (input) {
        input.style.borderColor = 'var(--error)';
    }
}

function hideError(errorElement) {
    errorElement.style.display = 'none';
    
    // Remove error class from input
    const input = errorElement.previousElementSibling;
    if (input) {
        input.style.borderColor = '';
    }
}

// ============================================
// FORM UTILITIES
// ============================================

function resetForm() {
    contactForm.reset();
    
    // Clear all error messages
    [nameError, phoneError, emailError, issueError, messageError].forEach(hideError);
    
    // Reset input borders
    const inputs = [fullNameInput, phoneInput, emailInput, issueTypeSelect, messageTextarea];
    inputs.forEach(input => {
        if (input) input.style.borderColor = '';
    });
    
    // Hide messages
    successMessage.classList.add('hidden');
    errorMessage.classList.add('hidden');
    
    console.log('Form reset');
}

function generateReferenceId() {
    const timestamp = Date.now().toString(36);
    const random = Math.random().toString(36).substr(2, 5);
    const referenceId = `MTN-${timestamp}-${random}`.toUpperCase();
    
    if (referenceIdSpan) {
        referenceIdSpan.textContent = referenceId;
    }
    
    return referenceId;
}

// ============================================
// PHONE NUMBER FORMATTING
// ============================================

function setupPhoneFormatting() {
    if (!phoneInput) return;
    
    phoneInput.addEventListener('input', function(e) {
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
            } else if (value.startsWith('233')) {
                // Format as 233 XX XXX XXXX
                value = `233 ${value.substring(3, 5)} ${value.substring(5, 8)} ${value.substring(8, 12)}`;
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

// ============================================
// BUSINESS INFORMATION UPDATES
// ============================================

function updateWhatsAppLinks() {
    const whatsappNumber = BUSINESS_INFO.whatsapp;
    const whatsappMessage = encodeURIComponent("Hello MTN Data Reseller, I need help with my data purchase");
    
    // Update all WhatsApp links
    const whatsappLinks = document.querySelectorAll('a[href*="whatsapp"]');
    whatsappLinks.forEach(link => {
        link.href = `https://wa.me/${whatsappNumber}?text=${whatsappMessage}`;
    });
    
    // Update phone links
    const phoneLinks = document.querySelectorAll('a[href^="tel:"]');
    phoneLinks.forEach(link => {
        link.href = `tel:+${whatsappNumber}`;
    });
    
    // Update email links
    const emailLinks = document.querySelectorAll('a[href^="mailto:"]');
    emailLinks.forEach(link => {
        link.href = `mailto:${BUSINESS_INFO.email}`;
    });
}

// ============================================
// MOBILE MENU TOGGLE
// ============================================

function toggleMobileMenu() {
    const navLinks = document.querySelector('.nav-links');
    if (navLinks) {
        navLinks.style.display = navLinks.style.display === 'flex' ? 'none' : 'flex';
    }
}

// ============================================
// FORMSPREE INTEGRATION INSTRUCTIONS
// ============================================

/*
FORMSPREE SETUP INSTRUCTIONS:

1. SIGN UP FOR FORMSPREE:
   - Go to https://formspree.io
   - Sign up for a free account
   - Verify your email address

2. CREATE A NEW FORM:
   - Click "New Form"
   - Enter a form name (e.g., "MTN Contact Form")
   - Copy your Form ID (it will look like: xjvqjjnz)

3. UPDATE THE FORM ACTION:
   - In this file, replace 'your-form-id-here' with your actual Form ID
   - Example: const FORMSPREE_FORM_ID = 'xjvqjjnz';

4. TEST THE FORM:
   - Submit a test message through your contact page
   - Check your Formspree dashboard for submissions
   - Formspree will send you email notifications

5. UPGRADE FOR PRO FEATURES (Optional):
   - Remove Formspree branding
   - Increase submission limits
   - Advanced spam filtering
   - File uploads

6. BACKEND INTEGRATION (Alternative):
   If you prefer not to use Formspree, you can:
   
   Option A: Use a backend server (Node.js/PHP/Python)
   - Create an API endpoint to handle form submissions
   - Send emails using Nodemailer (Node) or PHPMailer (PHP)
   - Store submissions in a database
   
   Example Node.js endpoint:
   
   app.post('/api/contact', async (req, res) => {
       try {
           const { name, email, phone, message } = req.body;
           
           // 1. Validate input
           // 2. Send email to support team
           // 3. Store in database
           // 4. Send confirmation to user
           
           res.json({ success: true, message: 'Message sent successfully' });
       } catch (error) {
           res.status(500).json({ success: false, message: 'Server error' });
       }
   });

7. SECURITY CONSIDERATIONS:
   - Always validate form data on both frontend and backend
   - Implement rate limiting to prevent spam
   - Use HTTPS in production
   - Sanitize all user inputs
   - Consider using reCAPTCHA for spam protection

BUSINESS BENEFITS OF A GOOD CONTACT PAGE:

1. REDUCE CHARGEBACKS:
   - Quick support = fewer frustrated customers
   - Clear communication builds trust
   - Professional image increases credibility

2. BUILD TRUST FOR PAYSTACK PAYMENTS:
   - Customers feel secure knowing support is available
   - Transparent processes reduce payment anxiety
   - Quick issue resolution prevents payment disputes

3. CONVERT ANGRY USERS INTO LOYAL CUSTOMERS:
   - Fast response times show you care
   - Effective problem-solving creates positive experiences
   - Professional handling of issues builds brand loyalty

4. GATHER VALUABLE FEEDBACK:
   - Identify common issues to improve service
   - Understand customer needs better
   - Build a database of customer interactions
*/

// ============================================
// EXPORT FUNCTIONS (For Development)
// ============================================

// Make functions available for testing in console
window.ContactForm = {
    validateName,
    validatePhone,
    validateEmail,
    validateIssueType,
    validateMessage,
    resetForm,
    generateReferenceId,
    submitForm: handleFormSubmit
};

console.log('Contact form functions available in window.ContactForm');