const token = localStorage.getItem('portalToken');

if (!token) {
    window.location.href = 'auth.html';
}

async function loadProfile() {
    try {
        const response = await fetch('/api/profile', {
            method: 'GET',
            headers: {
                'Authorization': 'Bearer ' + token
            }
        });

        if (response.ok) {
            const userData = await response.json();
            
            document.getElementById('profile_name').textContent = userData.fullName || "User";
            document.getElementById('profile_email').textContent = userData.email;
            document.getElementById('profile_role').textContent = userData.role.charAt(0).toUpperCase() + userData.role.slice(1);
            
            if (userData.fullName) {
                document.getElementById('avatar_initials').textContent = userData.fullName.charAt(0).toUpperCase();
            }
        } else {
            localStorage.removeItem('portalToken');
            window.location.href = 'auth.html';
        }
    } catch (error) {
        document.getElementById('profile_name').textContent = "Error loading profile";
    }
}

document.getElementById('logout_btn').addEventListener('click', () => {
    localStorage.removeItem('portalToken');
    window.location.href = 'auth.html';
});

window.addEventListener('DOMContentLoaded', loadProfile);

// Handle Resume Upload
const uploadForm = document.getElementById('resume_upload_form');

uploadForm.addEventListener('submit', async (event) => {
    event.preventDefault();
    
    const fileInput = document.getElementById('resume_file');
    const file = fileInput.files[0];
    
    if (!file) return;

    // Use FormData to package the file for transmission
    const formData = new FormData();
    formData.append('resume', file); // 'resume' matches the upload.single('resume') in server.js

    try {
        const response = await fetch('/api/upload-resume', {
            method: 'POST',
            headers: {
                'Authorization': 'Bearer ' + token // Send the JWT, but DO NOT set Content-Type! 
                // The browser automatically sets the correct multipart boundary for files.
            },
            body: formData
        });

        const data = await response.json();

        if (response.ok) {
            alert("Success: " + data.message);
            document.getElementById('resume_status').textContent = "Resume uploaded successfully ✓";
            document.getElementById('resume_status').style.color = "green";
            uploadForm.reset();
        } else {
            alert("Error: " + data.message);
        }
    } catch (error) {
        alert("System error uploading file.");
    }
});