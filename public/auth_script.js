const authForm = document.getElementById('auth_form');
const formTitle = document.getElementById('form_title');
const submitBtn = document.getElementById('submit_btn');
const switchTextContainer = document.getElementById('switch_text');
const nameFieldGroup = document.getElementById('name_field_group');

let isLoginMode = true;

// 1. Function to switch between Login and Register views
function toggleMode() {
    isLoginMode = !isLoginMode;
    
    if (isLoginMode) {
        formTitle.textContent = "Login to Your Account";
        submitBtn.textContent = "Login";
        nameFieldGroup.style.display = "none";
        switchTextContainer.innerHTML = 'Don\'t have an account? <span id="toggle_auth_mode" class="link_text">Register here</span>';
    } else {
        formTitle.textContent = "Create an Account";
        submitBtn.textContent = "Register";
        nameFieldGroup.style.display = "block";
        switchTextContainer.innerHTML = 'Already have an account? <span id="toggle_auth_mode" class="link_text">Login here</span>';
    }
    
    // Re-attach the click listener to the new link
    document.getElementById('toggle_auth_mode').addEventListener('click', toggleMode);
}

// Attach the initial toggle listener
if (document.getElementById('toggle_auth_mode')) {
    document.getElementById('toggle_auth_mode').addEventListener('click', toggleMode);
}

// 2. Handle the Form Submission
authForm.addEventListener('submit', async function(event) {
    event.preventDefault(); // Prevents the page from refreshing
    
    const email = document.getElementById('email_input').value;
    const password = document.getElementById('password_input').value;
    const role = document.querySelector('input[name="role"]:checked').value;
    
    if (isLoginMode) {
        // --- LOGIN LOGIC ---
        const loginData = { email: email, password: password, role: role };

        try {
            const response = await fetch('/api/login', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(loginData)
            });

            if (response.ok) {
                const data = await response.json();
                localStorage.setItem('portalToken', data.token); // Save the JWT
                alert("Login Successful!");
                
                // Redirect based on role
                if (role === 'student') {
                    window.location.href = 'jobs.html';
                } else {
                    window.location.href = 'index.html';
                }
            } else {
                const errData = await response.json();
                alert("Login failed: " + errData.message);
            }
        } catch (error) {
            alert("Server connection error. Is your Node server running?");
        }

    } else {
        // --- REGISTRATION LOGIC ---
        const fullName = document.getElementById('full_name').value;
        const userData = { fullName: fullName, email: email, password: password, role: role };

        try {
            const response = await fetch('/api/register', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(userData)
            });

            if (response.ok) {
                alert("Registration Successful! You can now log in.");
                toggleMode(); // Automatically flip back to the login screen
                authForm.reset(); // Clear out the typed passwords
            } else {
                const errData = await response.json();
                alert("Registration failed: " + errData.message);
            }
        } catch (error) {
            alert("Server connection error. Is your Node server running?");
        }
    }
});