<template>
  <div class="floating-action-button" @click="$emit('click')">
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="24" height="24">
      <path fill="currentColor" d="M19 13h-6v6h-2v-6H5v-2h6V5h2v6h6v2z"/>
    </svg>
  </div>
</template>

<script setup>
defineEmits(['click']);
</script>

<style scoped>
.floating-action-button {
  position: fixed;
  bottom: 80px; /* Position above the tab bar */
  right: 20px;
  width: 56px;
  height: 56px;
  border-radius: 50%;
  background-color: #409eff;
  color: white;
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 4px 10px rgba(0, 0, 0, 0.2);
  cursor: pointer;
  transition: transform 0.2s, background-color 0.2s;
  z-index: 99;
}

.floating-action-button:active {
  transform: scale(0.95);
  background-color: #337ecc;
}

svg {
  width: 24px;
  height: 24px;
}
</style>
