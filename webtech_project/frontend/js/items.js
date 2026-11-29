
async function loadItems() {
    const container = document.getElementById('itemsList');

    if (!container) return;

    try {
        const response = await fetch(`${API_URL}/items`);
        const items = await response.json();

        if (!response.ok) {
            throw new Error(items.message || 'Unable to load reports');
        }

        if (items.length === 0) {
            container.innerHTML = '<p>No reports available yet.</p>';
            return;
        }

        container.innerHTML = items.map(item => `
            <div class="item-card">
                <h3>${escapeHTML(item.itemName)}</h3>
                <p><strong>Type:</strong> ${escapeHTML(item.type)}</p>
                <p><strong>Description:</strong> ${escapeHTML(item.description)}</p>
                <p><strong>Location:</strong> ${escapeHTML(item.location)}</p>
                <p><strong>Date:</strong> ${escapeHTML(String(item.date).slice(0, 10))}</p>
            </div>
        `).join('');

    } catch (error) {
        container.textContent = error.message;
    }
}

function escapeHTML(value) {
    return String(value).replace(/[&<>"']/g, char => ({
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#39;'
    })[char]);
}

const itemForm = document.getElementById('itemForm');

if (itemForm) {
    const params = new URLSearchParams(window.location.search);
    const selectedType = params.get('type');

    if (selectedType === 'Lost' || selectedType === 'Found') {
        document.getElementById('type').value = selectedType;
    }

    itemForm.addEventListener('submit', async (event) => {
        event.preventDefault();

        const message = document.getElementById('itemMessage');

        const item = {
            type: document.getElementById('type').value,
            itemName: document.getElementById('itemName').value.trim(),
            description: document.getElementById('description').value.trim(),
            location: document.getElementById('location').value.trim(),
            date: document.getElementById('date').value
        };

        try {
            const response = await fetch(`${API_URL}/items`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${getToken()}`
                },
                body: JSON.stringify(item)
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || 'Report submission failed');
            }

            message.textContent = 'Item reported successfully!';
            message.style.color = 'green';
            itemForm.reset();

        } catch (error) {
            message.textContent = error.message;
            message.style.color = 'red';
        }
    });
}
