<script setup lang="ts">
import { useUserRegisterStore } from "~/store/registerStore";
import { z } from "zod";
import type { StepperItem } from "@nuxt/ui";
import { useBranchStore } from "~/store/branchStore";

definePageMeta({
  layout: "admin-session",
  middleware: ["auth-guard", "admin-guard"],
});

const router = useRouter();
const route = useRoute();
const id = Number(route.params.id);

const stepperItems = [
  {
    slot: "personal" as const,
    label: "Personal Information",
    description: "Basic information of the user",
    icon: "i-lucide-user",
  },
  {
    slot: "assign" as const,
    label: "Assing Role",
    description: "Assign role to the user",
    icon: "i-lucide-shield-user",
  },
  {
    slot: "action" as const,
    label: "Actions",
    description: "Actions to perform on the user",
    icon: "i-lucide-user-check",
  },
] satisfies StepperItem[];

const stepper = useTemplateRef("stepper");

const { isAuthenticated, user, isLoading } = useAuth();

const store = useUserRegisterStore();
const {
  user: registerUser,
  loading: storeLoading,
  error,
  getInitialized,
} = storeToRefs(useUserRegisterStore());
const { getRegisterUsersById } = store;

const branchStore = useBranchStore();
const {
  branchItems,
  subBranchItems,
  getBranchName,
  initalized: branchInitialized,
} = storeToRefs(useBranchStore());
const { fetchBranchItem, fetchSubBranchItem, fetchBranchName } = branchStore;

const loading = ref(false);

const loadingMessage = computed(() => {
  if (!isAuthenticated.value) return "Authentication...";
  if (loading.value && !getInitialized.value) return "Loading user...";
  if (storeLoading.value) return "Refresh user";

  return "Loading...";
});

const shouldShowLoading = computed(
  () => (isLoading.value || storeLoading.value) && !getInitialized.value
);

const dataReady = computed(() => {
  return (
    isAuthenticated.value &&
    !isLoading.value &&
    !shouldShowLoading.value &&
    branchInitialized.value &&
    getInitialized.value
  );
});

const userData = computed(() => {
  if (!registerUser.value) return null;
  return registerUser.value;
});

const branchName = computed(() => {
  if (!getBranchName.value) return null;
  return getBranchName.value.branchName;
});

const ViewSchema = z.object({
  id: z.string(),
  firstName: z.string(),
  lastName: z.string(),
  username: z.string(),
  email: z.string(),
  phone: z.string(),
  branchCode: z.string(),
  subBranchCode: z.string(),
  department: z.string(),
  position: z.string(),
  password: z.string(),
  status: z.string(),
});

type Schema = z.output<typeof ViewSchema>;

const state = reactive<Partial<Schema>>({
  firstName: "",
  lastName: "",
  username: "",
  email: "",
  phone: "",
  branchCode: "",
  subBranchCode: "",
  department: "",
  position: "",
  status: "",
});

const isValid = computed(() => {
  try {
    ViewSchema.parse(state);
    return true;
  } catch {
    return false;
  }
});

const labelHandle = computed(() => {});

onBeforeMount(async () => {
  await fetchBranchName(userData.value?.branchCode as string);
});

onMounted(() => {
  getRegisterUsersById(id);
  fetchBranchItem();
  fetchBranchName(userData.value?.branchCode as string);
});
</script>

<template>
  <u-card class="w-full fill-height" variant="subtle">
    <template #header>
      <div class="text-center">
        <div class="flex items-center justify-center">
          <u-icon name="i-heroicons-user" class="h-8 w-8" />
          <span>View User</span>
        </div>
      </div>
    </template>

    <template #default>
      <!-- loading state -->

      {{ branchName }}
      <div
        v-if="shouldShowLoading"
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

      <!-- error state -->
      <div
        v-else-if="error && !loading"
        class="flex items-center justify-center py-12"
      >
        <div class="text-center">
          <div class="text-red-600 dark:text-red-400">
            <IconError class="h-8 w-8" />
          </div>
          <p class="text-gray-600 dark:text-gray-400">
            {{ error }}
          </p>
        </div>
      </div>

      <!-- empty state -->
      <div v-else-if="!userData" class="flex items-center justify-center py-12">
        <div class="text-center">
          <div class="text-red-600 dark:text-red-400">
            <IconError class="h-8 w-8" />
          </div>
          <VueSpinnerTail class="h-40 w-20" size="10" color="#08CB00"/>
          <span>Loading</span>
        </div>
      </div>

      <div v-else-if="dataReady" class="">
        <u-stepper disabled ref="stepper" :items="stepperItems" class="w-full">
          <template #personal>
            <u-form :state="state" :schema="ViewSchema" disabled>
              <div class="grid grid-cols-2 gap-5">
                <u-form-field name="firstName" label="ຊື່">
                  <u-input
                    icon="i-lucide-user"
                    class="w-full"
                    v-model="userData.firstName"
                  />
                </u-form-field>
                <u-form-field name="lastName" label="ນາມສະກຸນ">
                  <u-input class="w-full" v-model="userData.lastName" />
                </u-form-field>
              </div>
              <u-form-field name="username" label="ລະຫັດຜູ້ໃຊ້">
                <u-input
                  icon="i-lucide-user"
                  class="w-full"
                  v-model="userData.username"
                />
              </u-form-field>
              <div class="grid grid-cols-2 gap-5">
                <u-form-field name="email" label="ອີເມວ">
                  <u-input
                    icon="i-lucide-mail"
                    class="w-full"
                    v-model="userData.email"
                  />
                </u-form-field>
                <u-form-field name="phone" label="ເບີໂທ">
                  <u-input
                    icon="i-lucide-phone"
                    class="w-full"
                    v-model="userData.phone"
                  />
                </u-form-field>
              </div>
              <div class="grid grid-cols-2 gap-5">
                <u-form-field name="branchCode" label="ສາຂາ">
                  <u-input
                    icon="i-lucide-building"
                    class="w-full"
                    v-model="userData.branchCode"
                  />
                </u-form-field>
                <u-form-field name="subBranchCode" label="ສາຂາ ຫຼື ໜ່ວຍ">
                  <u-input
                    icon="i-lucide-building"
                    class="w-full"
                    v-model="userData.subBranchCode"
                  />
                </u-form-field>
              </div>
              <div class="grid grid-cols-2 gap-5">
                <u-form-field name="department" label="ພະແນກ">
                  <u-input
                    icon="i-lucide-building"
                    class="w-full"
                    v-model="userData.department"
                  />
                </u-form-field>
                <u-form-field name="position" label="ຕຳແໜ່ງ">
                  <u-input
                    icon="i-lucide-briefcase"
                    class="w-full"
                    v-model="userData.position"
                  />
                </u-form-field>
              </div>
            </u-form>
          </template>
        </u-stepper>
      </div>
    </template>
    <template #footer>
      <div class="flex gap-2 justify-end items-end">
        <UButton
          variant="outline"
          leading-icon="i-lucide-arrow-left"
          :disabled="!stepper?.hasPrev"
          @click="stepper?.prev()"
          class="cursor-pointer"
          >Back</UButton
        >
        <UButton
          leading-icon="i-lucide-arrow-right"
          class="cursor-pointer"
          :disabled="!stepper?.hasNext"
          @click="stepper?.next()"
          variant="outline"
          >Next</UButton
        >
      </div>
    </template>
  </u-card>
</template>

<style scoped></style>
