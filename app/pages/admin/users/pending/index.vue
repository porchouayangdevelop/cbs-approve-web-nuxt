<script setup lang="ts">
import { UModal } from "#components";
import type { DropdownMenuItem, TableColumn } from "@nuxt/ui";
import type {
  Column
} from "@tanstack/vue-table";
import { useUserRegisterStore } from "~/store/registerStore";
import type { UserData } from "~/types/user.client";

definePageMeta({
  layout: "admin-session",
  middleware: ["auth-guard", "admin-guard"],
});

//store
const userStore = useUserRegisterStore();
const {
  users,
  getUsers,
  getUser,
  error,
  loading: storeLoading,
  initalized: storeInitialized,
} = storeToRefs(useUserRegisterStore());
const {
  getRegisterUsers,
  getRegisterUsersById,
  invalidateCache,
  forceRefreshUsers,
} = userStore;

//auth
const {
  user,
  isAuthenticated,
  isInitialized,
  isLoading: authLoading,
  initializeAuth: initAuth,
} = useAuth();
const token = useCookie("access_token").value;

//state
const loading = ref(false);
const globalFilter = ref("");
const pageRefreshCount = ref(0);
const selectedUsers = ref<any[]>([]);
const selectedStatus = ref("");
const selectedRole = ref("");
const searchQuery = ref("");
const approveDisabled = ref(true);
const rejectDisabled = ref(true);
const deleteDisabled = ref(true);
const selectedUserIds = ref<string[]>([]);

const columnPinning = ref({
  left: [],
  right: [],
});

const pagination = ref({
  pageIndex: 0,
  pageSize: 10,
  totalItems: 0,
  currentPage: 1,
  totalPages: 0,
});

const route = useRoute();
const router = useRouter();
const toast = useToast();

const UBage = resolveComponent("UBadge");
const UButton = resolveComponent("UButton");
const Uswitch = resolveComponent("USwitch");
const UcheckBox = resolveComponent("UCheckBox");
const table = useTemplateRef("table");

const overlay = useOverlay();
const modal = overlay.create({
  component: UModal,
  props: {
    title: "Confirm Action",
    message: "Are you sure you want to perform this action?",
    confirmButtonText: "Yes",
    cancelButtonText: "No",
  },
});

//getters
const loadingMessage = computed(() => {
  if (!isAuthenticated.value) return "Authentication failed. Please log in.";
  if (loading.value && !storeInitialized.value) return "Loading user data...";
  if (!storeLoading.value) return "Refreshing user data...";
});

const shouldShowloading = computed(
  () => (authLoading.value || storeLoading.value) && !storeInitialized.value,
);

const dataReady = computed(() => {
  return (
    isAuthenticated.value &&
    !authLoading.value &&
    !shouldShowloading.value &&
    storeInitialized.value
  );
});

const usersData = computed(() => {
  if (!users.value || users.value.data.data.length === 0) return [];
  return users.value.data.data.map((item: any, index: number) => ({
    index: index + 1,
    ...item,
    lastName: item.lastName || "N/A",
    phone: item.phone || "N/A",
    avatar: generateAvartar(item),
    status: item.status.toUpperCase() ? "PENDING" : item.status.toUpperCase(),
    createDateTime: formatDate(item.createDateTime),
    updateDateTime: formatDate(item.updateDateTime),
  }));
});

const filteredUserData = computed(() => {
  let filtered = [...usersData.value];

  if (searchQuery.value) {
    const query = searchQuery.value.toLocaleLowerCase();
    filtered = filtered.filter((value) => value);
  }
  return filtered;
});

const colums = computed((): TableColumn<UserData>[] => [
  // {
  //   id: "select",
  //   header: ({ table }) =>
  //     h(UcheckBox, {
  //       modelValue: table.getIsSomePageRowsSelected()
  //         ? "indeterminate"
  //         : table.getIsAllPageRowsSelected(),
  //       "onUpdate:modelValue": (value: boolean | "indeterminate") =>
  //         table.toggleAllPageRowsSelected(!!value),
  //       "aria-label": "Select all",
  //     }),
  //   cell: ({ row }) =>
  //     h(UCheckbox, {
  //       modelValue: row.getIsSelected(),
  //       "onUpdate:modelValue": (value: boolean | "indeterminate") =>
  //         row.toggleSelected(!!value),
  //       "aria-label": "Select row",
  //     }),
  // },
  {
    accessorKey: "index",
    header: ({ column }) => getHeader(column, "#", "left"),
    cell: ({ row }) => `${row.getValue("index")}`,
  },
  {
    accessorKey: "avatar",
    header: ({ column }) => getHeader(column, "ຊື່ ແລະ ນາມສະກຸນ", "left"),
    cell: ({ row }) => `${row.getValue("avatar")}`,
  },
  // {
  //   accessorKey: "firstName",
  //   header: ({ column }) => getHeader(column, "First Name", "left"),
  //   cell: ({ row }) => `${row.getValue("firstName")}`,
  // },
  // {
  //   accessorKey: "lastName",
  //   header: ({ column }) => getHeader(column, "Last Name", "left"),
  //   cell: ({ row }) => `${row.getValue("lastName")}`,
  // },
  {
    accessorKey: "email",
    header: ({ column }) => getHeader(column, "ອີເມວ", "left"),
    cell: ({ row }) => `${row.getValue("email")}`,
  },
  {
    accessorKey: "phone",
    header: ({ column }) => getHeader(column, "ເບີໂທ", "left"),
    cell: ({ row }) => `${row.getValue("phone")}`,
  },
  {
    accessorKey: "department",
    header: ({ column }) => getHeader(column, "ພະແນກ", "left"),
    cell: ({ row }) => `${row.getValue("department")}`,
  },
  {
    accessorKey: "branchCode",
    header: ({ column }) => getHeader(column, "ສາຂາ", "left"),
    cell: ({ row }) => `${row.getValue("branchCode")}`,
  },
  {
    accessorKey: "subBranchCode",
    header: ({ column }) => getHeader(column, "ສາຂາ ຫຼື ໜ່ວຍ ", "left"),
    cell: ({ row }) => `${row.getValue("subBranchCode")}`,
  },
  {
    accessorKey: "position",
    header: ({ column }) => getHeader(column, "ຕຳແໜ່ງ", "left"),
    cell: ({ row }) => `${row.getValue("position")}`,
  },
  {
    accessorKey: "status",
    header: ({ column }) => getHeader(column, "ສະຖານະ", "left"),
    cell: ({ row }) => {
      const color = {
        PENDING: "warning" as const,
        APPROVED: "success" as const,
        REJECTED: "danger" as const,
      }[row.getValue("status") as string];
      return h(
        UBage,
        {
          color,
          variant: "soft",
          class: "capitalize",
        },
        () => row.getValue("status"),
      );
    },
  },
  {
    id: "action",
    accessorKey: "Action",
    header: ({ column }) => getHeader(column, "Action", "right"),
    cell: ({ row }) => getDropdownActions(row.original),
  },
]);

const rowSelection = ref<Record<string, boolean>>({});

//methods

// const onSelect = (rows: TableRow<UserData>, e?: Event) => {
//   rows.toggleSelected(!rows.getIsSelected());

//   approveDisabled.value = rows.getIsSelected();
//   rejectDisabled.value = rows.getIsSelected();
//   deleteDisabled.value = rows.getIsSelected();
//   console.log(e);
// };

const generateAvartar = (user: UserData) => {
  return `https://api.dicebear.com/9.x/initials/svg?seed=${user.firstName} ${user.lastName}`;
};

const getHeader = (
  column: Column<UserData>,
  label: string,
  position: "left" | "right" = "left",
) => {
  const isPinned = column.getIsPinned();

  return h(UButton, {
    color: "neutral",
    variant: "ghost",
    label,
    icon: isPinned ? "i-lucide-pin-off" : "i-lucide-pin",
    class: "-mx-2.5",
    click() {
      column.pin(isPinned === position ? false : position);
    },
  });
};

const getDropdownActions = (user: UserData): DropdownMenuItem[][] => {
  return [
    [
      {
        label: "View",
        icon: "i-lucide-eye",
        class: "cursor-pointer",
        onSelect: () => handleView(user),
      },
    ],
    [
      {
        label: "Approve",
        icon: "i-lucide-check",
        class: "cursor-pointer",
        onSelect: () => handleApprove(user),
      },
    ],
    [
      {
        label: "Reject",
        icon: "i-lucide-x",
        class: "cursor-pointer",
        onSelect: () => handleReject(user),
      },
    ],
    // [
    //   {
    //     label: "Delete",
    //     icon: "i-lucide-trash",
    //     onSelect: () => handleDelete(user),
    //   },
    // ],
  ];
};

const formatDate = (date: string) => {
  if (!date) return "N/A";
  return new Date(date).toLocaleDateString("en-US", {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    timeZone: "UTC",
  });
};

const handleCurrentPageChange = (page: number) => {
  pagination.value.currentPage = page;
  refreshData();
};

const handleApprove = (user: UserData) => {};

const handleView = (user: any) => {
  router.push(`/admin/users/pending/${user.id}`);
};

const handleReject = (user: UserData) => {};

const handleDelete = (user: UserData) => {};

const gotoLogin = () => {
  router.push("/auth/login");
};

const refreshData = async (force: boolean = false) => {
  loading.value = true;
  try {
    await new Promise((_) => setTimeout(_, 500));
    if (force) {
      await forceRefreshUsers(0, 10);
    } else {
      await getRegisterUsers(true, 0, 10);
    }

    pageRefreshCount.value++;
  } catch (error) {
    console.log(error);
  } finally {
    loading.value = false;
  }
};

const initializedPendingUser = async (force: boolean = false) => {
  try {
    if (!isAuthenticated.value) {
      return await navigateTo("/auth/login");
    }

    if (force && !storeInitialized.value) {
      await getRegisterUsers(force, 0, 10);
    }
  } catch (error: any) {
    console.log(error.message);
  }
};

const checkForDataRefresh = () => {
  const shouldRefresh =
    document.referrer.includes("/auth/register") ||
    document.referrer.includes("/admin/users/pending/edit") ||
    document.referrer.includes("/admin/users/pending/approve") ||
    document.referrer.includes("/admin/users/pending/reject") ||
    document.referrer.includes("/admin/users/pending/delete") ||
    window.history.state?.refreshUsers === true;
  if (shouldRefresh) {
    (invalidateCache(), initializedPendingUser(true));
  }
};

//life cycle
onMounted(async () => {
  checkForDataRefresh();
  await initializedPendingUser();
});

//trigger
watch(
  () => route.path,
  (newPath, oldPath) => {
    if (
      newPath === "/admins/users/pending" &&
      oldPath &&
      (oldPath.includes("/admin/users/pending/edit") ||
        oldPath.includes("/admin/users/pending/approve") ||
        oldPath.includes("/admin/users/pending/reject") ||
        oldPath.includes("/admin/users/pending/delete"))
    ) {
      checkForDataRefresh();
    }
  },
);

watch(
  [isAuthenticated, authLoading],
  ([auth, load]) => {
    if (!load && auth && !storeInitialized.value) {
      initializedPendingUser(true);
    }
  },
  { immediate: true },
);

if (process.client) {
  document.addEventListener("visibilitychange", () => {
    if (!document.hidden && isAuthenticated.value) {
      refreshData(true);
    }
  });
}

if (process.dev) {
  watch(
    users,
    (newUsers) => {
      console.log("users changed:", newUsers?.data.data.length || 0);
    },
    { immediate: true },
  );

  watch(
    usersData,
    (newUserData) => {
      console.log("userData changed:", newUserData?.length || 0);
    },
    { immediate: true },
  );

  watch(
    isInitialized,
    (newIsInitialized) => {
      console.log("isInitialized changed:", newIsInitialized);
    },
    { immediate: true },
  );
}
</script>

<template>
  <div class="space-y-6 p-6">
    <!-- <div class="grid grid-cols-12">
      <VueSpinnerTail size="40" color="#08CB00" />
      <VueSpinnerPuff size="40" color="#08CB00" />
      <VueSpinnerRings size="40" color="#08CB00" />
      <VueSpinnerGears size="40" color="#08CB00" />
      <VueSpinnerOval size="40" color="#08CB00" />
      <VueSpinnerComment size="40" color="#08CB00" />
      <VueSpinnerOrbit size="40" color="#08CB00" />
      <VueSpinnerPie size="40" color="#08CB00" />
      <VueSpinnerHourglass size="40" color="#08CB00" />
      <VueSpinnerClock size="40" color="#08CB00" />
      <VueSpinnerIos size="40" color="#08CB00" />
    </div> -->
    <div
      v-if="$nuxt.$dev"
      class="mb-4 p-4 bg-gray-100 dark:bg-gray-800 rounde-lg"
    >
      <h3 class="font-bold mb-2">Debug Info:</h3>
      <p>Auth Loading: {{ authLoading }}</p>
      <p>Store Loading: {{ loading }}</p>
      <p>Store Initialized: {{ isInitialized }}</p>
      <p>Error: {{ error }}</p>
      <p>Raw users count: {{ usersData?.length || 0 }}</p>
      <p>Transformed userData count: {{ usersData?.length || 0 }}</p>
      <p>Auth Token exists: {{ !!token }}</p>
      <p>User authenticated: {{ isAuthenticated }}</p>
    </div>

    <!-- loading state -->
    <div
      v-if="shouldShowloading"
      class="flex items-center justify-center py-12"
    >
      <div class="text-center">
        <div
          class="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600 mx-auto mb-4"
        ></div>
        <p class="text-gray-600 dark:text-gray-400">
          {{ loadingMessage }}
        </p>
      </div>
    </div>

    <!-- Error state  -->
    <div v-else-if="error && !loading" class="text-center py-12">
      <UIcon
        name="i-heroicons-exclamation-triangle"
        class="w-12 h-12 text-red-400 mx-auto mb-4"
      />
      <h3 class="text-lg font-medium text-gray-900 dark:text-white mb-2">
        Failed to load users
      </h3>
      <p class="text-gray-600 dark:text-gray-400 mb-4">{{ error }}</p>
      <UButton @click.prevent="refreshData(true)" :loading="loading">
        Try Again
      </UButton>
    </div>

    <!-- Empty state when no auth-->
    <div v-else-if="!isAuthenticated" class="text-center py-12">
      <UIcon
        name="i-heroicons-shield-exclamation"
        class="w-12 h-12 text-yellow-400 mx-auto mb-4"
      />
      <h3 class="text-lg font-medium text-gray-900 dark:text-white mb-2">
        Authentication Required
      </h3>
      <p class="text-gray-600 dark:text-gray-400 mb-4">
        Please log in to access user management
      </p>
      <UButton @click="gotoLogin"> Go to Login </UButton>
    </div>

    <!-- Main content -->
    <div v-else-if="dataReady">
      <!-- header -->
      <div class="flex items-center justify-between mb-6">
        <div class="">
          <h1 class="text-2xl font-bold text-gray-900 dark:text-white">
            ຜູ້ໃຊ້ລະບົບທີ່ຍັງຄ້າງ ແລະ ລໍຖ້າອະນຸມັດ
          </h1>
          <p class="text-gray-600 dark:text-gray-400">
            ຈັດການຜູ້ໃຊ້ທີ່ຍັງຄ້າງແລະອະນຸມັດຫຼືປະຕິເສດພວກເຂົາ
          </p>
        </div>
        <div class="flex items-center justify-center space-x-4">
          <UButton
            @click="refreshData"
            :loading="loading"
            variant="outline"
            icon="i-heroicons-arrow-path"
          >
            Refresh
          </UButton>
        </div>
      </div>

      <!-- table -->
      <div
        class="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700"
      >
        <div class="flex px-4 py-3 border-b border-accented items-center">
          <UInput
            v-model="globalFilter"
            placeholder="Search users"
            class="max-w-sm"
            icon="i-heroicons-magnifying-glass"
          />
          <!-- <div class="mx-2 gap-1 flex">
            <UButton
              label="Approve"
              variant="outline"
              icon="i-heroicons-check"
              size="sm"
              :disabled="approveDisabled"
            />
            <UButton
              label="Reject"
              variant="outline"
              icon="i-heroicons-x-mark"
              size="sm"
              :disabled="rejectDisabled"
            />
            <UButton
              label="Delete"
              variant="outline"
              icon="i-heroicons-trash"
              size="sm"
              :disabled="deleteDisabled"
            />
          </div> -->
        </div>
        <UTable
          :columns="colums"
          :data="usersData"
          :loading="loading"
          v-model:global-filter="globalFilter"
          v-model:pagination="pagination"
          v-model:column-pinning="columnPinning"
          ref="table"
          size="small"
          :ui="{
            base: 'w-full',
            th: 'py-1',
            td: 'py-[.1rem] border-b border-gray-200 dark:border-gray-700',
          }"
        >
          <template #avatar-cell="{ row }">
            <div class="flex items-center">
              <UAvatar :src="row.original.avatar" size="xs" />
              <span class="ml-2">{{ row.original.firstName }}</span>
            </div>
          </template>
          <template #action-cell="{ row }">
            <UDropdownMenu :items="getDropdownActions(row.original)" size="sm">
              <UButton
                class="cursor-pointer"
                icon="i-heroicons-ellipsis-horizontal"
                color="neutral"
                variant="ghost"
                aria-label="Actions"
              />
            </UDropdownMenu>
          </template>
        </UTable>

        <div
          class="flex justify-end border-t border-gray-200 dark:border-gray-700 pt-4"
        >
          <UPagination
            :total="pagination.totalItems"
            :page-size="pagination.pageSize"
            :current-page="pagination.currentPage"
            @update:current-page="handleCurrentPageChange"
          >
          </UPagination>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped></style>
