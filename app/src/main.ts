import './style.css';
import { addRoute, initRouter, navigateTo } from './router/router';
import type { RouteHandler } from './router/router';
import { isAuthenticated } from './api/auth';
import { renderLogin } from './ui/pages/login';
import { renderPostList } from './ui/pages/postList';
import { renderPostDetail } from './ui/pages/postDetail';
import { renderPostForm } from './ui/pages/postForm';
import { renderNotFound } from './ui/pages/notFound';
import { safeRender } from './ui/renderer';
import { renderNavbar } from './ui/components/navbar';

function requireAuth(handler: RouteHandler): RouteHandler {
    return (container, params) => {
        if (!isAuthenticated()) {
            navigateTo('/login');
            return;
        }

        return handler(container, params);
    };
}

addRoute(/^\/$/, requireAuth(safeRender(renderPostList)));
addRoute(/^\/detail\/(?<id>\d+)$/, requireAuth(safeRender(renderPostDetail)));
addRoute(/^\/create$/, requireAuth(safeRender(renderPostForm)));
addRoute(/^\/edit\/(?<id>\d+)$/, requireAuth(safeRender(renderPostForm)));
addRoute(/^\/login$/, safeRender(renderLogin));
addRoute(/^.*$/, safeRender(renderNotFound));

renderNavbar();
initRouter();