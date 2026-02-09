window.toggleSidebar = () => {
    const sidebar = document.getElementById('sidebar');
    const overlay = document.getElementById('sidebar-overlay');
    if (sidebar && overlay) {
        sidebar.classList.toggle('active');
        overlay.classList.toggle('active');
    }
};

window.navigateWithId = (page) => {
    const urlParams = new URLSearchParams(window.location.search);
    const puppyId = urlParams.get('id');
    window.location.href = `${page}?id=${puppyId}`;
};


const injectNavigation = async () => {
    const urlParams = new URLSearchParams(window.location.search);
    const puppyId = urlParams.get('id');
    const currentPage = window.location.pathname.split('/').pop() || 'dashboard.html';

    const sidebarHTML = `
        <div class="sidebar-overlay" id="sidebar-overlay" onclick="toggleSidebar()"></div>
        <aside class="sidebar" id="sidebar">
            <div class="logo">Brio<span>.</span></div>
            <ul class="sidebar-links">
                <li><a href="#" onclick="navigateWithId('dashboard.html')" class="${currentPage === 'dashboard.html' ? 'active' : ''}"><span>🏠</span> Dashboard</a></li>
                <li><a href="#" onclick="navigateWithId('phases.html')" class="${currentPage === 'phases.html' ? 'active' : ''}"><span>📈</span> Fases</a></li>
                <li><a href="#" onclick="navigateWithId('training.html')" class="${currentPage === 'training.html' || currentPage === 'training-detail.html' ? 'active' : ''}"><span>🎾</span> Entrenamiento</a></li>
                <li><a href="#" onclick="navigateWithId('journal.html')" class="${currentPage === 'journal.html' ? 'active' : ''}"><span>📖</span> Diario</a></li>
                <li><a href="#" onclick="navigateWithId('agenda.html')" class="${currentPage === 'agenda.html' ? 'active' : ''}"><span>📅</span> Agenda</a></li>
                <li><a href="#" onclick="navigateWithId('gallery.html')" class="${currentPage === 'gallery.html' ? 'active' : ''}"><span>📸</span> Galería</a></li>
                <li><a href="#" onclick="navigateWithId('tips.html')" class="${currentPage === 'tips.html' ? 'active' : ''}"><span>💡</span> Tips</a></li>
                <li><a href="#" onclick="navigateWithId('nutrition.html')" class="${currentPage === 'nutrition.html' ? 'active' : ''}"><span>🦴</span> Comida</a></li>
                <li style="margin-top: auto;"><a href="mydogs.html" style="opacity: 0.8; font-size: 0.9rem;"><span>🏠</span> Mis Perros</a></li>
                <li><a href="#" id="sidebar-logout-btn" style="opacity: 0.8; font-size: 0.9rem; color: #ff6b6b;"><span>🚪</span> Cerrar Sesión</a></li>
                <li><a href="#" onclick="navigateWithId('disclaimer.html')" class="${currentPage === 'disclaimer.html' ? 'active' : ''}" style="opacity: 0.5; font-size: 0.8rem;">Legal</a></li>
            </ul>
        </aside>
    `;

    const navbarHTML = `
        <nav class="navbar">
            <button class="sidebar-toggle" onclick="toggleSidebar()">☰</button>
            <div class="logo" onclick="window.location.href='mydogs.html'" style="cursor:pointer;">Brio<span>.</span></div>
            <div style="display: flex; gap: 8px; align-items: center;">
                <div id="puppy-name-display" class="puppy-badge">Cachorro</div>
                <div id="auth-action-container">
                    <!-- Action button will be injected here -->
                </div>
            </div>
        </nav>
    `;

    document.body.insertAdjacentHTML('afterbegin', sidebarHTML + navbarHTML);

    // Logout logic
    const logoutBtn = document.getElementById('sidebar-logout-btn');
    if (logoutBtn) {
        logoutBtn.onclick = async (e) => {
            e.preventDefault();
            if (confirm('¿Estás seguro de que quieres cerrar sesión?')) {
                try {
                    const { auth, signOut } = await import('./firebase-config.js');
                    await signOut(auth);
                    window.location.href = 'index.html';
                } catch (err) {
                    console.error('Logout error:', err);
                    alert('Error al cerrar sesión.');
                }
            }
        };
    }

    // Initial name display - we'll need firebase-config for this, but to avoid circular imports or issues, 
    // many pages already handle their own display. We'll leave a hook.
    document.addEventListener('puppyDataLoaded', (e) => {
        const { name, ownerId, puppyId, currentUid } = e.detail;
        const display = document.getElementById('puppy-name-display');
        const actionContainer = document.getElementById('auth-action-container');

        if (display) display.textContent = name;

        if (actionContainer) {
            const isOwner = ownerId === currentUid;
            const actionBtn = document.createElement('button');
            actionBtn.className = isOwner ? 'btn-delete-modern' : 'btn-leave-modern';
            actionBtn.title = isOwner ? 'Borrar para siempre' : 'Salir de la familia';
            actionBtn.innerHTML = isOwner ?
                `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path></svg>` :
                `<span>🚪</span>`;

            actionBtn.onclick = async () => {
                if (isOwner) {
                    const confirmDelete = confirm(`¿BORRAR PARA SIEMPRE a ${name}? Esta acción no se puede deshacer.`);
                    if (confirmDelete) {
                        try {
                            const { db, ref, remove, get } = await import('./firebase-config.js');
                            // 1. Get puppy data to find all authorized users
                            const pSnap = await get(ref(db, `puppies/${puppyId}`));
                            if (pSnap.exists()) {
                                const authUsers = pSnap.val().authorizedUsers || {};
                                // 2. Remove from all user_puppies lists
                                for (const uid in authUsers) {
                                    await remove(ref(db, `user_puppies/${uid}/${puppyId}`));
                                }
                                // 3. Remove the puppy itself
                                await remove(ref(db, `puppies/${puppyId}`));
                                alert('Perfil eliminado para todos.');
                                window.location.href = 'mydogs.html';
                            }
                        } catch (err) {
                            console.error('Error deleting:', err);
                            alert('Error al borrar.');
                        }
                    }
                } else {
                    if (confirm(`¿Quieres salir de la familia de ${name}?`)) {
                        try {
                            const { db, ref, remove } = await import('./firebase-config.js');
                            await remove(ref(db, `user_puppies/${currentUid}/${puppyId}`));
                            await remove(ref(db, `puppies/${puppyId}/authorizedUsers/${currentUid}`));
                            alert('Has salido de la familia.');
                            window.location.href = 'mydogs.html';
                        } catch (err) {
                            console.error('Error leaving:', err);
                            alert('Error al salir.');
                        }
                    }
                }
            };
            actionContainer.appendChild(actionBtn);
        }
    });
};

document.addEventListener('DOMContentLoaded', () => {
    if (!document.body.classList.contains('landing-page') && !document.body.classList.contains('login-page')) {
        injectNavigation();
    }
});

