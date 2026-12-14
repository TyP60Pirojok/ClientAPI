export function createSpinner(label = 'Загрузка...'): HTMLElement {
    const wrapper = document.createElement('div');
    wrapper.className = 'spinner-wrapper';
    wrapper.innerHTML = `<div class="spinner"></div><p>${label}</p>`;
    return wrapper;
}