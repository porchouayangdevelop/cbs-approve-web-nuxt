<script setup lang="ts">
import LoadingScreen from "~/components/auth/LoadingScreen.vue";

const globalLoading = useGlobalLoadingScreen();
</script>

<template>
  <!-- <div v-if="isAuthLoading" class="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-900">
    <div class="text-center">
      <div class="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600 mx-auto mb-4"></div>
      <p class="text-gray-600 dark:text-gray-400">Loading...</p>
    </div>
  </div> -->
  <div>
    <slot />

    <LoadingScreen
      v-model="globalLoading.state.isLoading"
      v-bing="globalLoading.state.options"
      :progress="globalLoading.state.progress"
      :progress-text="globalLoading.state.progressText"
      :current-step="globalLoading.state.currentStep"
    />
  </div>
</template>
