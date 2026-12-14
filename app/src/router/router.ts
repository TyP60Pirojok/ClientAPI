export type RouteHandler = (
    container: HTMLElement,
    params: Record<string, string>
) => void | Promise<void>;

interface Route {
    pattern: RegExp;
    handler: RouteHandler;
}

const routes: Route[] = [];

export function addRoute(pattern: RegExp, handler: RouteHandler): void {
    routes.push({ pattern, handler });
}

export function navigateTo(url: string): void {
    history.pushState(null, '', url);
    void handleRoute();
}

function matchRoute(
    path: string
): { handler: RouteHandler; params: Record<string, string> } | null {
    for (const route of routes) {
        const match = path.match(route.pattern);

        if (match) {
            const params: Record<string, string> = {};

            if (match.groups) {
                for (const key of Object.keys(match.groups)) {
                    const value = match.groups[key];

                    if (typeof value === 'string') {
                        params[key] = value;
                    }
                }
            }

            return { handler: route.handler, params };
        }
    }

    return null;
}

async function handleRoute(): Promise<void> {
    const container = document.querySelector<HTMLElement>('#app');

    if (!container) {
        return;
    }

    const path = window.location.pathname;
    const matched = matchRoute(path);

    container.innerHTML = '';

    if (!matched) {
        container.textContent = 'Страница не найдена';
        return;
    }

    await matched.handler(container, matched.params);
}

export function initRouter(): void {
    window.addEventListener('popstate', () => {
        void handleRoute();
    });

    void handleRoute();
}