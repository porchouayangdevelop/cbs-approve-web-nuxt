<template>
  <div>
    <!-- Drawer Toggle Button -->
    <UButton
        icon="i-heroicons-bars-3"
        variant="ghost"
        @click="isOpen = true"
        class="lg:hidden"
    >
      Menu
    </UButton>

    <!-- Navigation Drawer -->
    <USlideover v-model="isOpen" side="left">
      <div class="p-4 flex flex-col h-full">
        <!-- Header with Close Button -->
        <div class="flex items-center justify-between mb-4">
          <h2 class="text-lg font-semibold">Navigation</h2>
          <UButton
              icon="i-heroicons-x-mark"
              variant="ghost"
              @click="isOpen = false"
          />
        </div>

        <!-- Search Input -->
        <div class="mb-4">
          <UInput
              v-model="searchQuery"
              placeholder="Search menu items..."
              icon="i-heroicons-magnifying-glass"
              :ui="{ icon: { trailing: { pointer: '' } } }"
          >
            <template #trailing>
              <UButton
                  v-show="searchQuery !== ''"
                  variant="link"
                  icon="i-heroicons-x-mark-20-solid"
                  :padded="false"
                  @click="searchQuery = ''"
              />
            </template>
          </UInput>
        </div>

        <!-- Navigation Items -->
        <div class="flex-1 overflow-y-auto">
          <!-- Show filtered items -->
          <div v-if="filteredMenuItems.length > 0" class="space-y-1">
            <div
                v-for="item in filteredMenuItems"
                :key="item.id"
                class="group"
            >
              <!-- Main Menu Item -->
              <UButton
                  :to="item.to"
                  variant="ghost"
                  class="w-full justify-start"
                  :class="{ 'bg-primary-50 dark:bg-primary-950': $route.path === item.to }"
                  @click="handleNavigation(item)"
              >
                <template #leading>
                  <UIcon :name="item.icon" class="w-4 h-4" />
                </template>
                <span v-html="highlightMatch(item.label)"></span>
                <template v-if="item.children && item.children.length > 0" #trailing>
                  <UIcon
                      :name="expandedItems.has(item.id) ? 'i-heroicons-chevron-down' : 'i-heroicons-chevron-right'"
                      class="w-4 h-4"
                  />
                </template>
              </UButton>

              <!-- Sub Menu Items -->
              <div
                  v-if="item.children && (expandedItems.has(item.id) || searchQuery)"
                  class="ml-6 mt-1 space-y-1"
              >
                <UButton
                    v-for="child in getFilteredChildren(item.children)"
                    :key="child.id"
                    :to="child.to"
                    variant="ghost"
                    size="sm"
                    class="w-full justify-start"
                    :class="{ 'bg-primary-50 dark:bg-primary-950': $route.path === child.to }"
                    @click="handleNavigation(child)"
                >
                  <template #leading>
                    <UIcon :name="child.icon" class="w-3 h-3" />
                  </template>
                  <span v-html="highlightMatch(child.label)"></span>
                </UButton>
              </div>
            </div>
          </div>

          <!-- No results message -->
          <div v-else-if="searchQuery" class="text-center py-8">
            <UIcon name="i-heroicons-magnifying-glass" class="w-8 h-8 mx-auto text-gray-400 mb-2" />
            <p class="text-gray-500">No menu items found for "{{ searchQuery }}"</p>
          </div>
        </div>

        <!-- Footer (optional) -->
        <div class="mt-4 pt-4 border-t border-gray-200 dark:border-gray-700">
          <UButton variant="ghost" class="w-full justify-start" @click="handleLogout">
            <template #leading>
              <UIcon name="i-heroicons-arrow-right-on-rectangle" class="w-4 h-4" />
            </template>
            Sign Out
          </UButton>
        </div>
      </div>
    </USlideover>
  </div>
</template>

<script setup>

definePageMeta({
  layout:'admin-session'
})
// Navigation menu data
const menuItems = ref([
  {
    id: 'dashboard',
    label: 'Dashboard',
    icon: 'i-heroicons-home',
    to: '/dashboard'
  },
  {
    id: 'users',
    label: 'User Management',
    icon: 'i-heroicons-users',
    to: '/users',
    children: [
      { id: 'users-list', label: 'All Users', icon: 'i-heroicons-list-bullet', to: '/users' },
      { id: 'users-create', label: 'Create User', icon: 'i-heroicons-plus', to: '/users/create' },
      { id: 'users-roles', label: 'User Roles', icon: 'i-heroicons-shield-check', to: '/users/roles' }
    ]
  },
  {
    id: 'products',
    label: 'Products',
    icon: 'i-heroicons-cube',
    to: '/products',
    children: [
      { id: 'products-list', label: 'Product List', icon: 'i-heroicons-list-bullet', to: '/products' },
      { id: 'products-create', label: 'Add Product', icon: 'i-heroicons-plus', to: '/products/create' },
      { id: 'products-categories', label: 'Categories', icon: 'i-heroicons-tag', to: '/products/categories' }
    ]
  },
  {
    id: 'orders',
    label: 'Orders',
    icon: 'i-heroicons-shopping-cart',
    to: '/orders'
  },
  {
    id: 'analytics',
    label: 'Analytics',
    icon: 'i-heroicons-chart-bar',
    to: '/analytics',
    children: [
      { id: 'analytics-overview', label: 'Overview', icon: 'i-heroicons-eye', to: '/analytics' },
      { id: 'analytics-sales', label: 'Sales Report', icon: 'i-heroicons-currency-dollar', to: '/analytics/sales' },
      { id: 'analytics-traffic', label: 'Traffic', icon: 'i-heroicons-globe-alt', to: '/analytics/traffic' }
    ]
  },
  {
    id: 'settings',
    label: 'Settings',
    icon: 'i-heroicons-cog-6-tooth',
    to: '/settings',
    children: [
      { id: 'settings-general', label: 'General', icon: 'i-heroicons-adjustments-horizontal', to: '/settings/general' },
      { id: 'settings-security', label: 'Security', icon: 'i-heroicons-lock-closed', to: '/settings/security' },
      { id: 'settings-notifications', label: 'Notifications', icon: 'i-heroicons-bell', to: '/settings/notifications' }
    ]
  }
])

// Reactive state
const isOpen = ref(false)
const searchQuery = ref('')
const expandedItems = ref(new Set())

// Computed properties
const filteredMenuItems = computed(() => {
  if (!searchQuery.value) {
    return menuItems.value
  }

  const query = searchQuery.value.toLowerCase()

  return menuItems.value.filter(item => {
    // Check if main item matches
    const mainMatch = item.label.toLowerCase().includes(query)

    // Check if any children match
    const childMatch = item.children?.some(child =>
        child.label.toLowerCase().includes(query)
    )

    return mainMatch || childMatch
  })
})

// Methods
const getFilteredChildren = (children) => {
  if (!searchQuery.value) {
    return children
  }

  const query = searchQuery.value.toLowerCase()
  return children.filter(child =>
      child.label.toLowerCase().includes(query)
  )
}

const highlightMatch = (text) => {
  if (!searchQuery.value) {
    return text
  }

  const query = searchQuery.value
  const regex = new RegExp(`(${query})`, 'gi')
  return text.replace(regex, '<mark class="bg-yellow-200 dark:bg-yellow-800">$1</mark>')
}

const handleNavigation = (item) => {
  // Toggle expansion for items with children
  if (item.children && item.children.length > 0) {
    if (expandedItems.value.has(item.id)) {
      expandedItems.value.delete(item.id)
    } else {
      expandedItems.value.add(item.id)
    }
  }

  // Close drawer on mobile after navigation (optional)
  if (item.to) {
    // Small delay to allow navigation to complete
    setTimeout(() => {
      isOpen.value = false
    }, 150)
  }
}

const handleLogout = () => {
  // Implement logout logic
  console.log('Logout clicked')
  isOpen.value = false
}

// Watch for route changes to auto-expand relevant sections
const route = useRoute()
watch(() => route.path, (newPath) => {
  // Auto-expand parent items if child is active
  menuItems.value.forEach(item => {
    if (item.children) {
      const hasActiveChild = item.children.some(child => newPath.startsWith(child.to))
      if (hasActiveChild) {
        expandedItems.value.add(item.id)
      }
    }
  })
}, { immediate: true })

// Keyboard shortcuts
onMounted(() => {
  const handleKeydown = (e) => {
    // Ctrl/Cmd + K to open search
    if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
      e.preventDefault()
      isOpen.value = true
      // Focus search input after drawer opens
      nextTick(() => {
        const searchInput = document.querySelector('input[placeholder="Search menu items..."]')
        if (searchInput) {
          searchInput.focus()
        }
      })
    }

    // Escape to close drawer
    if (e.key === 'Escape' && isOpen.value) {
      isOpen.value = false
    }
  }

  document.addEventListener('keydown', handleKeydown)

  onUnmounted(() => {
    document.removeEventListener('keydown', handleKeydown)
  })
})

// Clear search when drawer closes
watch(isOpen, (newValue) => {
  if (!newValue) {
    searchQuery.value = ''
  }
})
</script>