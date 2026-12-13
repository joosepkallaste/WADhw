<template>
  <section class="form-card">
    <h3>A Post</h3>
    <div class="form-row">
      <label for="body">Body</label>
      <input id="body" v-model="body" type="text" />
    </div>

    <p v-if="errorMessage" class="error-text">{{ errorMessage }}</p>

    <div class="btn-row">
      <button type="button" class="action-btn" @click="updatePost">Update</button>
      <button type="button" class="action-btn" @click="deletePost">Delete</button>
    </div>
  </section>
</template>

<script>
import { apiFetch } from '../api';

export default {
  name: 'APostView',
  data() {
    return {
      body: '',
      errorMessage: '',
    };
  },
  async mounted() {
    const id = this.$route.params.id;
    const res = await apiFetch(`/posts/${id}`);
    if (res.ok) {
      const post = await res.json();
      this.body = post.body;
    } else if (res.status === 404) {
      this.$router.push('/');
    }
  },
  methods: {
    async updatePost() {
      this.errorMessage = '';
      const id = this.$route.params.id;
      const res = await apiFetch(`/posts/${id}`, {
        method: 'PUT',
        body: JSON.stringify({ body: this.body }),
      });

      if (res.ok) {
        this.$router.push('/');
      } else {
        const data = await res.json();
        this.errorMessage = data.message || 'Could not update post';
      }
    },
    async deletePost() {
      const id = this.$route.params.id;
      const res = await apiFetch(`/posts/${id}`, {
        method: 'DELETE',
      });

      if (res.ok) {
        this.$router.push('/');
      }
    },
  },
};
</script>

<style scoped>
.form-card {
  width: min(100%, 400px);
  margin-top: 36px;
  background: #e9f0e1;
  border-radius: 14px;
  padding: 28px;
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.form-card h3 {
  margin: 0;
  text-align: center;
}

.form-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
}

.form-row label {
  font-weight: bold;
  min-width: 60px;
  text-align: right;
}

.form-row input {
  flex: 1;
  font: inherit;
  padding: 10px 14px;
  border: 1px solid #ccc;
  border-radius: 16px;
}

.error-text {
  color: #b00020;
  font-size: 0.9rem;
  margin: 0;
  text-align: center;
}

.btn-row {
  display: flex;
  justify-content: center;
  gap: 18px;
}

.action-btn {
  border: 0;
  border-radius: 20px;
  padding: 10px 24px;
  background: #6c9bd1;
  color: #111;
  font-weight: bold;
  cursor: pointer;
  font-size: 1rem;
}

.action-btn:hover {
  background: #5585bd;
}
</style>