import { login } from '../../api/auth';
import { navigateTo } from '../../router/router';
import { renderNavbar } from '../components/navbar';

export function renderLogin(container: HTMLElement): void {
    container.innerHTML = `
    <h1>Вход</h1>
    <form id="login-form" class="form">
      <label>
        Логин
        <input name="username" type="text" required />
      </label>
      <label>
        Пароль
        <input name="password" type="password" required />
      </label>
      <div id="login-error"></div>
      <button type="submit" class="btn btn-primary">Войти</button>
    </form>
  `;

    const form = container.querySelector<HTMLFormElement>('#login-form');
    const errorElement = container.querySelector<HTMLElement>('#login-error');

    if (!form || !errorElement) {
        return;
    }

    form.addEventListener('submit', async (event) => {
        event.preventDefault();
        errorElement.innerHTML = '';

        const formData = new FormData(form);
        const username = String(formData.get('username') ?? '');
        const password = String(formData.get('password') ?? '');
        const submitButton = form.querySelector<HTMLButtonElement>(
            'button[type="submit"]'
        );

        if (submitButton) {
            submitButton.disabled = true;
        }

        try {
            await login(username, password);
            renderNavbar();
            navigateTo('/');
        } catch (err) {
            const message = err instanceof Error ? err.message : 'Ошибка входа';
            const text = document.createElement('p');
            text.className = 'error-text';
            text.textContent = message;
            errorElement.appendChild(text);
        } finally {
            if (submitButton) {
                submitButton.disabled = false;
            }
        }
    });
}