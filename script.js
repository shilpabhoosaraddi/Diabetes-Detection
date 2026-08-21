// File upload handling
const imageUpload = document.getElementById('imageUpload');
const uploadArea = document.getElementById('uploadArea');
const previewContainer = document.getElementById('previewContainer');
const preview = document.getElementById('preview');
const detectBtn = document.getElementById('detectBtn');
const resultContainer = document.getElementById('result');

// Drag and drop functionality
uploadArea.addEventListener('dragover', (e) => {
    e.preventDefault();
    uploadArea.style.borderColor = '#1e40af';
    uploadArea.style.backgroundColor = 'rgba(37, 99, 235, 0.15)';
});

uploadArea.addEventListener('dragleave', () => {
    uploadArea.style.borderColor = '#2563eb';
    uploadArea.style.backgroundColor = 'rgba(37, 99, 235, 0.05)';
});

uploadArea.addEventListener('drop', (e) => {
    e.preventDefault();
    const files = e.dataTransfer.files;
    if (files.length > 0) {
        imageUpload.files = files;
        showPreview();
    }
    uploadArea.style.borderColor = '#2563eb';
    uploadArea.style.backgroundColor = 'rgba(37, 99, 235, 0.05)';
});

// Click to upload
uploadArea.addEventListener('click', () => {
    imageUpload.click();
});

// Handle file selection
imageUpload.addEventListener('change', showPreview);

function showPreview() {
    if (imageUpload.files.length > 0) {
        const file = imageUpload.files[0];
        
        // Validate file type
        if (!file.type.startsWith('image/')) {
            alert('Please select a valid image file');
            return;
        }

        // Validate file size (10MB)
        if (file.size > 10 * 1024 * 1024) {
            alert('File size must be less than 10MB');
            return;
        }

        const reader = new FileReader();
        reader.onload = function(e) {
            preview.src = e.target.result;
            previewContainer.style.display = 'flex';
            uploadArea.style.display = 'none';
            document.querySelector('.upload-button').style.display = 'none';
            document.querySelector('.file-info').style.display = 'none';
            detectBtn.style.display = 'flex';
            resultContainer.innerHTML = '';
            resultContainer.classList.remove('show');
        };
        reader.readAsDataURL(file);
    }
}

function clearImage() {
    imageUpload.value = '';
    previewContainer.style.display = 'none';
    uploadArea.style.display = 'block';
    document.querySelector('.upload-button').style.display = 'block';
    document.querySelector('.file-info').style.display = 'block';
    detectBtn.style.display = 'none';
    resultContainer.innerHTML = '';
    resultContainer.classList.remove('show');
}

function scrollToUpload() {
    const uploadSection = document.getElementById('upload');
    uploadSection.scrollIntoView({ behavior: 'smooth' });
}

function predict() {
    const input = document.getElementById('imageUpload');

    if (!input.files.length) {
        alert('Please upload an image first!');
        return;
    }

    // Show loading state
    detectBtn.disabled = true;
    detectBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Analyzing...';

    const formData = new FormData();
    formData.append('file', input.files[0]);

    fetch('http://127.0.0.1:5000/predict', {
        method: 'POST',
        body: formData
    })
    .then(res => res.json())
    .then(data => {
        displayResult(data);
    })
    .catch(err => {
        resultContainer.innerHTML = `
            <div class="result-container show result-danger">
                <h3><i class="fas fa-exclamation-circle"></i> Error</h3>
                <p>Cannot connect to the analysis server. Please ensure the backend is running (python app.py).</p>
            </div>
        `;
        resultContainer.classList.add('show');
        console.error(err);
    })
    .finally(() => {
        detectBtn.disabled = false;
        detectBtn.innerHTML = '<i class="fas fa-wand-magic-sparkles"></i> Analyze Image';
    });
}

function displayResult(data) {
    let resultHTML = '';

    if (data.error) {
        resultHTML = `
            <div class="result-container show result-danger">
                <h3><i class="fas fa-times-circle"></i> Error</h3>
                <p>${data.error}</p>
            </div>
        `;
    } else {
        const isPredicted = data.prediction === 'DIABETIC';
        const resultClass = isPredicted ? 'result-danger' : 'result-success';
        const icon = isPredicted ? 'fas fa-alert-circle' : 'fas fa-check-circle';
        const status = isPredicted ? 'Diabetic Risk Detected' : 'No Diabetic Risk Detected';
        const message = isPredicted 
            ? 'Please consult with a healthcare professional for further evaluation and medical advice.'
            : 'Your analysis shows no immediate signs of diabetes. Maintain a healthy lifestyle.';

        resultHTML = `
            <div class="result-container show ${resultClass}">
                <h3><i class="${icon}"></i> ${status}</h3>
                <p><strong>Analysis Result:</strong> ${data.prediction}</p>
                <p><strong>Confidence Level:</strong> ${data.confidence}</p>
                <p style="margin-top: 16px; font-style: italic; opacity: 0.9;">${message}</p>
            </div>
        `;
    }

    resultContainer.innerHTML = resultHTML;
    resultContainer.classList.add('show');
}

// Add smooth scrolling for navigation links
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
        e.preventDefault();
        const target = document.querySelector(this.getAttribute('href'));
        if (target) {
            target.scrollIntoView({
                behavior: 'smooth'
            });
        }
    });
});

// Add page load animation
window.addEventListener('load', () => {
    document.body.style.opacity = '0';
    document.body.style.transition = 'opacity 0.5s ease';
    setTimeout(() => {
        document.body.style.opacity = '1';
    }, 10);
});
