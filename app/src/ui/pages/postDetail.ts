import { deletePost, getPostById } from '../../api/posts';
import { navigateTo } from '../../router/router';
import { createSpinner } from '../components/spinner';
import { createErrorBox } from '../components/errorBox';
import { escapeHtml } from '../renderer';

export async function renderPostDetail(
    container: HTMLElement,
    params: Record<string, string>
): Promise<void> {
    container.innerHTML = '';
    container.appendChild(createSpinner('Загрузка поста...'));

    const id = Number(params.id);

    try {
        if (!Number.isFinite(id)) {
            throw new Error('Некорректный идентификатор');
        }

        const post = await getPostById(id);

        container.innerHTML = `
      <h1>${escapeHtml(post.title)}</h1>
      <p class="post-body">${escapeHtml(post.body)}</p>
      <div class="actions">
        <button class="btn btn-edit" id="btn-edit">Редактировать</button>
        <button class="btn btn-delete" id="btn-delete">Удалить</button>
        <button class="btn" id="btn-back">Назад</button>
      </div>
    `;

        const editButton =
            container.querySelector<HTMLButtonElement>('#btn-edit');
        const deleteButton =
            container.querySelector<HTMLButtonElement>('#btn-delete');
        const backButton =
            container.querySelector<HTMLButtonElement>('#btn-back');

        if (editButton) {
            editButton.addEventListener('click', () => {
                navigateTo(`/edit/${post.id}`);
            });
        }

        if (backButton) {
            backButton.addEventListener('click', () => {
                navigateTo('/');
            });
        }

        if (deleteButton) {
            deleteButton.addEventListener('click', async () => {
                if (!confirm(`Удалить пост "${post.title}"?`)) {
                    return;
                }

                try {
                    await deletePost(post.id);
                    navigateTo('/');
                } catch (err) {
                    alert(`Ошибка удаления: ${err instanceof Error ? err.message : '-'}`);
                }
            });
        }
    } catch (err) {
        container.innerHTML = '';
        const message = err instanceof Error ? err.message : 'Неизвестная ошибка';

        const retry = () => {
            void renderPostDetail(container, params);
        };

        container.appendChild(createErrorBox(message, retry));
    }
}