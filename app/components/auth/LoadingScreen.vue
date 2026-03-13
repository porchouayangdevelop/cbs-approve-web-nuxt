<template>
  <Transition
    name="loading-fade"
    enter-active-class="transition-opacity duration-300 ease-out"
    leave-active-class="transition-opacity duration-300 ease-in"
    enter-from-class="opacity-0"
    enter-to-class="opacity-100"
    leave-from-class="opacity-100"
    leave-to-class="opacity-0"
  >
    <div
      v-if="isVisible"
      :class="[
        'fixed inset-0 z-50 flex items-center justify-center',
        overlay ? 'bg-black/50 backdrop-blur-sm' : 'bg-white dark:bg-gray-900',
      ]"
    >
      <!-- Loading Container -->
      <div
        :class="[
          'relative p-8 rounded-xl shadow-2xl border',
          containerClass,
          overlay
            ? 'bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700'
            : 'bg-transparent border-transparent',
        ]"
      >
        <!-- Logo/Icon Section -->
        <div v-if="showLogo" class="flex items-center justify-center mb-6">
          <div class="flex items-center space-x-3">
             <!--<div
              :class="[
                'w-12 h-12 rounded-lg flex items-center justify-center',
                logoBackground || 'bg-primary-600',
              ]"
            > -->
              <!-- <UIcon :name="logoIcon" class="w-7 h-7 text-white" /> -->
            <!-- </div> -->
            <div v-if="showTitle" class="text-left">
              <h1 class="text-xl font-bold text-gray-900 dark:text-white">
                {{ title }}
              </h1>
              <p
                v-if="subtitle"
                class="text-sm text-gray-600 dark:text-gray-400"
              >
                {{ subtitle }}
              </p>
            </div>
          </div>
        </div>

        <!-- Main Loading Animation -->
        <div class="text-center">
          <!-- Primary Animation -->
          <div class="relative mb-6">
            <!-- Loading Bar with Left-to-Right Animation -->
            <div
              v-if="animationType === 'bar'"
              class="w-64 h-2 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden"
            >
              <div
                class="h-full bg-gradient-to-r from-primary-500 to-primary-600 rounded-full transition-all duration-1000 ease-in-out loading-bar-animation"
                :style="{ width: progress + '%' }"
              ></div>
            </div>

            <!-- Dots Animation -->
            <div
              v-else-if="animationType === 'dots'"
              class="flex items-center justify-center space-x-2"
            >
              <div
                v-for="i in 4"
                :key="i"
                :class="[
                  'w-3 h-3 rounded-full bg-primary-600',
                  `loading-dot-${i}`,
                ]"
                :style="{ animationDelay: `${(i - 1) * 0.2}s` }"
              ></div>
            </div>

            <!-- Sliding Blocks -->
            <div
              v-else-if="animationType === 'blocks'"
              class="flex items-center justify-center space-x-1"
            >
              <div
                v-for="i in 5"
                :key="i"
                :class="[
                  'w-4 h-8 bg-primary-600 rounded loading-block',
                  `loading-block-${i}`,
                ]"
                :style="{ animationDelay: `${(i - 1) * 0.1}s` }"
              ></div>
            </div>

            <!-- Sliding Text -->
            <div
              v-else-if="animationType === 'text'"
              class="relative overflow-hidden"
            >
              <div class="loading-text-container">
                <span
                  class="loading-text-sliding text-2xl font-bold text-primary-600"
                >
                  {{ loadingText || "Loading" }}
                </span>
              </div>
            </div>

            <!-- Pulse Animation (Default) -->
            <div v-else class="relative">
              <div class="loading-pulse-container">
                <div class="loading-pulse-dot"></div>
                <div class="loading-pulse-ring"></div>
              </div>
            </div>
          </div>

          <!-- Progress Information -->
          <div class="space-y-2">
            <!-- Main Message -->
            <p class="text-lg font-medium text-gray-900 dark:text-white">
              {{ currentMessage }}
            </p>

            <!-- Sub Message -->
            <p
              v-if="subMessage"
              class="text-sm text-gray-600 dark:text-gray-400"
            >
              {{ subMessage }}
            </p>

            <!-- Progress Percentage -->
            <div
              v-if="showProgress && animationType === 'bar'"
              class="flex items-center justify-center space-x-2"
            >
              <span class="text-xs text-gray-500 dark:text-gray-400">
                {{ Math.round(progress) }}%
              </span>
              <div class="text-xs text-gray-500 dark:text-gray-400">
                {{ progressText }}
              </div>
            </div>

            <!-- Step Indicator -->
            <div v-if="steps.length > 0" class="mt-4">
              <div class="flex items-center justify-center space-x-2">
                <div
                  v-for="(step, index) in steps"
                  :key="index"
                  :class="[
                    'flex items-center space-x-2 px-3 py-1 rounded-full text-xs',
                    index === currentStep
                      ? 'bg-primary-100 dark:bg-primary-900 text-primary-700 dark:text-primary-300'
                      : index < currentStep
                      ? 'bg-green-100 dark:bg-green-900 text-green-700 dark:text-green-300'
                      : 'bg-gray-100 dark:bg-gray-800 text-gray-500 dark:text-gray-400',
                  ]"
                >
                  <UIcon
                    :name="
                      index < currentStep
                        ? 'i-heroicons-check'
                        : index === currentStep
                        ? 'i-heroicons-arrow-right'
                        : 'i-heroicons-clock'
                    "
                    class="w-3 h-3"
                  />
                  <span>{{ step }}</span>
                </div>
              </div>
            </div>
          </div>

          <!-- Cancel Button (Optional) -->
          <div v-if="cancellable" class="mt-6">
            <UButton
              variant="outline"
              size="sm"
              @click="$emit('cancel')"
              :disabled="!cancellable"
            >
              Cancel
            </UButton>
          </div>
        </div>
      </div>
    </div>
  </Transition>
</template>

<script setup lang="ts">
interface Props {
  /** Whether the loading screen is visible */
  modelValue?: boolean;
  /** Loading message to display */
  message?: string;
  /** Sub message for additional context */
  subMessage?: string;
  /** Type of animation */
  animationType?: "bar" | "dots" | "blocks" | "text" | "pulse";
  /** Show logo/icon */
  showLogo?: boolean;
  /** Logo icon name */
  logoIcon?: string;
  /** Logo background class */
  logoBackground?: string;
  /** Show title next to logo */
  showTitle?: boolean;
  /** Application title */
  title?: string;
  /** Application subtitle */
  subtitle?: string;
  /** Loading text for text animation */
  loadingText?: string;
  /** Progress percentage (0-100) */
  progress?: number;
  /** Show progress percentage */
  showProgress?: boolean;
  /** Progress text */
  progressText?: string;
  /** Whether overlay mode (semi-transparent background) */
  overlay?: boolean;
  /** Custom container classes */
  containerClass?: string;
  /** Allow cancellation */
  cancellable?: boolean;
  /** Loading steps */
  steps?: string[];
  /** Current step index */
  currentStep?: number;
  /** Auto-cycle messages */
  messages?: string[];
  /** Message cycle interval (ms) */
  messageInterval?: number;
}

const props = withDefaults(defineProps<Props>(), {
  modelValue: true,
  message: "Loading...",
  animationType: "pulse",
  showLogo: true,
  logoIcon: "i-heroicons-squares-2x2",
  showTitle: true,
  title: "",
  subtitle: "",
  progress: 0,
  showProgress: false,
  overlay: false,
  cancellable: false,
  steps: () => [],
  currentStep: 0,
  messages: () => [],
  messageInterval: 2000,
});

const emit = defineEmits<{
  cancel: [];
  "update:modelValue": [value: boolean];
}>();

// Reactive state
const isVisible = computed({
  get: () => props.modelValue,
  set: (value) => emit("update:modelValue", value),
});

const currentMessageIndex = ref(0);
const currentMessage = ref(props.message);

// Auto-cycle messages if provided
let messageTimer: NodeJS.Timeout | null = null;

const startMessageCycle = () => {
  if (props.messages.length <= 1) return;

  messageTimer = setInterval(() => {
    currentMessageIndex.value =
      (currentMessageIndex.value + 1) % props.messages.length;
    currentMessage.value = props.messages[currentMessageIndex.value];
  }, props.messageInterval);
};

const stopMessageCycle = () => {
  if (messageTimer) {
    clearInterval(messageTimer);
    messageTimer = null;
  }
};

// Watch for prop changes
watch(
  () => props.message,
  (newMessage) => {
    if (props.messages.length === 0) {
      currentMessage.value = newMessage;
    }
  }
);

watch(
  () => props.messages,
  (newMessages) => {
    if (newMessages.length > 0) {
      currentMessage.value = newMessages[0];
      currentMessageIndex.value = 0;
      if (isVisible.value) {
        stopMessageCycle();
        startMessageCycle();
      }
    } else {
      currentMessage.value = props.message;
    }
  },
  { immediate: true }
);

watch(isVisible, (visible) => {
  if (visible && props.messages.length > 1) {
    startMessageCycle();
  } else {
    stopMessageCycle();
  }
});

onMounted(() => {
  if (props.messages.length > 1 && isVisible.value) {
    startMessageCycle();
  }
});

onUnmounted(() => {
  stopMessageCycle();
});
</script>

<style scoped>
/* Loading Bar Animation */
.loading-bar-animation {
  animation: loadingBarSlide 2s ease-in-out infinite;
}

@keyframes loadingBarSlide {
  0% {
    transform: translateX(-100%);
  }
  50% {
    transform: translateX(0%);
  }
  100% {
    transform: translateX(100%);
  }
}

/* Dots Animation */
.loading-dot-1,
.loading-dot-2,
.loading-dot-3,
.loading-dot-4 {
  animation: loadingDotBounce 1.6s ease-in-out infinite;
}

@keyframes loadingDotBounce {
  0%,
  80%,
  100% {
    transform: scale(0.8);
    opacity: 0.5;
  }
  40% {
    transform: scale(1.2);
    opacity: 1;
  }
}

/* Blocks Animation */
.loading-block {
  animation: loadingBlockSlide 1.2s ease-in-out infinite;
}

.loading-block-1 {
  animation-delay: 0s;
}
.loading-block-2 {
  animation-delay: 0.1s;
}
.loading-block-3 {
  animation-delay: 0.2s;
}
.loading-block-4 {
  animation-delay: 0.3s;
}
.loading-block-5 {
  animation-delay: 0.4s;
}

@keyframes loadingBlockSlide {
  0%,
  40%,
  100% {
    transform: scaleY(0.4);
  }
  20% {
    transform: scaleY(1);
  }
}

/* Text Sliding Animation */
.loading-text-container {
  width: 200px;
  height: 40px;
  overflow: hidden;
  position: relative;
}

.loading-text-sliding {
  display: inline-block;
  animation: loadingTextSlide 2s ease-in-out infinite;
}

@keyframes loadingTextSlide {
  0% {
    transform: translateX(-100%);
    opacity: 0;
  }
  20%,
  80% {
    transform: translateX(0);
    opacity: 1;
  }
  100% {
    transform: translateX(100%);
    opacity: 0;
  }
}

/* Pulse Animation */
.loading-pulse-container {
  position: relative;
  width: 60px;
  height: 60px;
  margin: 0 auto;
}

.loading-pulse-dot {
  position: absolute;
  top: 50%;
  left: 50%;
  width: 16px;
  height: 16px;
  background: rgb(37 99 235);
  border-radius: 50%;
  transform: translate(-50%, -50%);
  animation: loadingPulseDot 2s ease-in-out infinite;
}

.loading-pulse-ring {
  position: absolute;
  top: 50%;
  left: 50%;
  width: 40px;
  height: 40px;
  border: 2px solid rgb(37 99 235);
  border-radius: 50%;
  transform: translate(-50%, -50%);
  animation: loadingPulseRing 2s ease-in-out infinite;
}

@keyframes loadingPulseDot {
  0%,
  100% {
    transform: translate(-50%, -50%) scale(1);
  }
  50% {
    transform: translate(-50%, -50%) scale(1.2);
  }
}

@keyframes loadingPulseRing {
  0% {
    transform: translate(-50%, -50%) scale(0.8);
    opacity: 1;
  }
  100% {
    transform: translate(-50%, -50%) scale(2);
    opacity: 0;
  }
}

/* Responsive Design */
@media (max-width: 640px) {
  .loading-text-container {
    width: 150px;
  }
}

/* Dark mode adjustments */
@media (prefers-color-scheme: dark) {
  .loading-pulse-dot,
  .loading-pulse-ring {
    background: rgb(59 130 246);
    border-color: rgb(59 130 246);
  }
}
</style>
