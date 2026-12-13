<template>
  <section class="form-card">
    <h3>Add Post</h3>
    <form @submit.prevent="addPost">
      <div class="form-row">
        <label for="body">Body</label>
        <input id="body" v-model="body" type="text" placeholder="body" required />
      </div>

      <p v-if="errorMessage" class="error-text">{{ errorMessage }}</p>

      <button type="submit" class="action-btn">Add</button>
    </form>
  </section>
</template>

<script>
import { apiFetch } from '../api';

export default {
  name: 'AddPostView',
  data() {
    return {
      body: '',
      errorMessage: '',
    };
  },
  methods: {
    async addPost() {
      this.errorMessage = '';
      const res = await apiFetch('/posts', {
        method: 'POST',
        body: JSON.stringify({ body: this.body }),
      });

      if (res.ok) {
        this.$router.push('/');
      } else {
        const data = await res.json();
        this.errorMessage = data.message || 'Could not add post';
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
}

.form-card h3 {
  margin: 0 0 18px;
  text-align: center;
}

.form-card form {
  display: flex;
  flex-direction: column;
  gap: 16px;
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

.action-btn {
  align-self: center;
  border: 0;
  border-radius: 20px;
  padding: 10px 28px;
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