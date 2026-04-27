let allJobs = [];
const jobContainer = document.getElementById('job_results_container');
const filterForm = document.getElementById('filter_form');

// 1. Fetch and Load Jobs from Server
async function loadJobs() {
    try {
        const response = await fetch('/api/jobs');
        allJobs = await response.json();
        renderJobs(allJobs);
    } catch (error) {
        if(jobContainer) jobContainer.innerHTML = '<p>System error loading jobs.</p>';
    }
}

// 2. Fetch and Load Tech News
async function loadTechNews() {
    const newsContainer = document.getElementById('news_container');
    if (!newsContainer) return;

    try {
        const response = await fetch('https://jsonplaceholder.typicode.com/posts?_limit=3');
        const newsData = await response.json();
        
        newsContainer.innerHTML = '';
        newsData.forEach(article => {
            const newsItem = document.createElement('div');
            newsItem.className = 'news_item';
            
            const title = document.createElement('h4');
            title.textContent = article.title.substring(0, 30) + "...";
            
            const link = document.createElement('a');
            link.href = "#";
            link.className = 'link_text';
            link.textContent = "Read more";
            
            newsItem.appendChild(title);
            newsItem.appendChild(link);
            newsContainer.appendChild(newsItem);
        });
    } catch (error) {
        newsContainer.innerHTML = '<p>News unavailable.</p>';
    }
}

// 3. Handle Applying for a Job
async function applyForJob(jobId) {
    const token = localStorage.getItem('portalToken');
    
    if (!token) {
        alert("You must be logged in to apply for jobs!");
        window.location.href = 'auth.html';
        return;
    }

    try {
        const response = await fetch('/api/apply', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': 'Bearer ' + token
            },
            body: JSON.stringify({ jobId: jobId })
        });

        const data = await response.json();
        
        if (response.ok) {
            alert(data.message); 
        } else {
            alert(data.message); 
        }
    } catch (error) {
        alert("System error. Please try again later.");
    }
}

// 4. Render Jobs to the Screen
function renderJobs(jobsArray) {
    if (!jobContainer) return;
    jobContainer.innerHTML = '';
    
    if (jobsArray.length === 0) {
        jobContainer.innerHTML = '<p>No jobs found matching your criteria.</p>';
        return;
    }

    jobsArray.forEach(job => {
        const jobCard = document.createElement('div');
        jobCard.className = 'box2 job_card';
        
        const titleElement = document.createElement('h3');
        titleElement.textContent = job.title;
        
        const companyElement = document.createElement('p');
        companyElement.textContent = job.company + " - " + job.location + " (" + job.type + ")";
        
        const skillsElement = document.createElement('p');
        skillsElement.textContent = "Skills required: " + job.skills.join(', ');
        
        const applyBtn = document.createElement('button');
        applyBtn.className = 'btn_secondary apply_btn';
        applyBtn.textContent = 'Apply Now';
        applyBtn.onclick = () => applyForJob(job.id); // This connects the button!
        
        jobCard.appendChild(titleElement);
        jobCard.appendChild(companyElement);
        jobCard.appendChild(skillsElement);
        jobCard.appendChild(applyBtn);
        
        jobContainer.appendChild(jobCard);
    });
}

// 5. Handle the Search Filters
function handleFilter(event) {
    event.preventDefault();
    
    const keyword = document.getElementById('search_keyword').value.toLowerCase();
    const locationVal = document.getElementById('location_select').value;
    const typeVal = document.getElementById('type_select').value;
    
    const filteredJobs = allJobs.filter(job => {
        const matchKeyword = job.title.toLowerCase().includes(keyword) || 
                             job.skills.join(' ').toLowerCase().includes(keyword);
        const matchLocation = locationVal === 'all' || job.location === locationVal;
        const matchType = typeVal === 'all' || job.type === typeVal;
        
        return matchKeyword && matchLocation && matchType;
    });
    
    renderJobs(filteredJobs);
}

// 6. Connect the Events when the page loads
if (filterForm) {
    filterForm.addEventListener('submit', handleFilter);
}

window.addEventListener('DOMContentLoaded', () => {
    loadJobs();
    loadTechNews();
});