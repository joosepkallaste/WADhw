<template>
  <article class="post-card" @click="$router.push(`/apost/${post.id}`)">
    <header class="post-header">
      <time>{{ formattedDate }}</time>
    </header>
    <p class="post-text">{{ post.body }}</p>
  </article>
</template>

<script>
export default {
  name: 'PostComponent',
  props: {
    post: {
      type: Object,
      required: true,
    },
  },
  computed: {
    formattedDate() {
      if (!this.post.created_at) return '';
      return new Date(this.post.created_at).toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      });
    },
  },
};
</script>

<style scoped>
.post-card {
  width: min(100%, 430px);
  margin: 0 auto;
  background: #dedede;
  border-radius: 8px;
  padding: 14px 18px;
  cursor: pointer;
  transition: background 0.15s ease;
}

.post-card:hover {
  background: #d0d0d0;
}

.post-header {
  display: flex;
  justify-content: flex-end;
  font-size: 0.9rem;
  color: #444;
  margin-bottom: 8px;
}

.post-text {
  margin: 0;
  text-align: left;
  word-break: break-word;
}
</style>