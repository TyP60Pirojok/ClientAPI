export function createErrorBox(
    message: string,
    onRetry?: () => void
): HTMLElement {
    const box = document.createElement('div');
    box.className = 'error-box';

    const text = document.createElement('p');
    text.textContent = message;
    box.appendChild(text);

    if (onRetry) {
        const button = document.createElement('button');
        button.textContent = 'Повторить';
        button.className = 'btn btn-retry';
        button.addEventListener('click', onRetry);
        box.appendChild(button);
    }

    return box;
}