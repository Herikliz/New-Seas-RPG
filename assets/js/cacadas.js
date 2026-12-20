document.addEventListener('DOMContentLoaded', () => {
    const select = document.querySelector('.section-sorter');
    if (!select) return;

    select.addEventListener('change', () => {
        const sortType = select.value;
        document.querySelectorAll('.bounty-grid').forEach(grid => {
            const cards = Array.from(grid.querySelectorAll('.bounty-card'));

            cards.sort((a, b) => {
                const nameA = a.querySelector('.bounty-name').textContent.trim().toLowerCase();
                const nameB = b.querySelector('.bounty-name').textContent.trim().toLowerCase();

                const valStrA = a.querySelector('.bounty-value').textContent.replace(/[^0-9]/g, '');
                const valStrB = b.querySelector('.bounty-value').textContent.replace(/[^0-9]/g, '');
                const valA = parseInt(valStrA, 10) || 0;
                const valB = parseInt(valStrB, 10) || 0;

                if (sortType === 'az') return nameA.localeCompare(nameB);
                if (sortType === 'za') return nameB.localeCompare(nameA);
                if (sortType === 'val-desc') return valB - valA;
                if (sortType === 'val-asc') return valA - valB;
                return 0;
            });

            cards.forEach(card => grid.appendChild(card));
        });
    });
    select.dispatchEvent(new Event('change'));
});