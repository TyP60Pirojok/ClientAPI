export function createEmptyState(message: string): HTMLElement {
    const element = document.createElement('div');
    element.className = 'empty-state';

    const text = document.createElement('p');
    text.textContent = message;
    element.appendChild(text);

    return element;
}