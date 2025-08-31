// Community Notice Board JavaScript
// Data Storage and Management

class CommunityBoard {
    constructor() {
        this.posts = this.loadPosts();
        this.currentFilter = 'all';
        this.searchTerm = '';
        this.init();
    }

    // Initialize the application
    init() {
        this.displayPosts();
        this.setupEventListeners();
        
        // Load sample data if no posts exist
        if (this.posts.length === 0) {
            this.loadSampleData();
        }
    }

    // Setup event listeners
    setupEventListeners() {
        // Close modal when clicking outside
        window.onclick = (event) => {
            const modal = document.getElementById('postModal');
            if (event.target === modal) {
                this.hidePostModal();
            }
        };

        // Keyboard navigation
        document.addEventListener('keydown', (event) => {
            if (event.key === 'Escape') {
                this.hidePostModal();
            }
        });
    }

    // Load posts from localStorage
    loadPosts() {
        try {
            const posts = localStorage.getItem('communityPosts');
            return posts ? JSON.parse(posts) : [];
        } catch (error) {
            console.error('Error loading posts:', error);
            return [];
        }
    }

    // Save posts to localStorage
    savePosts() {
        try {
            localStorage.setItem('communityPosts', JSON.stringify(this.posts));
        } catch (error) {
            console.error('Error saving posts:', error);
            this.showNotification('Error saving post. Please try again.', 'error');
        }
    }

    // Load sample data for demonstration
    loadSampleData() {
        const samplePosts = [
            {
                id: this.generateId(),
                title: 'Society AGM - Important Notice',
                description: 'Annual General Meeting scheduled for next Sunday at 10 AM in the community hall. All residents are requested to attend.',
                category: 'announcements',
                contact: 'secretary@sanvardhini.com',
                posterName: 'Society Secretary',
                timestamp: new Date().getTime() - 86400000, // 1 day ago
                approved: true
            },
            {
                id: this.generateId(),
                title: 'Diwali Celebration Planning',
                description: 'Join us for planning the annual Diwali celebration. We need volunteers for decoration, food, and entertainment committees.',
                category: 'events',
                contact: '9876543210',
                posterName: 'Cultural Committee',
                timestamp: new Date().getTime() - 172800000, // 2 days ago
                approved: true
            },
            {
                id: this.generateId(),
                title: 'Home Tutoring Services',
                description: 'Experienced teacher offering home tutoring for classes 6-12. Math, Science, and English. Contact for more details.',
                category: 'services',
                contact: '8765432109',
                posterName: 'Priya Sharma',
                timestamp: new Date().getTime() - 259200000, // 3 days ago
                approved: true
            }
        ];

        this.posts = samplePosts;
        this.savePosts();
        this.displayPosts();
    }

    // Generate unique ID for posts
    generateId() {
        return Date.now().toString(36) + Math.random().toString(36).substr(2);
    }

    // Create new post
    createPost(postData) {
        // Validate input
        if (!this.validatePost(postData)) {
            return false;
        }

        // Sanitize input
        const sanitizedPost = this.sanitizePost(postData);

        const newPost = {
            id: this.generateId(),
            ...sanitizedPost,
            timestamp: new Date().getTime(),
            approved: true // Auto-approve for now, can be changed for moderation
        };

        this.posts.unshift(newPost);
        this.savePosts();
        this.displayPosts();
        this.showNotification('Post created successfully!', 'success');
        return true;
    }

    // Validate post data
    validatePost(postData) {
        const { title, description, category, posterName } = postData;

        if (!title || title.trim().length < 3) {
            this.showNotification('Title must be at least 3 characters long.', 'error');
            return false;
        }

        if (!description || description.trim().length < 10) {
            this.showNotification('Description must be at least 10 characters long.', 'error');
            return false;
        }

        if (!category) {
            this.showNotification('Please select a category.', 'error');
            return false;
        }

        if (!posterName || posterName.trim().length < 2) {
            this.showNotification('Please enter your name.', 'error');
            return false;
        }

        return true;
    }

    // Sanitize post data to prevent XSS
    sanitizePost(postData) {
        const sanitize = (str) => {
            const div = document.createElement('div');
            div.textContent = str;
            return div.innerHTML;
        };

        return {
            title: sanitize(postData.title.trim()),
            description: sanitize(postData.description.trim()),
            category: postData.category,
            contact: postData.contact ? sanitize(postData.contact.trim()) : '',
            posterName: sanitize(postData.posterName.trim())
        };
    }

    // Delete post
    deletePost(postId) {
        if (confirm('Are you sure you want to delete this post?')) {
            this.posts = this.posts.filter(post => post.id !== postId);
            this.savePosts();
            this.displayPosts();
            this.showNotification('Post deleted successfully!', 'success');
        }
    }

    // Display posts
    displayPosts() {
        const container = document.getElementById('postsContainer');
        const noPostsMessage = document.getElementById('noPostsMessage');

        if (!container) return;

        const filteredPosts = this.getFilteredPosts();

        if (filteredPosts.length === 0) {
            container.style.display = 'none';
            noPostsMessage.style.display = 'block';
            return;
        }

        container.style.display = 'grid';
        noPostsMessage.style.display = 'none';

        container.innerHTML = filteredPosts.map(post => this.createPostHTML(post)).join('');
    }

    // Get filtered posts based on category and search
    getFilteredPosts() {
        return this.posts
            .filter(post => post.approved)
            .filter(post => {
                // Category filter
                if (this.currentFilter !== 'all' && post.category !== this.currentFilter) {
                    return false;
                }

                // Search filter
                if (this.searchTerm) {
                    const searchLower = this.searchTerm.toLowerCase();
                    return (
                        post.title.toLowerCase().includes(searchLower) ||
                        post.description.toLowerCase().includes(searchLower) ||
                        post.posterName.toLowerCase().includes(searchLower)
                    );
                }

                return true;
            })
            .sort((a, b) => b.timestamp - a.timestamp);
    }

    // Create HTML for a single post
    createPostHTML(post) {
        const categoryIcons = {
            'announcements': 'fas fa-megaphone',
            'events': 'fas fa-calendar-alt',
            'marketplace': 'fas fa-shopping-cart',
            'services': 'fas fa-wrench',
            'lost-found': 'fas fa-search-location'
        };

        const categoryNames = {
            'announcements': 'Announcements',
            'events': 'Events',
            'marketplace': 'Marketplace',
            'services': 'Services',
            'lost-found': 'Lost & Found'
        };

        const formattedDate = this.formatDate(post.timestamp);
        const categoryIcon = categoryIcons[post.category] || 'fas fa-tag';
        const categoryName = categoryNames[post.category] || post.category;

        return `
            <div class="post-card" data-category="${post.category}">
                <div class="post-header">
                    <span class="post-category">
                        <i class="${categoryIcon}"></i>
                        ${categoryName}
                    </span>
                    <span class="post-date">${formattedDate}</span>
                </div>
                
                <h3 class="post-title">${post.title}</h3>
                <p class="post-description">${post.description}</p>
                
                <div class="post-footer">
                    <div class="post-info">
                        <div><strong>Posted by:</strong> ${post.posterName}</div>
                        ${post.contact ? `
                            <div class="post-contact">
                                <i class="fas fa-phone"></i>
                                ${post.contact}
                            </div>
                        ` : ''}
                    </div>
                    <div class="post-actions">
                        <button onclick="communityBoard.deletePost('${post.id}')" 
                                title="Delete post" 
                                aria-label="Delete post">
                            <i class="fas fa-trash"></i>
                        </button>
                    </div>
                </div>
            </div>
        `;
    }

    // Format timestamp to readable date
    formatDate(timestamp) {
        const date = new Date(timestamp);
        const now = new Date();
        const diffTime = Math.abs(now - date);
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

        if (diffDays === 1) {
            return 'Today';
        } else if (diffDays === 2) {
            return 'Yesterday';
        } else if (diffDays <= 7) {
            return `${diffDays - 1} days ago`;
        } else {
            return date.toLocaleDateString('en-IN', {
                year: 'numeric',
                month: 'short',
                day: 'numeric'
            });
        }
    }

    // Filter posts by category
    filterByCategory(category) {
        this.currentFilter = category;
        
        // Update active category button
        document.querySelectorAll('.category-btn').forEach(btn => {
            btn.classList.remove('active');
        });
        document.querySelector(`[data-category="${category}"]`).classList.add('active');
        
        this.displayPosts();
    }

    // Filter posts by search term
    filterPosts() {
        const searchInput = document.getElementById('searchInput');
        this.searchTerm = searchInput.value.trim();
        this.displayPosts();
    }

    // Show notification
    showNotification(message, type = 'info') {
        // Remove existing notifications
        const existingNotifications = document.querySelectorAll('.notification');
        existingNotifications.forEach(notification => notification.remove());

        // Create notification element
        const notification = document.createElement('div');
        notification.className = `notification notification-${type}`;
        notification.innerHTML = `
            <div class="notification-content">
                <i class="fas ${type === 'success' ? 'fa-check-circle' : type === 'error' ? 'fa-exclamation-circle' : 'fa-info-circle'}"></i>
                <span>${message}</span>
                <button onclick="this.parentElement.parentElement.remove()" class="notification-close">
                    <i class="fas fa-times"></i>
                </button>
            </div>
        `;

        // Add styles
        notification.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            background: ${type === 'success' ? '#27ae60' : type === 'error' ? '#e74c3c' : '#3498db'};
            color: white;
            padding: 1rem;
            border-radius: 8px;
            box-shadow: 0 4px 12px rgba(0,0,0,0.15);
            z-index: 1001;
            max-width: 400px;
            animation: slideInRight 0.3s ease;
        `;

        document.body.appendChild(notification);

        // Auto remove after 5 seconds
        setTimeout(() => {
            if (notification.parentElement) {
                notification.remove();
            }
        }, 5000);
    }

    // Show post modal
    showPostModal() {
        const modal = document.getElementById('postModal');
        modal.style.display = 'block';
        document.body.style.overflow = 'hidden';
        
        // Focus on first input
        setTimeout(() => {
            document.getElementById('postTitle').focus();
        }, 100);
    }

    // Hide post modal
    hidePostModal() {
        const modal = document.getElementById('postModal');
        modal.style.display = 'none';
        document.body.style.overflow = 'auto';
        
        // Reset form
        document.getElementById('postForm').reset();
    }

    // Submit post form
    submitPost(event) {
        event.preventDefault();

        const formData = {
            title: document.getElementById('postTitle').value,
            description: document.getElementById('postDescription').value,
            category: document.getElementById('postCategory').value,
            contact: document.getElementById('postContact').value,
            posterName: document.getElementById('posterName').value
        };

        if (this.createPost(formData)) {
            this.hidePostModal();
        }
    }
}

// Global functions for HTML onclick handlers
let communityBoard;

function showPostModal() {
    communityBoard.showPostModal();
}

function hidePostModal() {
    communityBoard.hidePostModal();
}

function submitPost(event) {
    communityBoard.submitPost(event);
}

function filterByCategory(category) {
    communityBoard.filterByCategory(category);
}

function filterPosts() {
    communityBoard.filterPosts();
}

// Add notification styles to head
const notificationStyles = `
    <style>
        @keyframes slideInRight {
            from {
                transform: translateX(100%);
                opacity: 0;
            }
            to {
                transform: translateX(0);
                opacity: 1;
            }
        }
        
        .notification-content {
            display: flex;
            align-items: center;
            gap: 0.5rem;
        }
        
        .notification-close {
            background: none;
            border: none;
            color: white;
            cursor: pointer;
            margin-left: auto;
            padding: 0.25rem;
            border-radius: 4px;
            opacity: 0.8;
            transition: opacity 0.3s ease;
        }
        
        .notification-close:hover {
            opacity: 1;
        }
    </style>
`;

// Initialize the application when DOM is loaded
document.addEventListener('DOMContentLoaded', function() {
    // Add notification styles
    document.head.insertAdjacentHTML('beforeend', notificationStyles);
    
    // Initialize community board
    communityBoard = new CommunityBoard();
    
    // Add service worker for offline functionality (optional)
    if ('serviceWorker' in navigator) {
        navigator.serviceWorker.register('/sw.js').catch(function(error) {
            console.log('ServiceWorker registration failed: ', error);
        });
    }
});

// Export for potential module use
if (typeof module !== 'undefined' && module.exports) {
    module.exports = { CommunityBoard };
}
