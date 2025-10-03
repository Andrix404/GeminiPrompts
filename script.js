// Prompts storage using local backend API
// This app uses a local Node.js/Express server for data storage
// Anyone with the website link can access all shared prompts
let prompts = [];

// DOM Elements
const modal = document.getElementById('submitModal');
const addPromptBtn = document.getElementById('addPromptBtn');
const closeModal = document.getElementById('closeModal');
const promptForm = document.getElementById('promptForm');
const searchInput = document.getElementById('searchInput');
const filterBtns = document.querySelectorAll('.filter-btn');
const gallery = document.getElementById('promptsGallery');
const loading = document.getElementById('loading');

// Initialize the app
async function initializeApp() {
    setupEventListeners();
    await loadPrompts(); // Load prompts from online storage
    updateStats();
    handleSharedPrompt(); // Check for shared prompts in URL
}

// Initialize the app
document.addEventListener('DOMContentLoaded', function() {
    initializeApp();
});

// Event Listeners
function setupEventListeners() {
    // Modal controls
    addPromptBtn.addEventListener('click', openModal);
    closeModal.addEventListener('click', closeModalFunc);
    window.addEventListener('click', function(e) {
        if (e.target === modal) {
            closeModalFunc();
        }
    });

    // Form submission
    promptForm.addEventListener('submit', handleFormSubmission);

    // Search functionality
    searchInput.addEventListener('input', handleSearch);

    // Filter functionality
    filterBtns.forEach(btn => {
        btn.addEventListener('click', handleFilter);
    });

    // Image preview
    document.getElementById('beforeImage').addEventListener('change', function(e) {
        previewImage(e.target, 'beforePreview');
    });

    document.getElementById('afterImage').addEventListener('change', function(e) {
        previewImage(e.target, 'afterPreview');
    });
}

// Modal Functions
function openModal() {
    modal.style.display = 'block';
    document.body.style.overflow = 'hidden';
}

function closeModalFunc() {
    modal.style.display = 'none';
    document.body.style.overflow = 'auto';
    promptForm.reset();
    clearImagePreviews();
}

// Image Preview
function previewImage(input, previewId) {
    const file = input.files[0];
    const preview = document.getElementById(previewId);

    if (file) {
        const reader = new FileReader();
        reader.onload = function(e) {
            preview.innerHTML = `<img src="${e.target.result}" alt="Preview">`;
        };
        reader.readAsDataURL(file);
    }
}

function clearImagePreviews() {
    document.getElementById('beforePreview').innerHTML = '';
    document.getElementById('afterPreview').innerHTML = '';
}

// Form Submission
async function handleFormSubmission(e) {
    e.preventDefault();

    const formData = new FormData(e.target);
    const beforeFile = formData.get('beforeImage');
    const afterFile = formData.get('afterImage');

    // Show loading state
    const submitBtn = document.querySelector('.submit-btn');
    const originalText = submitBtn.textContent;
    submitBtn.textContent = 'Uploading...';
    submitBtn.disabled = true;

    try {
        console.log('Starting form submission...');
        console.log('Before file size:', beforeFile.size, 'After file size:', afterFile.size);

        // Upload images to ImgBB
        console.log('Uploading before image...');
        const beforeImageUrl = await uploadToImgBB(beforeFile);
        console.log('Before image uploaded:', beforeImageUrl);

        console.log('Uploading after image...');
        const afterImageUrl = await uploadToImgBB(afterFile);
        console.log('After image uploaded:', afterImageUrl);

        // Create new prompt object
        const newPrompt = {
            id: Date.now(),
            title: formData.get('title'),
            prompt: formData.get('prompt'),
            category: formData.get('category'),
            beforeImage: beforeImageUrl,
            afterImage: afterImageUrl,
            description: formData.get('description'),
            date: new Date().toISOString().split('T')[0]
        };
        console.log('New prompt object created:', newPrompt);

        // Add to prompts array
        prompts.unshift(newPrompt);

        // Save to online storage only (no localStorage dependency)
        console.log('Saving to online storage...');
        await savePromptsOnline(newPrompt);

        // Reload gallery from GitHub Gist
        console.log('Reloading prompts from GitHub Gist...');
        await loadPromptsFromOnline();

        // Update stats
        updateStats();

        // Close modal
        closeModalFunc();

        // Show success message with share option
        showNotification('Prompt shared successfully! Share your prompt with others.', 'success');

        // Add share functionality
        setTimeout(() => {
            addShareButton(newPrompt);
        }, 1000);

    } catch (error) {
        console.error('Upload failed:', error);
        showNotification(`Failed to upload: ${error.message}`, 'error');
    } finally {
        // Reset button
        submitBtn.textContent = originalText;
        submitBtn.disabled = false;
    }
}

// Upload image to ImgBB (free image hosting)
// Note: This is a demo API key. For production use, get your free API key at https://api.imgbb.com/
async function uploadToImgBB(file) {
    // Validate file size (ImgBB free tier limit is 32MB)
    if (file.size > 32 * 1024 * 1024) {
        throw new Error('Image size too large. Please use images smaller than 32MB.');
    }

    const formData = new FormData();
    formData.append('image', file);

    // Demo API key - replace with your own for production
    // Get your free API key at: https://api.imgbb.com/
    const API_KEY = '9bb0e31cfc15bc6a31a395d340e1b797';

    console.log('Uploading to ImgBB with API key:', API_KEY.substring(0, 8) + '...');

    const response = await fetch(`https://api.imgbb.com/1/upload?key=${API_KEY}`, {
        method: 'POST',
        body: formData
    });

    console.log('ImgBB response status:', response.status);

    if (!response.ok) {
        const errorText = await response.text();
        console.error('ImgBB error response:', errorText);
        throw new Error(`Upload failed: ${response.status} ${response.statusText} - ${errorText}`);
    }

    const data = await response.json();
    console.log('ImgBB response data:', data);

    if (!data.success) {
        console.error('ImgBB API error:', data.error);
        throw new Error(data.error ? data.error.message : 'ImgBB upload failed');
    }

    console.log('Image uploaded successfully:', data.data.url);
    return data.data.url; // Return the image URL
}

// Save prompts using local backend API
async function savePromptsOnline(newPrompt) {
    try {
        console.log('Saving prompt to local server:', newPrompt.title);

        const response = await fetch('/api/prompts', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(newPrompt)
        });

        if (response.ok) {
            const data = await response.json();
            console.log('Server save response:', data);

            if (data.success) {
                console.log('Prompt saved successfully to server');
                showNotification('Prompt shared successfully!', 'success');
            } else {
                throw new Error(data.error || 'Failed to save prompt');
            }
        } else {
            const errorText = await response.text();
            console.error('Server error response:', errorText);

            // If server fails, fall back to localStorage
            console.log('Server failed, using localStorage fallback');
            const dataToSave = {
                prompts: [newPrompt, ...prompts],
                lastUpdated: new Date().toISOString(),
                totalPrompts: prompts.length + 1,
                version: '1.0'
            };

            // Keep only latest 100 prompts
            if (dataToSave.prompts.length > 100) {
                dataToSave.prompts = dataToSave.prompts.slice(0, 100);
            }

            localStorage.setItem('gemini-prompts-fallback', JSON.stringify(dataToSave));
            showNotification('Saved locally. Server unavailable.', 'info');
        }
    } catch (error) {
        console.error('Failed to save to server:', error);

        // Fallback to localStorage
        const dataToSave = {
            prompts: [newPrompt, ...prompts],
            lastUpdated: new Date().toISOString(),
            totalPrompts: prompts.length + 1,
            version: '1.0'
        };

        localStorage.setItem('gemini-prompts-fallback', JSON.stringify(dataToSave));
        showNotification('Saved locally. Server unavailable.', 'info');
    }
}

// Load prompts from local backend API
async function loadPromptsFromOnline() {
    try {
        console.log('Loading prompts from server...');

        const response = await fetch('/api/prompts');

        if (response.ok) {
            const data = await response.json();

            if (data.success && data.prompts) {
                prompts = data.prompts;
                console.log(`Loaded ${prompts.length} prompts from server`);
                return;
            } else {
                throw new Error(data.error || 'Invalid response from server');
            }
        } else {
            const errorText = await response.text();
            console.error('Server error response:', errorText);
            throw new Error(`Server error: ${response.status}`);
        }

    } catch (error) {
        console.error('Failed to load from server:', error);

        // Try to load from localStorage fallback
        const fallbackData = localStorage.getItem('gemini-prompts-fallback');
        if (fallbackData) {
            try {
                const data = JSON.parse(fallbackData);
                if (data.prompts && Array.isArray(data.prompts)) {
                    prompts = data.prompts;
                    console.log(`Loaded ${prompts.length} prompts from local storage fallback`);
                    return;
                }
            } catch (parseError) {
                console.error('Failed to parse fallback data:', parseError);
            }
        }

        // If that fails, start fresh
        console.log('No existing storage found, starting fresh');
        prompts = [];
    }
}

// Load all prompts (online only for hosted website)
async function loadPrompts() {
    // Show loading state
    const galleryContainer = document.querySelector('.gallery-container');
    galleryContainer.innerHTML = `
        <div class="loading-prompts">
            <div class="spinner"></div>
            <p>Loading community prompts...</p>
        </div>
    `;

    // Load from online storage only (no localStorage dependency)
    await loadPromptsFromOnline();

    // Display prompts
    displayPrompts(prompts);

    // Update stats
    updateStats();
}

// Search Functionality
function handleSearch(e) {
    const searchTerm = e.target.value.toLowerCase();
    const filteredPrompts = prompts.filter(prompt =>
        prompt.title.toLowerCase().includes(searchTerm) ||
        prompt.prompt.toLowerCase().includes(searchTerm) ||
        prompt.category.toLowerCase().includes(searchTerm)
    );

    displayPrompts(filteredPrompts);
}

// Filter Functionality
function handleFilter(e) {
    const filter = e.target.dataset.filter;

    // Update active button
    filterBtns.forEach(btn => btn.classList.remove('active'));
    e.target.classList.add('active');

    let filteredPrompts = prompts;

    if (filter !== 'all') {
        filteredPrompts = prompts.filter(prompt => prompt.category === filter);
    }

    displayPrompts(filteredPrompts);
}

// Load and Display Prompts (online only for hosted website)
async function loadPrompts() {
    // Show loading state
    const galleryContainer = document.querySelector('.gallery-container');
    galleryContainer.innerHTML = `
        <div class="loading-prompts">
            <div class="spinner"></div>
            <p>Loading community prompts...</p>
        </div>
    `;

    // Load from online storage only (no localStorage dependency)
    await loadPromptsFromOnline();

    // Display prompts
    displayPrompts(prompts);

    // Update stats
    updateStats();
}

function displayPrompts(promptsToShow) {
    const galleryContainer = document.querySelector('.gallery-container');
    galleryContainer.innerHTML = '';

    if (promptsToShow.length === 0) {
        galleryContainer.innerHTML = `
            <div class="no-prompts">
                <i class="fas fa-search"></i>
                <h3>No prompts found</h3>
                <p>Try adjusting your search or filter criteria</p>
            </div>
        `;
        return;
    }

    promptsToShow.forEach(prompt => {
        const promptCard = createPromptCard(prompt);
        galleryContainer.appendChild(promptCard);
    });
}

function createPromptCard(prompt) {
    const card = document.createElement('div');
    card.className = 'prompt-card';
    card.innerHTML = `
        <div class="prompt-images">
            <img src="${prompt.beforeImage}" alt="Before" onerror="this.src='https://via.placeholder.com/200x200?text=Before'">
            <img src="${prompt.afterImage}" alt="After" onerror="this.src='https://via.placeholder.com/200x200?text=After'">
        </div>
        <div class="prompt-content">
            <div class="prompt-title">${escapeHtml(prompt.title)}</div>
            <div class="prompt-text">${escapeHtml(prompt.prompt)}</div>
            <div class="prompt-meta">
                <span class="prompt-category">${prompt.category}</span>
                <span>${formatDate(prompt.date)}</span>
            </div>
            ${prompt.description ? `<div class="prompt-description">${escapeHtml(prompt.description)}</div>` : ''}
        </div>
    `;

    // Add click handler to show full prompt details
    card.addEventListener('click', () => showPromptDetails(prompt));

    return card;
}

// Show Prompt Details Modal
function showPromptDetails(prompt) {
    const detailModal = document.createElement('div');
    detailModal.className = 'modal';
    detailModal.innerHTML = `
        <div class="modal-content" style="max-width: 800px;">
            <div class="modal-header">
                <h3>${escapeHtml(prompt.title)}</h3>
                <span class="close-modal" onclick="this.closest('.modal').remove()">&times;</span>
            </div>
            <div class="prompt-details" style="padding: 2rem;">
                <div class="prompt-images" style="height: 300px; margin-bottom: 2rem;">
                    <img src="${prompt.beforeImage}" alt="Before" onerror="this.src='https://via.placeholder.com/300x300?text=Before'">
                    <img src="${prompt.afterImage}" alt="After" onerror="this.src='https://via.placeholder.com/300x300?text=After'">
                </div>
                <div class="prompt-text" style="font-size: 1rem; margin-bottom: 1rem;">
                    <strong>Prompt:</strong><br>
                    ${escapeHtml(prompt.prompt)}
                </div>
                ${prompt.description ? `
                    <div class="prompt-description" style="margin-bottom: 1rem;">
                        <strong>Description:</strong><br>
                        ${escapeHtml(prompt.description)}
                    </div>
                ` : ''}
                <div class="prompt-meta">
                    <span class="prompt-category">${prompt.category}</span>
                    <span>Shared on ${formatDate(prompt.date)}</span>
                </div>
            </div>
        </div>
    `;

    // Close modal when clicking outside
    detailModal.addEventListener('click', function(e) {
        if (e.target === detailModal) {
            detailModal.remove();
        }
    });

    document.body.appendChild(detailModal);
    document.body.style.overflow = 'hidden';
}

// Update Statistics
function updateStats() {
    document.getElementById('promptCount').textContent = prompts.length;

    // Count unique contributors (in a real app, this would be user IDs)
    const uniqueContributors = new Set(prompts.map(p => p.id)).size;
    document.getElementById('userCount').textContent = uniqueContributors;
}

// Utility Functions
function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

function formatDate(dateString) {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric'
    });
}

function showNotification(message, type = 'info') {
    const notification = document.createElement('div');
    notification.className = `notification notification-${type}`;
    notification.textContent = message;

    // Define colors based on type and dark theme
    const colors = {
        success: '#03dac6',
        error: '#f04848',
        info: '#bb86fc'
    };

    notification.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        background: ${colors[type] || colors.info};
        color: white;
        padding: 1rem 1.5rem;
        border-radius: 12px;
        box-shadow: 0 4px 20px rgba(0, 0, 0, 0.3);
        z-index: 1002;
        animation: slideInRight 0.3s ease;
        backdrop-filter: blur(10px);
        border: 1px solid rgba(255, 255, 255, 0.1);
        font-weight: 500;
    `;

    document.body.appendChild(notification);

    setTimeout(() => {
        notification.style.animation = 'slideOutRight 0.3s ease';
        setTimeout(() => notification.remove(), 300);
    }, 3000);
}

// Add share button for newly created prompts
function addShareButton(prompt) {
    // Create a temporary share button
    const shareBtn = document.createElement('button');
    shareBtn.innerHTML = '<i class="fas fa-share"></i> Share This Prompt';
    shareBtn.className = 'share-btn';
    shareBtn.style.cssText = `
        background: var(--primary-gradient);
        color: white;
        border: none;
        padding: 0.5rem 1rem;
        border-radius: 8px;
        cursor: pointer;
        font-size: 0.9rem;
        font-weight: 600;
        position: fixed;
        bottom: 20px;
        right: 20px;
        z-index: 1001;
        box-shadow: 0 4px 20px rgba(187, 134, 252, 0.3);
        animation: bounceIn 0.5s ease;
    `;

    shareBtn.addEventListener('click', () => {
        sharePrompt(prompt);
    });

    document.body.appendChild(shareBtn);

    // Remove after 10 seconds
    setTimeout(() => {
        if (shareBtn.parentNode) {
            shareBtn.style.animation = 'slideOutRight 0.3s ease';
            setTimeout(() => shareBtn.remove(), 300);
        }
    }, 10000);
}

// Share prompt functionality
function sharePrompt(prompt) {
    const shareData = {
        title: prompt.title,
        prompt: prompt.prompt,
        beforeImage: prompt.beforeImage,
        afterImage: prompt.afterImage,
        category: prompt.category,
        description: prompt.description
    };

    // Create shareable JSON data
    const shareJson = JSON.stringify(shareData);
    const base64Data = btoa(shareJson);

    // Create shareable URL with prompt data
    const shareUrl = `${window.location.origin}${window.location.pathname}?shared=${base64Data}`;

    // Copy to clipboard
    if (navigator.clipboard) {
        navigator.clipboard.writeText(shareUrl).then(() => {
            showNotification('Share link copied to clipboard!', 'success');
        }).catch(() => {
            // Fallback for older browsers
            copyToClipboardFallback(shareUrl);
        });
    } else {
        copyToClipboardFallback(shareUrl);
    }
}

// Fallback clipboard function
function copyToClipboardFallback(text) {
    const textArea = document.createElement('textarea');
    textArea.value = text;
    document.body.appendChild(textArea);
    textArea.select();

    try {
        document.execCommand('copy');
        showNotification('Share link copied to clipboard!', 'success');
    } catch (err) {
        showNotification('Could not copy link automatically. Please copy manually.', 'error');
        console.log('Share URL:', text);
    }

    document.body.removeChild(textArea);
}

// Handle shared prompt links
function handleSharedPrompt() {
    const urlParams = new URLSearchParams(window.location.search);
    const sharedData = urlParams.get('shared');

    if (sharedData) {
        try {
            const decodedData = atob(sharedData);
            const promptData = JSON.parse(decodedData);

            // Show shared prompt in a modal
            showSharedPromptModal(promptData);

            // Remove the shared parameter from URL
            const newUrl = window.location.origin + window.location.pathname;
            window.history.replaceState({}, document.title, newUrl);
        } catch (error) {
            console.error('Failed to load shared prompt:', error);
        }
    }
}

// Show shared prompt modal
function showSharedPromptModal(promptData) {
    const modal = document.createElement('div');
    modal.className = 'modal';
    modal.innerHTML = `
        <div class="modal-content" style="max-width: 800px;">
            <div class="modal-header">
                <h3>Shared Prompt: ${escapeHtml(promptData.title)}</h3>
                <span class="close-modal" onclick="this.closest('.modal').remove()">&times;</span>
            </div>
            <div class="prompt-details" style="padding: 2rem;">
                <div class="prompt-images" style="height: 300px; margin-bottom: 2rem;">
                    <img src="${promptData.beforeImage}" alt="Before" onerror="this.src='https://via.placeholder.com/300x300?text=Before'">
                    <img src="${promptData.afterImage}" alt="After" onerror="this.src='https://via.placeholder.com/300x300?text=After'">
                </div>
                <div class="prompt-text" style="font-size: 1rem; margin-bottom: 1rem;">
                    <strong>Prompt:</strong><br>
                    ${escapeHtml(promptData.prompt)}
                </div>
                ${promptData.description ? `
                    <div class="prompt-description" style="margin-bottom: 1rem;">
                        <strong>Description:</strong><br>
                        ${escapeHtml(promptData.description)}
                    </div>
                ` : ''}
                <div class="prompt-meta">
                    <span class="prompt-category">${promptData.category}</span>
                </div>
                <div style="margin-top: 2rem; text-align: center;">
                    <button onclick="importSharedPrompt(${JSON.stringify(promptData).replace(/"/g, '"')})" class="submit-btn">
                        Import This Prompt
                    </button>
                </div>
            </div>
        </div>
    `;

    // Close modal when clicking outside
    modal.addEventListener('click', function(e) {
        if (e.target === modal) {
            modal.remove();
        }
    });

    document.body.appendChild(modal);
    document.body.style.overflow = 'hidden';
}

// Import shared prompt to online collection
async function importSharedPrompt(promptData) {
    // Close the shared prompt modal
    document.querySelector('.modal').remove();
    document.body.style.overflow = 'auto';

    // Add to prompts array
    promptData.id = Date.now();
    promptData.date = new Date().toISOString().split('T')[0];
    prompts.unshift(promptData);

    try {
        // Save to GitHub Gist
        await savePromptsOnline(promptData);

        // Reload gallery from GitHub Gist
        await loadPromptsFromOnline();

        // Update stats
        updateStats();

        showNotification('Prompt imported successfully!', 'success');
    } catch (error) {
        console.error('Failed to import prompt:', error);
        showNotification('Failed to import prompt. Please try again.', 'error');
    }
}

// CSS animations for notifications
const notificationStyles = document.createElement('style');
notificationStyles.textContent = `
    @keyframes slideInRight {
        from { transform: translateX(100%); opacity: 0; }
        to { transform: translateX(0); opacity: 1; }
    }

    @keyframes slideOutRight {
        from { transform: translateX(0); opacity: 1; }
        to { transform: translateX(100%); opacity: 0; }
    }

    .no-prompts {
        grid-column: 1 / -1;
        text-align: center;
        padding: 3rem;
        color: var(--text-secondary);
    }

    .no-prompts i {
        font-size: 3rem;
        margin-bottom: 1rem;
        display: block;
    }

    .share-btn {
        backdrop-filter: blur(10px);
        border: 1px solid rgba(255, 255, 255, 0.1);
    }

    .share-btn:hover {
        transform: translateY(-2px);
        box-shadow: 0 6px 25px rgba(187, 134, 252, 0.4);
    }
`;
document.head.appendChild(notificationStyles);