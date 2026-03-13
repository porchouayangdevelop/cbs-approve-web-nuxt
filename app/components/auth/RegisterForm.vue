<template>
  <div class="w-full max-w-md mx-auto">
    <UCard class="shadow-xl">
      <template #header>
        <div class="text-center">
          <h3 class="text-lg font-semibold text-gray-900 dark:text-white">
            {{ title || "Create Account" }}
          </h3>
          <p class="text-sm text-gray-600 dark:text-gray-400">
            {{ subtitle || "Fill in your information to get started" }}
          </p>
        </div>
      </template>

      <UForm
        :schema="registerSchema"
        :state="registerForm"
        @submit="handleRegister"
        class="space-y-4"
      >
        <!-- Personal Information -->
        <div class="grid grid-cols-2 gap-2">
          <UFormField label="ຊື່" name="firstName" required>
            <UInput
              v-model="registerForm.firstName"
              type="text"
              :placeholder="firstNamePlaceholder || 'ປ້ອນຊື່'"
              icon="i-heroicons-user"
              size="lg"
              :loading="loading"
              class="w-full"
              color="success"
              highlight
            />
          </UFormField>

          <UFormField label="ນາມສະກຸນ" name="lastName" required>
            <UInput
              v-model="registerForm.lastName"
              type="text"
              :placeholder="lastNamePlaceholder || 'ນາມສະກຸນ'"
              size="lg"
              :loading="loading"
              class="w-full"
              color="success"
              highlight
            />
          </UFormField>
        </div>

        <!-- Username Field -->
        <UFormField label="ລະຫັດພະນັກງານ" name="username" required>
          <UInput
            v-model="registerForm.username"
            type="text"
            :placeholder="usernamePlaceholder || 'ປ້ອນລະຫັດພະນັກງານ'"
            icon="i-heroicons-at-symbol"
            size="lg"
            :loading="loading"
            class="w-full"
          />
        </UFormField>

        <!-- Email Field -->
        <UFormField label="ອີເມວ" name="email" required>
          <UInput
            v-model="registerForm.email"
            type="email"
            :placeholder="emailPlaceholder || 'ປ້ອນອີເມວ'"
            icon="i-heroicons-envelope"
            size="lg"
            :loading="loading"
            class="w-full"
          />
        </UFormField>

        <!-- Phone Field (Optional) -->
        <UFormField label="ເບີໂທຕິດຕໍ່" name="phone">
          <UInput
            v-model="registerForm.phone"
            type="tel"
            :placeholder="phonePlaceholder || 'ປ້ອນເບີໂທຕິດຕໍ່ (optional)'"
            icon="i-heroicons-phone"
            size="lg"
            :loading="loading"
            class="w-full"
          />
        </UFormField>

        <div class="grid grid-cols-2 gap-2">
          <u-form-field label="ລະຫັດສາຂາ" name="branchCode" required>
            <u-select-menu
              :search-input="{
                placeholder: 'ເລືອກສາຂາ',
                icon: 'i-heroicons-magnifying-glass',
              }"
              v-model="registerForm.branchCode"
              :placeholder="branchCodePlacehloder || 'ເລືອກສາຂາ'"
              class="w-full"
              value-key="branchCode"
              label-key="branchName"
              :items="branchCodeItems"
              @update:model-value="handleChangeBranchCode"
            >
            </u-select-menu>
          </u-form-field>

          <u-form-field
            :label="getSubBranchLabel"
            name="subBranchCode"
            required
          >
            <u-select-menu
              :search-input="{
                placeholder: 'ເລືອກໜ່ວຍ',
                icon: 'i-heroicons-magnifying-glass',
              }"
              :disabled="isSubBranchDisabled"
              :loading="props.subBranchLoading"
              :placeholder="getSubBranchPlaceholder"
              class="w-full"
              v-model="registerForm.subBranchCode"
              :items="subBranchCodeItems"
              value-key="sub_branch_code"
              label-key="branch_local_name"
            >
            </u-select-menu>
          </u-form-field>
        </div>

        <!-- Department Field (Optional) -->
        <UFormField label="ພະແນກ" name="department" required>
          <u-select-menu
            :search-input="{
              placeholder: 'ເລືອກພະແນກ',
              icon: 'i-lucide-user-search',
            }"
            :disabled="isDepartmentDisabled"
            v-model="registerForm.department"
            :placeholder="departmentPlaceholder || 'ເລືອກພະແນກ'"
            icon="i-heroicons-building-office"
            value-key="depCode"
            label-key="depDesc_local"
            :items="departmentItems"
            size="lg"
            :loading="loading"
            class="w-full"
          />
        </UFormField>

        <!-- Position Field (Optional) -->
        <UFormField label="ຕຳແໜ່ງ" name="position" required>
          <u-select-menu
            :search-input="{
              placeholder: 'ເລືອກຕຳແໜ່ງ',
              icon: 'i-lucide-user-search',
            }"
            :disabled="isPositionDisabled"
            v-model="registerForm.position"
            :placeholder="positionPlaceholder || 'ເລືອກຕຳແໜ່ງ'"
            icon="i-heroicons-briefcase"
            value-key="eng_position"
            label-key="local_position"
            :items="positionItems"
            size="lg"
            :loading="loading"
            class="w-full"
          />
        </UFormField>

        <!-- Password Field -->
        <UFormField label="ລະຫັດ" name="password" required>
          <UInput
            v-model="registerForm.password"
            :type="showPassword ? 'text' : 'password'"
            :placeholder="passwordPlaceholder || 'ສ້າງລະຫັດຜ່ານ'"
            icon="i-heroicons-lock-closed"
            size="lg"
            :loading="loading"
            class="w-full"
          >
            <template #trailing>
              <UButton
                variant="ghost"
                size="xs"
                :icon="
                  showPassword ? 'i-heroicons-eye-slash' : 'i-heroicons-eye'
                "
                @click="showPassword = !showPassword"
              />
            </template>
          </UInput>
        </UFormField>

        <!-- Password Strength Indicator -->
        <div v-if="registerForm.password" class="space-y-2">
          <div class="flex justify-between items-center">
            <span class="text-xs text-gray-600 dark:text-gray-400"
              >Password strength</span
            >
            <span
              :class="[
                'text-xs font-medium',
                passwordStrength.score >= 3
                  ? 'text-green-600'
                  : passwordStrength.score >= 2
                    ? 'text-yellow-600'
                    : 'text-red-600',
              ]"
            >
              {{ passwordStrength.label }}
            </span>
          </div>
          <div class="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
            <div
              :class="[
                'h-2 rounded-full transition-all duration-300',
                passwordStrength.score >= 3
                  ? 'bg-green-500'
                  : passwordStrength.score >= 2
                    ? 'bg-yellow-500'
                    : 'bg-red-500',
              ]"
              :style="{ width: `${(passwordStrength.score / 4) * 100}%` }"
            ></div>
          </div>
        </div>

        <!-- Terms and Conditions -->
        <UFormField name="acceptTerms" required>
          <UCheckbox v-model="registerForm.acceptTerms" class="cursor-pointer">
            <template #label>
              <span class="text-sm text-gray-700 dark:text-gray-300">
                ຂ້ອຍຕົກລົງເຫັນດີກັບ
                <UButton
                  variant="link"
                  size="xs"
                  @click="$emit('view-terms')"
                  class="p-0 h-auto text-blue-600 hover:text-blue-500"
                >
                  ເງື່ອນໄຂການໃຫ້ບໍລິການ
                </UButton>
                ແລະ
                <UButton
                  variant="link"
                  size="xs"
                  @click="$emit('view-privacy')"
                  class="p-0 h-auto text-blue-600 hover:text-blue-500"
                >
                  ນະໂຍບາຍຄວາມເປັນສ່ວນຕົວ
                </UButton>
              </span>
            </template>
          </UCheckbox>
        </UFormField>

        <!-- Error Message -->
        <div
          v-if="errorMessage"
          class="p-3 rounded-lg bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800"
        >
          <div class="flex items-center">
            <UIcon
              name="i-heroicons-exclamation-circle"
              class="w-5 h-5 text-red-500 mr-2"
            />
            <span class="text-sm text-red-700 dark:text-red-400">{{
              errorMessage
            }}</span>
          </div>
        </div>

        <!-- Submit Button -->
        <UButton
          type="submit"
          block
          size="lg"
          :loading="loading"
          :disabled="loading || !isFormValid"
          class="cursor-pointer bg-blue-600 hover:bg-blue-700 focus:ring-blue-500"
          color="blue"
        >
          <template #leading>
            <UIcon v-if="!loading" name="i-heroicons-user-plus" />
          </template>
          <span v-if="!loading">{{ submitText || "Create Account" }}</span>
          <span v-else>{{ loadingText || "Creating account..." }}</span>
        </UButton>
      </UForm>

      <!-- Account Creation Info -->
      <div
        class="mt-6 p-3 bg-blue-50 dark:bg-blue-900/20 rounded-lg border border-blue-200 dark:border-blue-800"
      >
        <div class="flex items-start space-x-2">
          <UIcon
            name="i-heroicons-information-circle"
            class="w-4 h-4 text-blue-500 mt-0.5"
          />
          <div class="text-xs text-blue-700 dark:text-blue-300">
            <p class="font-medium">ການຢັ້ງຢືນບັນຊີ</p>
            <p>
              ບັນຊີຂອງທ່ານຈະຖືກກວດສອບ ແລະເປີດໃຊ້ໂດຍຜູ້ເບິ່ງແຍງລະບົບ.
              ທ່ານຈະໄດ້ຮັບອີເມວຢືນຢັນເມື່ອໄດ້ຮັບການອະນຸມັດ.
            </p>
          </div>
        </div>
      </div>

      <!-- Login Link -->
      <div
        v-if="showLoginLink"
        class="mt-6 pt-4 border-t border-gray-200 dark:border-gray-700"
      >
        <div class="text-center text-sm">
          <span class="text-gray-600 dark:text-gray-400"
            >ມີບັນຊີຢູ່ແລ້ວບໍ?
          </span>
          <UButton
            variant="link"
            size="xs"
            @click="$emit('login')"
            class="text-blue-600 hover:text-blue-500"
          >
            ເຂົ້າສູ່ລະບົບທີ່ນີ້
          </UButton>
        </div>
      </div>
    </UCard>
  </div>
</template>

<script setup lang="ts">
import { z } from "zod";
import type {
  BranchCodeItems,
  Departments,
  Positions,
  SubBranchCodeItems,
} from "~/types/branch.client";
import type { RegisterCredentials } from "~/types/user.client";
// props
interface Props {
  title?: string;
  subtitle?: string;
  firstNamePlaceholder?: string;
  lastNamePlaceholder?: string;
  usernamePlaceholder?: string;
  emailPlaceholder?: string;
  phonePlaceholder?: string;
  departmentPlaceholder?: string;
  positionPlaceholder?: string;
  branchCodePlacehloder?: string;
  subBranchCodePlacehloder?: string;
  passwordPlaceholder?: string;
  submitText?: string;
  loadingText?: string;
  showLoginLink?: boolean;
  showHelpLinks?: boolean;

  branchCodeItems?: BranchCodeItems[];
  subBranchCodeItems?: SubBranchCodeItems[];
  departmentItems?: Departments[];
  positionItems?: Positions[];
  subBranchLoading?: boolean;
}

const props = withDefaults(defineProps<Props>(), {
  showLoginLink: true,
  showHelpLinks: true,

  branchCodeItems: () => [],
  subBranchCodeItems: () => [],
  departmentItems: () => [],
  positionItems: () => [],
  subBranchLoading: false,
});

// Emits
const emit = defineEmits<{
  register: [credentials: RegisterCredentials];
  login: [];
  help: [];
  contact: [];
  "view-terms": [];
  "view-privacy": [];
  "branch-changed": [branchCode: string];
  change: [evt: Event];
}>();

// State
const registerForm = ref({
  firstName: "",
  lastName: "",
  username: "",
  email: "",
  phone: "",
  branchCode: "",
  subBranchCode: "",
  department: "",
  position: "",
  password: "",
  status: "P",
  acceptTerms: false,
});

const loading = ref(false);
const showPassword = ref(false);
const errorMessage = ref("");

//getters
const isSubBranchDisabled = computed(() => !registerForm.value.branchCode);
const isDepartmentDisabled = computed(() => !registerForm.value.branchCode);
const isPositionDisabled = computed(() => !registerForm.value.department);

const getSubBranchLabel = computed(() => {
  switch (registerForm.value.branchCode) {
    case "400100":
      return "ລະຫັດສາຂາ";
    case "400200":
    case "400300":
    case "400400":
    case "400500":
    case "400600":
    case "400700":
    case "400800":
    case "400900":
    case "401000":
    case "401100":
    case "401200":
    case "401300":
    case "401400":
    case "401500":
    case "401600":
    case "401700":
    case "401800":
      return "ລະຫັດຫນ່ວຍ";
    default:
      return "ລະຫັດສາຂາ ແລະ ຫນ່ວຍ";
  }
});

const getSubBranchPlaceholder = computed(() => {
  if (props.subBranchLoading) {
    return "ກຳລັງໂຫຼດ...";
  }
  if (!registerForm.value.branchCode) {
    return "ເລືອກສາຂາກ່ອນ";
  }
  if (registerForm.value.branchCode === "400100") {
    return "ເລືອກສາຂາ";
  }
  return props.subBranchCodePlacehloder || "ເລືອກຫນ່ວຍ";
});

// Validation schema
const registerSchema = z.object({
  firstName: z.string().min(3, "ກະລຸນາໃສ່ຊື່ຂອງທ່ານ ຫຼືບໍ່ຄວນຫວ່າງເປົ່າ."),
  lastName: z.string().min(2, "ກະລຸນາໃສ່ນາມສະກຸນຂອງທ່ານ ຫຼືບໍ່ຄວນຫວ່າງເປົ່າ."),
  username: z
    .string()
    .min(5, "ລະຫັດພະນັກງານຕ້ອງມີຢ່າງໜ້ອຍ 5 ຕົວອັກສອນ.")
    .max(8, "ລະຫັດພະນັກງານຕ້ອງບໍ່ໃຫ້ຫລາຍກວ່າ 8 ຕົວອັກສອນ."),
  // .regex(
  //   /^[a-zA-Z0-9_]+$/,
  //   "Username can only contain letters, numbers, and underscores."
  // ),
  email: z
    .string()
    .email("ກະລຸນາໃສ່ທີ່ຢູ່ອີເມວທີ່ຖືກຕ້ອງ.")
    .regex(
      /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/,
      "ກະລຸນາໃສ່ທີ່ຢູ່ອີເມວທີ່ຖືກຕ້ອງ.",
    ),
  phone: z.string().optional(),
  branchCode: z
    .string()
    .min(6, "ລະຫັດສາຂາ ຫຼື ຫນ່ວຍຕ້ອງມີຢ່າງໜ້ອຍ 6 ຕົວອັກສອນ."),
  subBranchCode: z.string().min(6, "ລະຫັດຫນ່ວຍຕ້ອງມີຢ່າງໜ້ອຍ 6 ຕົວອັກສອນ."),
  department: z.string().min(1, "ລະຫັດພະແນກຕ້ອງມີຢ່າງໜ້ອຍ 1 ຕົວອັກສອນ."),
  position: z.string().min(1, "ຕຳແໜ່ງຕ້ອງມີຢ່າງໜ້ອຍ 1 ຕົວອັກສອນ."),
  password: z
    .string()
    .min(8, "ລະຫັດຜ່ານຕ້ອງມີຢ່າງໜ້ອຍ 8 ຕົວອັກສອນ.")
    .regex(
      /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[\W_]).+$/,
      "ລະຫັດຜ່ານຕ້ອງມີຕົວພິມໃຫຍ່, ຕົວພິມນ້ອຍ, ຕົວເລກ, ແລະຕົວອັກສອນພິເສດ",
    ),
  status: z.string().optional(),
  acceptTerms: z
    .boolean()
    .refine((val) => val === true, "ທ່ານຕ້ອງຍອມຮັບຂໍ້ກໍານົດແລະເງື່ອນໄຂ."),
});

// Computed
const isFormValid = computed(() => {
  try {
    registerSchema.parse(registerForm.value);
    return true;
  } catch {
    return false;
  }
});

const passwordStrength = computed(() => {
  const password = registerForm.value.password;
  if (!password) return { score: 0, label: "Very weak" };

  let score = 0;

  if (password.length >= 8) score++;
  if (/[a-z]/.test(password) && /[A-Z]/.test(password)) score++;
  if (/\d/.test(password)) score++;
  if (/[^a-zA-Z\d]/.test(password)) score++;

  const labels = ["Very weak", "Weak", "Fair", "Good", "Strong"];
  return {
    score,
    label: labels[score] || "Very weak",
  };
});

const handleChangeBranchCode = (branchCode: string) => {
  try {
    if (!branchCode) {
      errorMessage.value = "BranchCode is empty";
      return;
    }

    registerForm.value.subBranchCode = "";
    emit("branch-changed", branchCode);
    errorMessage.value = "";
  } catch (error) {
    if (error instanceof z.ZodError) {
      errorMessage.value = error.message;
    } else {
      errorMessage.value = "There was an error" + error;
    }
  }
};

// Methods
const handleRegister = async () => {
  if (!isFormValid.value) return;

  loading.value = true;
  errorMessage.value = "";

  try {
    // Validate form data
    const validatedData = registerSchema.parse(registerForm.value);

    // Emit register event to parent
    emit("register", validatedData);
  } catch (error) {
    if (error instanceof z.ZodError) {
      errorMessage.value = error.message;
    } else {
      errorMessage.value = "There was an error creating your account.";
    }
    console.error("Register form error:", error);
  } finally {
    loading.value = false;
  }
};

// Reset form method
const resetForm = () => {
  registerForm.value = {
    firstName: "",
    lastName: "",
    username: "",
    email: "",
    phone: "",
    branchCode: "",
    subBranchCode: "",
    department: "",
    position: "",
    password: "",
    status: "",
    acceptTerms: false,
  };
  errorMessage.value = "";
  showPassword.value = false;
};

// Set loading state (for parent component)
const setLoading = (state: boolean) => {
  loading.value = state;
};

// Set error message (for parent component)
const setError = (message: string) => {
  errorMessage.value = message;
};

watch(
  () => registerForm.value.branchCode,
  (newB, oldB) => {
    if (newB !== oldB) {
      registerForm.value.subBranchCode = "";
    }
  },
);

// Expose methods to parent
defineExpose({
  resetForm,
  setLoading,
  setError,
});
</script>
