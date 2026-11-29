
document.addEventListener('DOMContentLoaded', () => {
    const token = getToken();

    const logoutButton = document.getElementById('logoutBtn');

    if (logoutButton) {
        logoutButton.addEventListener('click', (event) => {
            event.preventDefault();
            logout();
        });
    }

    if (window.location.pathname.endsWith('dashboard.html')) {
        if (!token) {
            window.location.href = 'login.html';
            return;
        }

        const user = JSON.parse(localStorage.getItem('user') || '{}');

        const heading = document.querySelector('main h1');

        if (heading && user.name) {
            heading.textContent = `Welcome, ${user.name}!`;
        }

        loadItems();
    }
});
