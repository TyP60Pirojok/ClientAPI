import { deletePost, getAllPosts } from '../../api/posts';
import { navigateTo } from '../../router/router';
import { createSpinner } from '../components/spinner';
import { createErrorBox } from '../components/errorBox';
import { createEmptyState } from '../components/emptyState';
import { escapeHtml } from '../renderer';
import type { Post } from '../../types/models';

export async function renderPostList(container: HTMLElement): Promise<void> {
    container.innerHTML = '';
    container.appendChild(createSpinner('Загрузка постов...'));

    try {
        const posts = await getAllPosts();

        if (posts.length === 0) {
            container.innerHTML = '';
            container.appendChild(createEmptyState('Нет постов'));

            const button = document.createElement('button');
            button.className = 'btn btn-primary';
            button.textContent = 'Создать пост';
            button.addEventListener('click', () => navigateTo('/create'));
            container.appendChild(button);
            return;
        }

        container.innerHTML = `
      <h1>Список постов</h1>
      <button class="btn btn-primary" id="btn-create">Создать пост</button>
      <div class="post-list" id="post-list"></div>
    `;

        const listElement = container.querySelector<HTMLElement>('#post-list');
        const createButton =
            container.querySelector<HTMLButtonElement>('#btn-create');

        if (!listElement || !createButton) {
            return;
        }

        createButton.addEventListener('click', () => navigateTo('/create'));

        for (const post of posts) {
            listElement.appendChild(createPostCard(post));
        }
    } catch (err) {
        container.innerHTML = '';
        const message = err instanceof Error ? err.message : 'Неизвестная ошибка';

        const retry = () => {
            void renderPostList(container);
        };

        container.appendChild(createErrorBox(message, retry));
    }
}

function createPostCard(post: Post): HTMLElement {
    const card = document.createElement('article');
    card.className = 'post-card';

    card.innerHTML = `
    <h3>${escapeHtml(post.title)}</h3>
    <p>${escapeHtml(post.body.slice(0, 100))}...</p>
    <div class="post-card-actions">
      <button class="btn btn-view">Подробнее</button>
      <button class="btn btn-edit">Ред.</button>
      <button class="btn btn-delete">Удалить</button>
    </div>
  `;

    const viewButton = card.querySelector<HTMLButtonElement>('.btn-view');
    const editButton = card.querySelector<HTMLButtonElement>('.btn-edit');
    const deleteButton = card.querySelector<HTMLButtonElement>('.btn-delete');

    if (viewButton) {
        viewButton.addEventListener('click', () => {
            navigateTo(`/detail/${post.id}`);
        });
    }

    if (editButton) {
        editButton.addEventListener('click', () => {
            navigateTo(`/edit/${post.id}`);
        });
    }

    if (deleteButton) {
        deleteButton.addEventListener('click', async () => {
            if (!confirm(`Удалить пост "${post.title}"?`)) {
                return;
            }

            try {
                await deletePost(post.id);
                card.remove();
            } catch (err) {
                alert(`Ошибка удаления: ${err instanceof Error ? err.message : '-'}`);
            }
        });
    }

    return card;
}