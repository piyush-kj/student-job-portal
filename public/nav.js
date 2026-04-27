function updateNavigation() {
    const token = localStorage.getItem('portalToken');
    const navLinks = document.querySelector('.nav_links');

    if (token && navLinks) {
        try {
            // Decode the token
            const payload = JSON.parse(atob(token.split('.')[1]));
            const firstName = payload.name.split(' ')[0];

            // Hide the standard Login link
            const loginLink = Array.from(navLinks.querySelectorAll('a')).find(link => link.textContent === 'Login');
            if (loginLink) loginLink.style.display = 'none';

            // Create the interactive dropdown container
            const profileDropdown = document.createElement('div');
            profileDropdown.className = 'profile_dropdown';
            
            // Build the HTML for the dropdown menu
            profileDropdown.innerHTML = `
                <span class="profile_greeting">👋 Hi, ${firstName} ▾</span>
                <div class="dropdown_content">
                    <a href="student_dash.html">My Dashboard</a>
                    <a href="#" id="global_logout">Logout</a>
                </div>
            `;

            // Add it to the navigation bar
            navLinks.appendChild(profileDropdown);

            // Connect the Logout Bug Fix
            document.getElementById('global_logout').addEventListener('click', function(event) {
                event.preventDefault(); // Stop the link from jumping the page
                localStorage.removeItem('portalToken'); // Destroy the secure token
                window.location.href = 'auth.html'; // Kick them back to login
            });

        } catch (error) {
            console.error("Could not decode the secure token.");
            localStorage.removeItem('portalToken'); // Clear bad tokens just in case
        }
    }
}

window.addEventListener('DOMContentLoaded', updateNavigation);