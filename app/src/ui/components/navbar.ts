import { getCurrentUser, isAuthenticated, logout } from '../../api/auth';
import { navigateTo } from '../../router/router';

export function renderNavbar(): void {
    const nav = document.querySelector<HTMLElement>('#nav');

    if (!nav) {
        return;
    }

    nav.innerHTML = '';

    const wrapper = document.createElement('div');
    wrapper.className = 'navbar';

    const title = document.createElement('a');
    title.href = '/';
    title.textContent = 'Блог';
    title.className = 'nav-title';
    title.addEventListener('click', (event) => {
        event.preventDefault();
        navigateTo('/');
    });
    wrapper.appendChild(title);

    if (isAuthenticated()) {
        const user = getCurrentUser();

        const userElement = document.createElement('span');
        userElement.textContent = user ? user.name : 'Пользователь';
        wrapper.appendChild(userElement);

        const createLink = document.createElement('a');
        createLink.href = '/create';
        createLink.textContent = 'Создать';
        createLink.addEventListener('click', (event) => {
            event.preventDefault();
            navigateTo('/create');
        });
        wrapper.appendChild(createLink);

        const logoutButton = document.createElement('button');
        logoutButton.textContent = 'Выйти';
        logoutButton.className = 'btn';
        logoutButton.addEventListener('click', () => {
            logout();
            renderNavbar();
            navigateTo('/login');
        });
        wrapper.appendChild(logoutButton);
    } else {
        const loginLink = document.createElement('a');
        loginLink.href = '/login';
        loginLink.textContent = 'Войти';
        loginLink.addEventListener('click', (event) => {
            event.preventDefault();
            navigateTo('/login');
        });
        wrapper.appendChild(loginLink);
    }

    nav.appendChild(wrapper);
}