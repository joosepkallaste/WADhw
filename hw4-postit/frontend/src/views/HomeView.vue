<template>
  <section class="feed" aria-label="Posts">
    <button type="button" class="pill-btn" @click="logout">
      Logout
    </button>

    <PostComponent
      v-for="post in posts"
      :key="post.id"
      :post="post"
    />

    <div class="bottom-actions">
      <button type="button" class="pill-btn" @click="$router.push('/addpost')">
        Add post
      </button>
      <button type="button" class="pill-btn" @click="deleteAll">
        Delete all
      </button>
    </div>
  </section>
</template>

<script>
import PostComponent from '@/components/Post.vue';
import { apiFetch } from '../api';

export default {
  name: 'HomeView',
  components: {
    PostComponent,
  },
  data() {
    return {
      posts: [],
    };
  },
  mounted() {
    this.fetchPosts();
  },
  methods: {
    async fetchPosts() {
      const res = await apiFetch('/posts');
      if (res.ok) {
        this.posts = await res.json();
      } else if (res.status === 401 || res.status === 403) {
        this.$router.push('/login');
      }
    },
    async deleteAll() {
      const res = await apiFetch('/posts', { method: 'DELETE' });
      if (res.ok) {
        this.posts = [];
      }
    },
    logout() {
      localStorage.removeItem('token');
      this.$router.push('/login');
    },
  },
};
</script>

<style scoped>
.feed {
  width: 100%;
  display: flex;
  flex-direction: column;
  gap: 14px;
  align-items: center;
}

.bottom-actions {
  display: flex;
  gap: 24px;
  margin-top: 8px;
}

.pill-btn {
  padding: 10px 24px;
  background: #6c9bd1;
  color: #111;
  font-weight: bold;
  border: none;
  border-radius: 20px;
  cursor: pointer;
  font-size: 1rem;
}

.pill-btn:hover {
  background: #5585bd;
}
</style>