<script setup>
// No imports needed - router-view will handle component rendering
</script>

<template>
  <RouterView/>
</template>

<style>
@import './assets/styles/common.css';
* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

body {
  font-family: 'Helvetica Neue', Helvetica, Arial, sans-serif;
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: grayscale;
  color: #2c3e50;
  background-color: #f5f7fa;
}

a {
  text-decoration: none;
  color: inherit;
}
</style>
