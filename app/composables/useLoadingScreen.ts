interface LoadingScreenOptions {
  /** Loading message */
  message?: string
  /** Sub message */
  subMessage?: string
  /** Animation type */
  animationType?: 'bar' | 'dots' | 'blocks' | 'text' | 'pulse'
  /** Show as overlay */
  overlay?: boolean
  /** Allow cancellation */
  cancellable?: boolean
  /** Loading steps */
  steps?: string[]
  /** Auto-cycle messages */
  messages?: string[]
  /** Message cycle interval */
  messageInterval?: number
  /** Show progress */
  showProgress?: boolean
  /** Custom container classes */
  containerClass?: string
}

interface LoadingStep {
  name: string
  message?: string
  duration?: number
}


export const useLoadingScreen = () => {
 // Global loading state
  const isLoading = ref(false)
  const options = ref<LoadingScreenOptions>({
    message: 'Loading...',
    animationType: 'pulse',
    overlay: false,
    cancellable: false,
    showProgress: false
  })

  // Progress tracking
  const progress = ref(0)
  const currentStep = ref(0)
  const progressText = ref('')

  // Show loading screen
  const show = (loadingOptions?: LoadingScreenOptions) => {
    if (loadingOptions) {
      options.value = { ...options.value, ...loadingOptions }
    }
    isLoading.value = true
    progress.value = 0
    currentStep.value = 0
    progressText.value = ''
  }

  // Hide loading screen
  const hide = () => {
    isLoading.value = false
    progress.value = 0
    currentStep.value = 0
    progressText.value = ''
  }

  // Update progress
  const updateProgress = (value: number, text?: string) => {
    progress.value = Math.max(0, Math.min(100, value))
    if (text) {
      progressText.value = text
    }
  }

  // Update message
  const updateMessage = (message: string, subMessage?: string) => {
    options.value.message = message
    if (subMessage !== undefined) {
      options.value.subMessage = subMessage
    }
  }

  // Step through predefined steps
  const nextStep = (stepMessage?: string) => {
    if (options.value.steps && currentStep.value < options.value.steps.length - 1) {
      currentStep.value++
      if (stepMessage) {
        updateMessage(stepMessage)
      }
      // Auto-update progress based on steps
      if (options.value.showProgress) {
        const progressPerStep = 100 / options.value.steps.length
        updateProgress((currentStep.value + 1) * progressPerStep)
      }
    }
  }

  // Execute async operation with loading
  const withLoading = async <T>(
    operation: () => Promise<T>,
    loadingOptions?: LoadingScreenOptions
  ): Promise<T> => {
    try {
      show(loadingOptions)
      const result = await operation()
      return result
    } finally {
      hide()
    }
  }

  // Execute multi-step operation
  const withSteps = async <T>(
    steps: LoadingStep[],
    operation: (updateStep: (index: number, message?: string) => void) => Promise<T>,
    loadingOptions?: Omit<LoadingScreenOptions, 'steps'>
  ): Promise<T> => {
    const stepNames = steps.map(step => step.name)
    
    show({
      ...loadingOptions,
      steps: stepNames,
      showProgress: true,
      message: steps[0]?.message || 'Starting...'
    })

    try {
      const updateStep = (index: number, customMessage?: string) => {
        if (index >= 0 && index < steps.length) {
          currentStep.value = index
          const step = steps[index]
          const message = customMessage || step.message || step.name
          updateMessage(message)
          
          // Update progress
          const progressPerStep = 100 / steps.length
          updateProgress((index + 1) * progressPerStep, `Step ${index + 1} of ${steps.length}`)
        }
      }

      const result = await operation(updateStep)
      return result
    } finally {
      hide()
    }
  }

  // Simulate progress for demonstration
  const simulateProgress = async (
    duration: number = 3000,
    loadingOptions?: LoadingScreenOptions
  ) => {
    show({
      ...loadingOptions,
      showProgress: true,
      animationType: 'bar'
    })

    const steps = 100
    const interval = duration / steps

    for (let i = 0; i <= steps; i++) {
      updateProgress(i, `${i}% complete`)
      await new Promise(resolve => setTimeout(resolve, interval))
    }

    hide()
  }

  // Predefined loading scenarios
  const scenarios = {
    // Authentication loading
    auth: (action: 'login' | 'logout' | 'register' = 'login') => ({
      message: action === 'login' ? 'Signing in...' : 
               action === 'logout' ? 'Signing out...' : 'Creating account...',
      subMessage: 'Please wait while we authenticate you',
      animationType: 'pulse' as const,
      overlay: true,
      messages: action === 'login' ? [
        'Verifying credentials...',
        'Loading user profile...',
        'Setting up session...',
        'Almost ready...'
      ] : action === 'register' ? [
        'Creating your account...',
        'Setting up profile...',
        'Configuring permissions...',
        'Finalizing registration...'
      ] : [
        'Signing out...',
        'Clearing session...',
        'Redirecting...'
      ]
    }),

    // Data loading
    data: (type: string = 'data') => ({
      message: `Loading ${type}...`,
      subMessage: 'Fetching latest information',
      animationType: 'dots' as const,
      overlay: false
    }),

    // File upload
    upload: () => ({
      message: 'Uploading file...',
      subMessage: 'Please do not close this window',
      animationType: 'bar' as const,
      showProgress: true,
      overlay: true,
      cancellable: true
    }),

    // Processing
    processing: (task: string = 'request') => ({
      message: `Processing ${task}...`,
      subMessage: 'This may take a few moments',
      animationType: 'blocks' as const,
      overlay: true
    }),

    // System operations
    system: () => ({
      message: 'System operation in progress...',
      subMessage: 'Please wait while we complete this operation',
      animationType: 'text' as const,
      loadingText: 'PROCESSING',
      overlay: true
    })
  }

  return {
    // State
    isLoading: readonly(isLoading),
    options: readonly(options),
    progress: readonly(progress),
    currentStep: readonly(currentStep),
    progressText: readonly(progressText),

    // Methods
    show,
    hide,
    updateProgress,
    updateMessage,
    nextStep,
    withLoading,
    withSteps,
    simulateProgress,

    // Predefined scenarios
    scenarios
  }
}

// Global loading screen composable for app-wide usage
export const useGlobalLoadingScreen = () => {
  // This creates a global state that persists across components
  const globalState = useState('globalLoadingScreen', () => ({
    isLoading: false,
    options: {
      message: 'Loading...',
      animationType: 'pulse' as const,
      overlay: false,
      cancellable: false,
      showProgress: false
    } as LoadingScreenOptions,
    progress: 0,
    currentStep: 0,
    progressText: ''
  }))

  const show = (loadingOptions?: LoadingScreenOptions) => {
    if (loadingOptions) {
      globalState.value.options = { ...globalState.value.options, ...loadingOptions }
    }
    globalState.value.isLoading = true
    globalState.value.progress = 0
    globalState.value.currentStep = 0
    globalState.value.progressText = ''
  }

  const hide = () => {
    globalState.value.isLoading = false
    globalState.value.progress = 0
    globalState.value.currentStep = 0
    globalState.value.progressText = ''
  }

  const updateProgress = (value: number, text?: string) => {
    globalState.value.progress = Math.max(0, Math.min(100, value))
    if (text) {
      globalState.value.progressText = text
    }
  }

  const updateMessage = (message: string, subMessage?: string) => {
    globalState.value.options.message = message
    if (subMessage !== undefined) {
      globalState.value.options.subMessage = subMessage
    }
  }

  return {
    state: readonly(globalState.value),
    show,
    hide,
    updateProgress,
    updateMessage
  }
}
