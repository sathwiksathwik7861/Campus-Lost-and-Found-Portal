
const registerForm = document.getElementById('registerForm');

registerForm.addEventListener('submit', async (event) => {
    event.preventDefault();

    const name = document.getElementById('name').value.trim();
    const email = document.getElementById('email').value.trim();
    const password = document.getElementById('password').value;

    const message = document.getElementById('registerMessage');

    try {
        const response = await fetch(`${API_URL}/auth/register`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ name, email, password })
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || 'Registration failed');
        }

        message.textContent = 'Registration successful! Please login.';
        message.style.color = 'green';

        registerForm.reset();

        setTimeout(() => {
            window.location.href = 'login.html';
        }, 1200);

    } catch (error) {
        message.textContent = error.message;
        message.style.color = 'red';
    }
});
