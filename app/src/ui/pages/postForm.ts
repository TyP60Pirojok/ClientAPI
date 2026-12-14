import { createPost, getPostById, updatePost } from '../../api/posts';
import { navigateTo } from '../../router/router';
import { createSpinner } from '../components/spinner';
import { createErrorBox } from '../components/errorBox';
import { escapeHtml } from '../renderer';
import type {
    CreatePostPayload,
    Post,
    UpdatePostPayload
} from '../../types/models';

export async function renderPostForm(
    container: HTMLElement,
    params: Record<string, string>
): Promise<void> {
    const idText = params.id;
    const isEdit = typeof idText === 'string';

    if (isEdit) {
        container.innerHTML = '';
        container.appendChild(createSpinner('Загрузка поста...'));

        try {
            const id = Number(idText);

            if (!Number.isFinite(id)) {
                throw new Error('Некорректный идентификатор');
            }

            const post = await getPostById(id);
            renderForm(container, post, id);
        } catch (err) {
            container.innerHTML = '';
            const message =
                err instanceof Error ? err.message : 'Неизвестная ошибка';

            const retry = () => {
                void renderPostForm(container, params);
            };

            container.appendChild(createErrorBox(message, retry));
        }

        return;
    }

    renderForm(container, null, null);
}

function renderForm(
    container: HTMLElement,
    post: Post | null,
    id: number | null
): void {
    const titleValue = post ? post.title : '';
    const bodyValue = post ? post.body : '';

    container.innerHTML = `
    <h1>${post ? 'Редактирование' : 'Создание'} поста</h1>
    <form id="post-form" class="form">
      <label>
        Заголовок
        <input name="title" type="text" required value="${escapeAttribute(titleValue)}" />
      </label>
      <label>
        Текст
        <textarea name="body" rows="6" required>${escapeHtml(bodyValue)}</textarea>
      </label>
      <div id="form-error"></div>
      <button type="submit" class="btn btn-primary">Сохранить</button>
      <button type="button" class="btn" id="btn-cancel">Отмена</button>
    </form>
  `;

    const form = container.querySelector<HTMLFormElement>('#post-form');
    const errorElement = container.querySelector<HTMLElement>('#form-error');
    const cancelButton =
        container.querySelector<HTMLButtonElement>('#btn-cancel');

    if (!form || !errorElement) {
        return;
    }

    if (cancelButton) {
        cancelButton.addEventListener('click', () => {
            navigateTo('/');
        });
    }

    form.addEventListener('submit', async (event) => {
        event.preventDefault();
        errorElement.innerHTML = '';

        const formData = new FormData(form);
        const title = String(formData.get('title') ?? '').trim();
        const body = String(formData.get('body') ?? '').trim();

        if (!title || !body) {
            const text = document.createElement('p');
            text.className = 'error-text';
            text.textContent = 'Заполните все поля';
            errorElement.appendChild(text);
            return;
        }

        const submitButton = form.querySelector<HTMLButtonElement>(
            'button[type="submit"]'
        );

        if (submitButton) {
            submitButton.disabled = true;
        }

        try {
            if (id === null) {
                const payload: CreatePostPayload = { title, body };
                await createPost(payload);
            } else {
                const payload: UpdatePostPayload = { title, body };
                await updatePost(id, payload);
            }

            navigateTo('/');
        } catch (err) {
            const message =
                err instanceof Error ? err.message : 'Ошибка сохранения';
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

function escapeAttribute(value: string): string {
    return value
        .replace(/&/g, '&amp;')
        .replace(/"/g, '&quot;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;');
}