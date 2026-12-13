<template>
  <section class="form-card">
    <form @submit.prevent="handleLogin">
      <div class="form-row">
        <label for="email">Email</label>
        <input id="email" v-model="email" type="email" placeholder="Email" required />
      </div>

      <div class="form-row">
        <label for="password">Password</label>
        <input id="password" v-model="password" type="password" placeholder="Password" required />
      </div>

      <p v-if="errorMessage" class="error-text">{{ errorMessage }}</p>

      <div class="btn-row">
        <button type="submit" class="action-btn">Login</button>
        <span>Or</span>
        <button type="button" class="action-btn" @click="$router.push('/signup')">Signup</button>
      </div>
    </form>
  </section>
</template>

<script>
import { apiFetch } from '../api';

export default {
  name: 'LoginView',
  data() {
    return {
      email: '',
      password: '',
      errorMessage: '',
    };
  },
  methods: {
    async handleLogin() {
      this.errorMessage = '';
      try {
        const res = await apiFetch('/auth/login', {
          method: 'POST',
          body: JSON.stringify({ email: this.email, password: this.password }),
        });
        const data = await res.json();

        if (res.ok && data.token) {
          localStorage.setItem('token', data.token);
          this.$router.push('/');
        } else {
          this.errorMessage = data.message || 'Invalid email or password';
        }
      } catch {
        this.errorMessage = 'Cannot connect to server';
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
  min-width: 85px;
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
  align-items: center;
  justify-content: center;
  gap: 12px;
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