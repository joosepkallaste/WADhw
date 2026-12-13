import { createRouter, createWebHistory } from 'vue-router';
import { apiFetch } from '../api';
import HomeView from '../views/HomeView.vue';
import LoginView from '../views/LoginView.vue';
import SignupView from '../views/SignupView.vue';
import ContactsView from '../views/ContactsView.vue';
import AddPostView from '../views/AddPostView.vue';
import APostView from '../views/APostView.vue';

const routes = [
  { path: '/', name: 'home', component: HomeView, meta: { requiresAuth: true } },
  { path: '/addpost', name: 'addpost', component: AddPostView, meta: { requiresAuth: true } },
  { path: '/apost/:id', name: 'apost', component: APostView, meta: { requiresAuth: true } },
  { path: '/login', name: 'login', component: LoginView },
  { path: '/signup', name: 'signup', component: SignupView },
  { path: '/contacts', name: 'contacts', component: ContactsView },
];

const router = createRouter({
  history: createWebHistory(process.env.BASE_URL),
  routes,
});

router.beforeEach(async (to, from, next) => {
  if (!to.meta.requiresAuth) {
    return next();
  }

  const token = localStorage.getItem('token');
  if (!token) {
    return next('/login');
  }

  try {
    const res = await apiFetch('/protected');
    if (res.ok) {
      next();
    } else {
      next('/login');
    }
  } catch {
    next('/login');
  }
});

export default router;