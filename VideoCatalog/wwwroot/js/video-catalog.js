// Global variables
let currentVideo = null;
let hoverTimeout = null;
let userHasInteracted = false;


document.addEventListener('DOMContentLoaded', function() {
    initializeApp();
});

function initializeApp() {
    // Set up event listeners
    setupEventListeners();
    
    // Set up user interaction detection
    setupUserInteractionDetection();
    
    // Load initial catalog
    loadCatalog();
}

function setupUserInteractionDetection() {
    // Automatically enable video playback on page load
    userHasInteracted = true;
    
    // Listen for any user interaction to enable autoplay
    document.addEventListener('click', () => {
        if (!userHasInteracted) {
            userHasInteracted = true;
            // Try to play current video if one is selected
            if (currentVideo) {
                const mainPlayer = document.getElementById('mainVideoPlayer');
                if (mainPlayer) {
                    mainPlayer.play().catch(error => {
                        console.error('Error playing video after user interaction:', error);
                    });
                }
            }
        }
    });
    
    document.addEventListener('keydown', () => {
        if (!userHasInteracted) {
            userHasInteracted = true;
            // Try to play current video if one is selected
            if (currentVideo) {
                const mainPlayer = document.getElementById('mainVideoPlayer');
                if (mainPlayer) {
                    mainPlayer.play().catch(error => {
                        console.error('Error playing video after user interaction:', error);
                    });
                }
            }
        }
    });
}

function enableVideoPlayback() {
    userHasInteracted = true;
    document.getElementById('enableVideos').style.display = 'none';
    
    // Try to play current video if one is selected
    if (currentVideo) {
        const mainPlayer = document.getElementById('mainVideoPlayer');
        if (mainPlayer) {
            mainPlayer.play().catch(error => {
                console.error('Error playing video after button click:', error);
            });
        }
    }
}

function setupEventListeners() {
    // Upload form submission
    const uploadForm = document.getElementById('uploadForms');
    if (uploadForm) {
        uploadForm.addEventListener('submit', handleUpload);
    }
    
    // File selection change
    const videoFiles = document.getElementById('videoFiles');
    //if (videoFiles) {
    //    videoFiles.addEventListener('change', updateFileStatus);
    //}
    
    // Tab change event
    const catalogTab = document.getElementById('catalog-tab');
    if (catalogTab) {
        catalogTab.addEventListener('click', loadCatalog);
    }
    
    // Stop video when switching to upload tab
    const uploadTab = document.getElementById('upload-tab');
    if (uploadTab) {
        uploadTab.addEventListener('click', stopVideo);
    }
    
    // Stop video when leaving catalog tab
    if (catalogTab) {
        catalogTab.addEventListener('blur', stopVideo);
    }
}

function updateFileStatus() {
    // Commented out to disable file selection status messages
    /*
    const files = document.getElementById('videoFiles').files;
    const uploadStatus = document.getElementById('uploadStatus');
    
    if (!uploadStatus) return;
    
    if (files.length === 0) {
        uploadStatus.innerHTML = `
            <div class="alert alert-warning alert-dismissible fade show" role="alert">
                <i class="fas fa-exclamation-triangle me-2"></i>
                No files selected. Please choose MP4 files to upload.
                <button type="button" class="btn-close" data-bs-dismiss="alert" aria-label="Close"></button>
            </div>
        `;
    } else if (files.length === 1) {
        uploadStatus.innerHTML = `
            <div class="alert alert-success alert-dismissible fade show" role="alert">
                <i class="fas fa-check-circle me-2"></i>
                <strong>1 file selected:</strong> ${files[0].name}
                <button type="button" class="btn-close" data-bs-dismiss="alert" aria-label="Close"></button>
            </div>
        `;
    } else {
        uploadStatus.innerHTML = `
            <div class="alert alert-success alert-dismissible fade show" role="alert">
                <i class="fas fa-check-circle me-2"></i>
                <strong>${files.length} files selected</strong> for upload
                <button type="button" class="btn-close" data-bs-dismiss="alert" aria-label="Close"></button>
            </div>
        `;
    }
    */
}

function stopVideo() {
    const mainPlayer = document.getElementById('mainVideoPlayer');
    if (mainPlayer) {
        mainPlayer.pause();
        mainPlayer.currentTime = 0;
        currentVideo = null;
    }
    
    // Clear any pending hover timeout
    if (hoverTimeout) {
        clearTimeout(hoverTimeout);
        hoverTimeout = null;
    }
}

async function handleUpload(e) {
    e.preventDefault();
    
    const form = e.target;
    const files = document.getElementById('videoFiles').files;
    const uploadBtn = document.getElementById('uploadBtn');
    const uploadSpinner = document.getElementById('uploadSpinner');
    const uploadStatus = document.getElementById('uploadStatus');
    
    if (files.length === 0) {
        showStatus('Please select at least one file.', 'danger');
        return;
    }
    
    // Validate files
    for (let file of files) {
        if (!file.name.toLowerCase().endsWith('.mp4')) {
            showStatus(`File "${file.name}" is not an MP4 file.`, 'danger');
            return;
        }
    }
    
    // Prepare form data
    const formData = new FormData();
    for (let file of files) {
        formData.append('files', file);
    }
    
    // Show loading state
    uploadBtn.disabled = true;
    uploadSpinner.classList.remove('d-none');
    uploadStatus.innerHTML = '';
    
    try {
        const response = await fetch('/api/upload', {
            method: 'POST',
            body: formData
        });
        
        // Handle different response status codes
        if (response.status === 413) {
            showStatus('File size too large. Maximum allowed size is 200MB.', 'danger');
            return;
        }
        
        if (!response.ok) {
            showStatus(`Upload failed with status: ${response.status}`, 'danger');
            return;
        }
        
        const result = await response.json();
        
       // showStatus(`Successfully uploaded ${result.uploadedFiles.length} file(s)!`, 'success');
        document.getElementById('uploadForms').reset();
        
        // Switch to catalog tab and refresh
        setTimeout(() => {
            document.getElementById('catalog-tab').click();
            loadCatalog();
        }, 1500);
        
    } catch (error) {
        // Handle connection reset and other network errors as file size issues
        if (error.message.includes('Failed to fetch') || error.message.includes('NetworkError') || error.message.includes('ERR_CONNECTION_RESET')) {
            showStatus('File size too large. Maximum allowed size is 200MB.', 'danger');
        } else {
            showStatus('Network error occurred during upload.', 'danger');
        }
    } finally {
        uploadBtn.disabled = false;
        uploadSpinner.classList.add('d-none');
    }
}

function showStatus(message, type) {
    const uploadStatus = document.getElementById('uploadStatus');
    uploadStatus.innerHTML = `<div class="alert alert-${type} alert-dismissible fade show" role="alert">
        ${message}
        <button type="button" class="btn-close" data-bs-dismiss="alert" aria-label="Close"></button>
    </div>`;
}

async function loadCatalog() {
    console.log('loadCatalog() called'); // Debug log
    const catalogContent = document.getElementById('catalogContent');
    const videoCatalogCard = document.querySelector('.video-catalog-card');
    
    console.log('catalogContent:', catalogContent); // Debug log
    console.log('videoCatalogCard:', videoCatalogCard); // Debug log
    try {
        catalogContent.innerHTML = `
            <div class="text-center">
                <div class="spinner-border" role="status">
                    <span class="visually-hidden">Loading...</span>
                </div>
                <p class="mt-2">Loading videos...</p>
            </div>
        `;
        // Hide video player while loading
        videoCatalogCard.classList.add('hidden');
        // Calling API for fetching videos
        console.log('Fetching videos from videos....#######'); 
        const response = await fetch('/api/videos');
        console.log('Response status:', response.status); 
        const videos = await response.json();
        if (videos.length === 0) {
        
            catalogContent.innerHTML = `
                <div class="text-center text-muted">
                    <h5>This catalog is empty. Use the upload form to add videos</h5>
                </div>
            `;
            videoCatalogCard.classList.add('hidden');
        } else {
            const table = createVideoTable(videos);
            catalogContent.innerHTML = table;
            videoCatalogCard.classList.remove('hidden');
            
            // Set up event listeners after HTML is inserted into DOM
            setTimeout(() => {
                setupVideoRowEvents();
            }, 100);
        }
    } catch (error) {
        catalogContent.innerHTML = `
            <div class="text-center text-muted">
                <h5>Error loading video catalog. Please try again.</h5>
            </div>
        `;
        videoCatalogCard.classList.add('hidden');
    }
}

function createVideoTable(videos) {
    let tableHtml = `
        <div class="table-responsive">
            <table class="table table-hover">
                <thead class="table-dark">
                    <tr>
                        <th>Video Filename</th>
                        <th>File Size</th>
                    </tr>
                </thead>
                <tbody>
    `;
    
    videos.forEach(video => {
        tableHtml += `
            <tr class="video-row" data-filename="${video.fileName}">
                <td>${video.fileName}</td>
                <td>${video.fileSizeFormatted}</td>
            </tr>
        `;
    });
    
    tableHtml += `
                </tbody>
            </table>
        </div>
    `;
    
    return tableHtml;
}

function setupVideoRowEvents() {
    const videoRows = document.querySelectorAll('.video-row');
    
    videoRows.forEach(row => {
        // Remove any existing event listeners to prevent duplicates
        row.removeEventListener('mouseenter', handleMouseEnter);
        row.removeEventListener('mouseleave', handleMouseLeave);
        
        // Add new event listeners
        row.addEventListener('mouseenter', handleMouseEnter);
        row.addEventListener('mouseleave', handleMouseLeave);
    });
}

function handleMouseEnter() {
    const filename = this.getAttribute('data-filename');
    
    // Clear any existing timeout
    if (hoverTimeout) {
        clearTimeout(hoverTimeout);
    }
    
    // Set a delay to prevent rapid switching
    hoverTimeout = setTimeout(() => {
        playVideo(filename);
    }, 300);
}

function handleMouseLeave() {
    // Clear the timeout if mouse leaves before delay
    if (hoverTimeout) {
        clearTimeout(hoverTimeout);
        hoverTimeout = null;
    }
}

function playVideo(filename) {
    const mainPlayer = document.getElementById('mainVideoPlayer');
    const videoSource = mainPlayer.querySelector('source');
    
    if (!mainPlayer || !videoSource) {
        return;
    }
    
    // Ensure video player is visible
    const videoContainer = mainPlayer.closest('.video-catalog-card');
    if (videoContainer && videoContainer.classList.contains('hidden')) {
        videoContainer.classList.remove('hidden');
    }
    
    // Stop current video if playing (but don't reset if it's the same video)
    if (currentVideo && currentVideo !== filename) {
        mainPlayer.pause();
        mainPlayer.currentTime = 0;
    }
    
    // Set new video source
    videoSource.src = `/media/${filename}`;
    mainPlayer.load();
    
    // Play the video immediately
    mainPlayer.play().then(() => {
        currentVideo = filename;
    }).catch(error => {
        // If autoplay is blocked, try to enable it by simulating user interaction
        if (error.name === 'NotAllowedError') {
            userHasInteracted = true;
            document.getElementById('enableVideos').style.display = 'none';
            // Try playing again
            setTimeout(() => {
                mainPlayer.play().then(() => {
                    currentVideo = filename;
                }).catch(retryError => {
                    console.error('Error playing video on retry:', retryError);
                });
            }, 100);
        }
    });
    
    const alert = document.querySelector('.alert-info');
    if (alert) {
        alert.innerHTML = `Now playing: ${filename}`;
    }
}
