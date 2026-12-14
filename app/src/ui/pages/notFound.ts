import { navigateTo } from '../../router/router';

export function renderNotFound(container: HTMLElement): void {
    container.innerHTML = `
    <h1>404</h1>
    <p>Страница не найдена</p>
    <a href="/" id="home-link">На главную</a>
  `;

    const link = container.querySelector<HTMLAnchorElement>('#home-link');

    if (link) {
        link.addEventListener('click', (event) => {
            event.preventDefault();
            navigateTo('/');
        });
    }
}