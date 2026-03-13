<script setup lang="ts">
definePageMeta({
  layout:'admin-session',
  middleware:['admin-guard','auth-guard']
})

</script>

<template>
  <div>
    Page: admin/users/approve/history/index
  </div>
</template>

<style scoped></style>
