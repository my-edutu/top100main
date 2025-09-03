// Certificate data is loaded from certificates.js
// The certificateFiles array is defined there

// DOM elements - Use safer approach to avoid null references
let searchInput;
let searchResults;

// Function to initialize DOM elements
function initializeSearchElements() {
    searchInput = document.getElementById('searchInput');
    searchResults = document.getElementById('searchResults');
    emailVerificationInput = document.getElementById('emailVerificationInput');
    verifyEmailBtn = document.getElementById('verifyEmailBtn');
    
    console.log('DOM elements initialized:', {
        searchInputFound: !!searchInput,
        searchResultsFound: !!searchResults,
        emailVerificationInputFound: !!emailVerificationInput,
        verifyEmailBtnFound: !!verifyEmailBtn,
        searchInputId: searchInput ? searchInput.id : 'null',
        searchResultsId: searchResults ? searchResults.id : 'null'
    });
    
    return !!(searchInput && searchResults && emailVerificationInput && verifyEmailBtn);
}

// Debounce function to limit search frequency
function debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
        const later = () => {
            clearTimeout(timeout);
            func(...args);
        };
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
    };
}

// Extract name from filename
function extractNameFromFilename(filename) {
    // Remove number prefix (e.g., "1 - ") and .pdf extension
    return filename.replace(/^\d+\s*-\s*/, '').replace(/\.pdf$/i, '').trim();
}

// Search certificates (only if email is verified)
function searchCertificates(query) {
    // Check if email is verified first
    if (!isEmailVerified) {
        console.log('Search blocked: Email not verified');
        displayResults([]);
        return;
    }
    
    console.log('searchCertificates called with query:', query);
    
    if (!query || query.length < 2) {
        displayResults([]);
        return;
    }

    const normalizedQuery = query.toLowerCase().trim();
    console.log('Searching for:', normalizedQuery, 'by verified user:', verifiedEmail);
    console.log('Available certificates:', certificateFiles.length);
    
    const results = certificateFiles.filter(filename => {
        const name = extractNameFromFilename(filename).toLowerCase();
        
        // Check for partial matches in both first name and full name
        const words = normalizedQuery.split(' ');
        return words.every(word => name.includes(word)) || name.includes(normalizedQuery);
    });

    console.log('Search results found:', results.length);
    displayResults(results, query);
}

// Display search results
function displayResults(results, query = '') {
    console.log('displayResults called with:', { resultsCount: results.length, query });
    
    if (results.length === 0 && query.length >= 2) {
        searchResults.innerHTML = `
            <div class="no-results">
                <p>No certificates found for "${query}"</p>
                <p>Please check the spelling and try again.</p>
            </div>
        `;
        console.log('Displayed no results message');
        return;
    }

    if (results.length === 0) {
        searchResults.innerHTML = '';
        console.log('Cleared results container');
        return;
    }

    const resultsHTML = results.map(filename => {
        const name = extractNameFromFilename(filename);
        return `
            <div class="result-item">
                <div class="result-name">${name}</div>
                <button class="download-btn" 
                        onclick="showEmailVerification('${filename}', '${name.replace(/'/g, "\\'")}')">
                    Download
                </button>
            </div>
        `;
    }).join('');

    searchResults.innerHTML = resultsHTML;
    console.log('Results HTML updated with', results.length, 'items');
}

// Email verification system
let authorizedEmails = [];
let isEmailsLoaded = false; // Mark as not loaded so we fetch from file
let isEmailVerified = false;
let verifiedEmail = '';
let emailVerificationInput;
let verifyEmailBtn;

// Load authorized emails from assets/emails.txt
async function loadAuthorizedEmails() {
    if (isEmailsLoaded) {
        console.log(`Using cached emails: ${authorizedEmails.length} authorized emails loaded`);
        return true;
    }
    
    try {
        // Add cache-busting parameter to prevent caching issues
        const cacheBuster = new Date().getTime();
        const response = await fetch(`assets/emails.txt?v=${cacheBuster}`);
        
        console.log('Fetch response status:', response.status);
        console.log('Fetch response ok:', response.ok);
        
        if (!response.ok) {
            throw new Error(`HTTP ${response.status}: ${response.statusText}`);
        }
        
        const emailText = await response.text();
        console.log('Raw email text length:', emailText.length);
        
        const fileEmails = emailText
            .split('\n')
            .map(email => email.trim().toLowerCase())
            .filter(email => email && email.includes('@') && email.includes('.'));
        
        authorizedEmails = fileEmails;
        isEmailsLoaded = true;
        console.log(`Successfully loaded ${authorizedEmails.length} authorized emails from file`);
        return true;
    } catch (error) {
        console.error('Failed to load emails from file:', error.message);
        console.error('Error details:', error);
        
        // Fallback: Use a minimal set of embedded emails as last resort
        authorizedEmails = ['makuvictor30@gmail.com'];
        isEmailsLoaded = true;
        console.warn(`Using fallback embedded emails: ${authorizedEmails.length} emails`);
        return false; // Return false to indicate file loading failed
    }
}

// Show email verification modal
async function showEmailVerification(filename, name) {
    console.log(`Email verification requested for: ${name} (${filename})`);
    
    // Load emails if not already loaded
    const emailsLoaded = await loadAuthorizedEmails();
    if (!emailsLoaded) {
        alert('Unable to load email verification system. Please try again later.');
        return;
    }
    
    // Create modal HTML
    const modalHTML = `
        <div id="emailModal" class="email-modal-overlay" onclick="closeEmailModal(event)">
            <div class="email-modal-content" onclick="event.stopPropagation()">
                <div class="email-modal-header">
                    <h3>What is your email address?</h3>
                    <button class="close-btn" onclick="closeEmailModal()">&times;</button>
                </div>
                <div class="email-modal-body">
                    <p><strong>Certificate:</strong> ${name}</p>
                    <p>Please enter your registered email address to download your certificate:</p>
                    
                    <div class="email-input-group">
                        <input type="email" 
                               id="emailInput" 
                               placeholder="Enter your email address"
                               autocomplete="email"
                               required>
                        <button id="verifyEmailBtn" onclick="verifyEmailAndDownload('${filename}', '${name.replace(/'/g, "\\'")}')">
                            Verify & Download
                        </button>
                    </div>
                    
                    <div id="emailError" class="email-error-message"></div>
                    <div id="emailLoading" class="email-loading" style="display: none;">
                        <div class="loading-spinner"></div>
                        <span>Verifying email...</span>
                    </div>
                </div>
            </div>
        </div>
    `;
    
    // Add modal to page
    document.body.insertAdjacentHTML('beforeend', modalHTML);
    
    // Focus on email input
    setTimeout(() => {
        const emailInput = document.getElementById('emailInput');
        if (emailInput) {
            emailInput.focus();
        }
    }, 100);
    
    // Handle Enter key in email input
    document.getElementById('emailInput').addEventListener('keydown', (e) => {
        if (e.key === 'Enter') {
            e.preventDefault();
            verifyEmailAndDownload(filename, name);
        }
    });
}

// Close email modal
function closeEmailModal(event) {
    const modal = document.getElementById('emailModal');
    if (modal) {
        modal.remove();
    }
}

// Verify email and initiate download
async function verifyEmailAndDownload(filename, name) {
    const emailInput = document.getElementById('emailInput');
    const errorDiv = document.getElementById('emailError');
    const loadingDiv = document.getElementById('emailLoading');
    const verifyBtn = document.getElementById('verifyEmailBtn');
    
    if (!emailInput || !errorDiv || !loadingDiv || !verifyBtn) {
        console.error('Modal elements not found');
        return;
    }
    
    const email = emailInput.value.trim().toLowerCase();
    
    // Clear previous errors
    errorDiv.innerHTML = '';
    errorDiv.style.display = 'none';
    
    // Basic email validation
    if (!email) {
        showEmailError('Please enter your email address');
        return;
    }
    
    if (!isValidEmail(email)) {
        showEmailError('Please enter a valid email address');
        return;
    }
    
    // Show loading
    loadingDiv.style.display = 'flex';
    verifyBtn.disabled = true;
    emailInput.disabled = true;
    
    // Simulate processing delay for better UX
    await new Promise(resolve => setTimeout(resolve, 500));
    
    // Check if email is authorized
    const isAuthorized = authorizedEmails.includes(email);
    
    if (isAuthorized) {
        // Success - start download
        console.log(`Email verified successfully: ${email}`);
        trackDownload(name, email);
        initiateDownload(filename);
        closeEmailModal();
    } else {
        // Hide loading
        loadingDiv.style.display = 'none';
        verifyBtn.disabled = false;
        emailInput.disabled = false;
        
        // Show error
        showEmailError('you are not an awardee, try again next year');
        
        // Focus back on input
        emailInput.focus();
        emailInput.select();
    }
}

// Show email error message
function showEmailError(message) {
    const errorDiv = document.getElementById('emailError');
    if (errorDiv) {
        errorDiv.innerHTML = message;
        errorDiv.style.display = 'block';
    }
}

// Validate email format
function isValidEmail(email) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
}

// Verify email for search functionality (make it globally accessible)
window.verifyEmailForSearch = async function verifyEmailForSearch() {
    const emailInput = document.getElementById('emailVerificationInput');
    const messageDiv = document.getElementById('emailVerificationMessage');
    
    console.log('verifyEmailForSearch called');
    console.log('emailInput:', emailInput);
    console.log('messageDiv:', messageDiv);
    
    if (!emailInput || !messageDiv) {
        console.error('Email verification elements not found');
        alert('Email verification elements not found. Please refresh the page.');
        return;
    }
    
    const email = emailInput.value.trim().toLowerCase();
    
    // Clear previous messages
    messageDiv.innerHTML = '';
    messageDiv.style.display = 'none';
    
    // Basic email validation
    if (!email) {
        showVerificationMessage('Please enter your email address', 'error');
        return;
    }
    
    if (!isValidEmail(email)) {
        showVerificationMessage('Please enter a valid email address', 'error');
        return;
    }
    
    // Show loading message
    showVerificationMessage('Verifying email...', 'loading');
    emailInput.disabled = true;
    verifyEmailBtn.disabled = true;
    
    // Load emails if not already loaded
    const emailsLoaded = await loadAuthorizedEmails();
    if (!emailsLoaded) {
        showVerificationMessage('Unable to load email verification system. Please try again later.', 'error');
        emailInput.disabled = false;
        verifyEmailBtn.disabled = false;
        return;
    }
    
    // Simulate processing delay for better UX
    await new Promise(resolve => setTimeout(resolve, 500));
    
    // Debug logging
    console.log('Checking email:', email);
    console.log('Authorized emails:', authorizedEmails);
    console.log('Email in list?', authorizedEmails.includes(email));
    
    // Check if email is authorized
    const isAuthorized = authorizedEmails.includes(email);
    
    if (isAuthorized) {
        // Success - enable search functionality
        isEmailVerified = true;
        verifiedEmail = email;
        showVerificationMessage('Congratulations! Your email has been verified. You can now search for certificates.', 'success');
        enableSearchFunctionality();
        
        // Focus on search input after a brief delay
        setTimeout(() => {
            if (searchInput) {
                searchInput.focus();
            }
        }, 1000);
    } else {
        // Show error message with exact wording requested
        showVerificationMessage('you are not an awardee, try again next year', 'error');
        emailInput.disabled = false;
        verifyEmailBtn.disabled = false;
        emailInput.focus();
        emailInput.select();
    }
}

// Show verification message
function showVerificationMessage(message, type) {
    const messageDiv = document.getElementById('emailVerificationMessage');
    if (messageDiv) {
        messageDiv.innerHTML = message;
        messageDiv.className = `verification-message ${type}`;
        messageDiv.style.display = 'block';
    }
}

// Disable search functionality
function disableSearchFunctionality() {
    if (searchInput) {
        searchInput.disabled = true;
        searchInput.placeholder = 'Please verify your email first...';
    }
    
    // Hide search wrapper initially
    const searchWrapper = document.getElementById('searchWrapper');
    if (searchWrapper) {
        searchWrapper.style.opacity = '0.5';
        searchWrapper.style.pointerEvents = 'none';
    }
}

// Enable search functionality
function enableSearchFunctionality() {
    if (searchInput) {
        searchInput.disabled = false;
        searchInput.placeholder = 'Enter your full name...';
    }
    
    // Show search wrapper
    const searchWrapper = document.getElementById('searchWrapper');
    if (searchWrapper) {
        searchWrapper.style.opacity = '1';
        searchWrapper.style.pointerEvents = 'auto';
    }
}

// Initiate actual download
function initiateDownload(filename) {
    console.log(`Initiating download for: ${filename}`);
    
    // Create temporary download link
    const link = document.createElement('a');
    link.href = `certificates/${filename}`;
    link.download = filename;
    link.style.display = 'none';
    
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
}

// Track download events (enhanced with email)
function trackDownload(name, email = null) {
    console.log(`Certificate downloaded for: ${name}${email ? ` (${email})` : ''}`);
    // You can add analytics tracking here if needed
    // Example: gtag('event', 'download', { 'event_category': 'certificate', 'event_label': name, 'custom_parameter': email });
}

// Smooth scrolling for navigation links
function initSmoothScrolling() {
    const navLinks = document.querySelectorAll('.nav-link');
    
    navLinks.forEach(link => {
        link.addEventListener('click', function(e) {
            e.preventDefault();
            const targetId = this.getAttribute('href');
            const targetSection = document.querySelector(targetId);
            
            if (targetSection) {
                const headerHeight = document.querySelector('header').offsetHeight;
                const targetPosition = targetSection.offsetTop - headerHeight;
                
                window.scrollTo({
                    top: targetPosition,
                    behavior: 'smooth'
                });
            }
        });
    });
}

// Highlight active navigation link
function updateActiveNavLink() {
    const sections = document.querySelectorAll('.section');
    const navLinks = document.querySelectorAll('.nav-link');
    const headerHeight = document.querySelector('header').offsetHeight;
    
    let current = '';
    sections.forEach(section => {
        const sectionTop = section.offsetTop - headerHeight - 100;
        if (window.pageYOffset >= sectionTop) {
            current = section.getAttribute('id');
        }
    });

    navLinks.forEach(link => {
        link.classList.remove('active');
        if (link.getAttribute('href') === `#${current}`) {
            link.classList.add('active');
        }
    });
}

// Mobile menu toggle (if needed for future enhancement)
function initMobileMenu() {
    // This can be enhanced later for mobile hamburger menu
    // For now, the CSS handles responsive design
}

// Hero background slideshow
function initHeroSlideshow() {
    const heroBackground = document.getElementById('hero-bg');
    
    // Array of hero background images
    const heroImages = [
        'assets/hero/IMG_0780.jpg',
        'assets/hero/IMG_0767.jpg',
        'assets/hero/IMG_0619.jpg',
        'assets/hero/IMG_0614.jpg',
        'assets/hero/IMG_0610.jpg',
        'assets/hero/IMG_0312.jpg',
        'assets/hero/IMG_0312 (1).jpg',
        'assets/hero/IMG_9946.jpg'
    ];
    
    // Preload images for better performance
    function preloadImages() {
        heroImages.forEach(imagePath => {
            const img = new Image();
            img.src = imagePath;
        });
    }
    
    // Start preloading images
    preloadImages();
    
    let currentImageIndex = 0;
    let currentDiv = null;
    let nextDiv = null;
    
    // Function to load background image with error handling
    function loadBackgroundImage(div, imagePath) {
        return new Promise((resolve, reject) => {
            const img = new Image();
            img.onload = () => {
                div.style.backgroundImage = `url(${imagePath})`;
                resolve();
            };
            img.onerror = () => {
                console.warn(`Failed to load hero image: ${imagePath}`);
                reject();
            };
            img.src = imagePath;
        });
    }
    
    // Create two background divs for smooth transition
    function createBackgroundDiv() {
        const div = document.createElement('div');
        div.className = 'hero-background';
        div.style.position = 'absolute';
        div.style.top = '0';
        div.style.left = '0';
        div.style.right = '0';
        div.style.bottom = '0';
        div.style.backgroundSize = 'cover';
        div.style.backgroundPosition = 'center center';
        div.style.backgroundRepeat = 'no-repeat';
        div.style.opacity = '0';
        div.style.transition = 'opacity 1s ease-in-out';
        div.style.zIndex = '-1';
        /* Ensure background never interferes with search elements */
        div.style.pointerEvents = 'none';
        
        // Add dark overlay for better text visibility
        const overlay = document.createElement('div');
        overlay.style.position = 'absolute';
        overlay.style.top = '0';
        overlay.style.left = '0';
        overlay.style.right = '0';
        overlay.style.bottom = '0';
        overlay.style.backgroundColor = 'rgba(0, 0, 0, 0.4)';
        overlay.style.zIndex = '0';
        overlay.style.pointerEvents = 'none';
        div.appendChild(overlay);
        
        // Add responsive background positioning
        const updateBackgroundPosition = () => {
            const viewportRatio = window.innerWidth / window.innerHeight;
            const isMobile = window.innerWidth <= 768;
            const isLandscape = window.innerWidth > window.innerHeight;
            
            if (isMobile) {
                div.style.backgroundAttachment = 'scroll';
                if (isLandscape && window.innerHeight <= 600) {
                    div.style.backgroundPosition = 'center center';
                } else {
                    div.style.backgroundPosition = 'center top';
                }
            } else {
                div.style.backgroundAttachment = window.innerWidth >= 1024 ? 'fixed' : 'scroll';
                div.style.backgroundPosition = 'center center';
            }
        };
        
        // Apply initial positioning
        updateBackgroundPosition();
        
        // Update on resize
        window.addEventListener('resize', updateBackgroundPosition);
        
        return div;
    }
    
    // Initialize first background
    currentDiv = createBackgroundDiv();
    heroBackground.parentNode.insertBefore(currentDiv, heroBackground);
    heroBackground.remove();
    
    // Load first image with error handling
    loadBackgroundImage(currentDiv, heroImages[0])
        .then(() => {
            currentDiv.style.opacity = '1';
        })
        .catch(() => {
            console.warn('Failed to load initial hero image, using fallback');
            // Use fallback gradient background
            currentDiv.style.background = 'linear-gradient(135deg, var(--yellow-primary) 0%, var(--orange-warm) 100%)';
            currentDiv.style.opacity = '1';
        });
    
    // Respect user's motion preferences
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const transitionDuration = prefersReducedMotion ? 300 : 1000;
    const slideInterval = prefersReducedMotion ? 8000 : 4000; // Longer intervals for reduced motion
    
    // Update transition duration for reduced motion
    if (prefersReducedMotion) {
        const style = document.createElement('style');
        style.textContent = '.hero-background { transition: opacity 0.3s ease-in-out !important; }';
        document.head.appendChild(style);
    }
    
    // Change background every 4 seconds (or 8 seconds for reduced motion)
    setInterval(async () => {
        currentImageIndex = (currentImageIndex + 1) % heroImages.length;
        
        // Create next background div
        nextDiv = createBackgroundDiv();
        currentDiv.parentNode.insertBefore(nextDiv, currentDiv.nextSibling);
        
        try {
            // Load the image before showing it
            await loadBackgroundImage(nextDiv, heroImages[currentImageIndex]);
            
            // Fade in new background
            setTimeout(() => {
                nextDiv.style.opacity = '1';
            }, 50);
            
            // Remove old background after transition (using dynamic timing)
            setTimeout(() => {
                if (currentDiv && currentDiv.parentNode) {
                    currentDiv.parentNode.removeChild(currentDiv);
                }
                currentDiv = nextDiv;
            }, transitionDuration + 100);
        } catch (error) {
            // If image fails to load, remove the new div and continue with current
            if (nextDiv && nextDiv.parentNode) {
                nextDiv.parentNode.removeChild(nextDiv);
            }
            // Skip to next image
            currentImageIndex = (currentImageIndex + 1) % heroImages.length;
        }
    }, slideInterval);
}

// Initialize the application
function init() {
    // Initialize hero slideshow
    initHeroSlideshow();
    
    // Initialize and verify search elements exist
    if (!initializeSearchElements()) {
        console.error('Search elements not found - retrying in 500ms');
        setTimeout(() => {
            if (!initializeSearchElements()) {
                console.error('Failed to initialize search elements after retry');
                return;
            }
            setupEmailVerificationAndSearch();
        }, 500);
        return;
    }
    
    setupEmailVerificationAndSearch();
}

// Setup email verification and search functionality
function setupEmailVerificationAndSearch() {
    console.log('Setting up email verification and search elements');
    
    // Check if certificate data is loaded
    if (typeof certificateFiles === 'undefined' || !Array.isArray(certificateFiles)) {
        console.error('Certificate files not loaded or invalid:', typeof certificateFiles);
        return;
    }
    
    console.log('Certificate files loaded:', certificateFiles.length, 'certificates available');
    
    // Load authorized emails
    loadAuthorizedEmails();
    
    // Initially disable search functionality
    disableSearchFunctionality();
    
    // Setup email verification event listeners
    verifyEmailBtn.addEventListener('click', verifyEmailForSearch);
    
    // Handle Enter key in email verification input
    emailVerificationInput.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') {
            e.preventDefault();
            verifyEmailForSearch();
        }
    });
    
    // Add event listener for search input with debouncing (only when enabled)
    searchInput.addEventListener('input', (e) => {
        if (isEmailVerified) {
            searchListener(e);
        }
    });
    
    // Add keyup event as backup (only when enabled)
    searchInput.addEventListener('keyup', (e) => {
        if (isEmailVerified) {
            console.log('Keyup detected:', e.target.value);
            searchListener(e);
        }
    });
    
    // Handle Enter key for search (auto-download if single result)
    searchInput.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' && isEmailVerified) {
            e.preventDefault();
            const results = searchResults.querySelectorAll('.download-btn');
            if (results.length === 1) {
                results[0].click(); // Auto-download if only one result
            }
        }
    });
    
    console.log('Email verification and search setup completed');
    
    // Continue with other initializations
    continueInit();
}

function continueInit() {
    // Initialize smooth scrolling
    initSmoothScrolling();

    // Update active nav link on scroll
    window.addEventListener('scroll', updateActiveNavLink);

    // Focus email input initially
    setTimeout(() => {
        if (emailVerificationInput) {
            emailVerificationInput.focus();
        }
    }, 500);

    console.log('Certificate Finder with Email Verification initialized successfully');
}

// Add active state styles for navigation
const style = document.createElement('style');
style.textContent = `
    .nav-link.active {
        color: #3b82f6 !important;
        font-weight: 600;
    }
`;
document.head.appendChild(style);

// Initialize when DOM is loaded
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
} else {
    init();
}

// Email verification system ready confirmation
setTimeout(() => {
    console.log('Email verification system initialized');
    if (emailVerificationInput && verifyEmailBtn) {
        console.log('Email verification ready - user must verify before searching');
    } else {
        console.error('Email verification elements not found');
    }
}, 1000);

// Search event listener function for reuse
function searchListener(e) {
    console.log('Search listener triggered:', e.target.value);
    const debouncedSearch = debounce(searchCertificates, 300);
    debouncedSearch(e.target.value);
}