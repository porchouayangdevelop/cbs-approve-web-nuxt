import type {
  RegisterCredentials,
  GetUsers,
  UsersReponse,
  UserData,
  UserResponse,
} from "~/app/types/user.client";

export const useUserRegisterStore = defineStore("userRegisterStore", () => {
  //state
  const credential = ref<RegisterCredentials>({
    firstName: "",
    lastName: "",
    username: "",
    email: "",
    phone: "",
    department: "",
    branchCode: "",
    subBranchCode: "",
    position: "",
    password: "",
    status: "PENDING",
    acceptTerms: false,
  });
  const users = ref<UsersReponse>({
    statusType: "",
    status: "",
    message: "",
    data: {
      totalItems: 0,
      data: [] as UserData[],
      totalPages: 0,
      currentPage: 0,
    },
    timestamp: "",
  });
  const user = ref<UserData>();
  const error = ref<string | null>(null);
  const loading = ref<boolean>(false);
  const initalized = ref<boolean>(false);

  //getters
  const getUsers = computed(() => users.value);
  const getUser = computed(() => user.value);
  const getCredential = computed(() => credential.value);
  const getError = computed(() => error.value);
  const getLoading = computed(() => loading.value);
  const getInitialized = computed(() => initalized.value);

  //actions
  const clearError = () => (error.value = null);
  const resetInitialization = () => (initalized.value = false);

  //fetch data when admin authenticated

  const waitForAuth = async (): Promise<boolean> => {
    const { user, isAuthenticated, isLoading } = useAuth();
    const { isTokenExpired } = useJWTDecoder();

    while (isLoading.value) {
      await new Promise((_) => setTimeout(_, 100));
    }

    const token = useCookie("access_token").value;
    if (!token || isTokenExpired(token) || !isAuthenticated.value) {
      return false;
    }

    return true;
  };

  const forceRefreshUsers = async (
    page: number,
    size: number
  ): Promise<UsersReponse> => {
    try {
      loading.value = true;
      clearError();

      const authReady = await waitForAuth();
      if (!authReady) {
        throw new Error("User is not authenticated");
      }

      const { $userAPI } = useNuxtApp();
      const { data } = await $userAPI.get<UsersReponse>(
        `getAllRegisters?page=${page}&size=${size}`
      );

      if (data) {
        users.value = data;
      }
      return users.value;
    } catch (error: any) {
      error.value = error.message || "An error occurred while fetching users";
      throw error;
    } finally {
      loading.value = false;
    }
  };

  const registerUser = async (
    credential: RegisterCredentials
  ): Promise<void> => {
    try {
      loading.value = true;
      clearError();
      const { $userAPI } = useNuxtApp();
      const initialCredential: RegisterCredentials = {
        firstName: credential.firstName,
        lastName: credential.lastName,
        username: credential.username,
        email: credential.email,
        phone: credential.phone,
        branchCode: credential.branchCode,
        subBranchCode: credential.subBranchCode,
        department: credential.department,
        position: credential.position,
        password: credential.password,
        status: "P",
      };
      const { data } = await $userAPI.post<RegisterCredentials>(
        `createRegister`,
        initialCredential
      );
      initalized.value = true;
    } catch (error: any) {
      error.value = error.message || "An error occurred while registering";
    } finally {
      loading.value = false;
    }
  };

  const getRegisterUsers = async (
    force: boolean = false,
    page: number,
    size: number
  ): Promise<UsersReponse> => {
    try {
      if (loading.value && !force) {
        while (loading.value) {
          await new Promise((_) => setTimeout(_, 100));
        }
        return users.value;
      }

      if (force || !initalized.value) {
        loading.value = true;
        clearError();
        console.log(
          "🔍 Starting to fetch users...",
          force ? "(Forced)" : "(Normal)"
        );

        resetInitialization();
        const authReady = await waitForAuth();
        if (!authReady) {
          throw new Error("User is not authenticated");
        }

        const { $userAPI } = useNuxtApp();
        const response = await $userAPI.get<UsersReponse>(
          `getAllRegisters?page=${page}&size=${size}`
        );
        users.value = response.data;
        initalized.value = true;

        return users.value;
      }
      return users.value;
    } catch (error: any) {
      error.value = error.message || "An error occurred while fetching users";
      throw error;
    } finally {
      loading.value = false;
    }
  };

  const getRegisterUsersById = async (id: number) => {
    try {
      if (loading.value) {
        while (loading.value) {
          await new Promise((_) => setTimeout(_, 100));
        }
        return user.value;
      }

      if (!initalized.value) {
        loading.value = true;
        clearError();
        resetInitialization();
        const authReady = await waitForAuth();
        if (!authReady) {
          throw new Error("User is not authenticated");
        }

        const { $userAPI } = useNuxtApp();
        const { data } = await $userAPI.get<UserResponse>(
          `getRegisterDataById/${id}`
        );
        user.value = data.data;
        initalized.value = true;
      }
      return user.value;
    } catch (error: any) {
      error.value = error.message || "An error occurred while fetching users";
      throw error;
    } finally {
      loading.value = false;
    }
  };

  const approveUser = async (
    credential: RegisterCredentials
  ): Promise<void> => {
    try {
      loading.value = true;
      clearError();

      const authReady = await waitForAuth();
      if (!authReady) {
        throw new Error("User is not authenticated");
      }

      const { $userAPI } = useNuxtApp();
      await $userAPI.post<RegisterCredentials>(
        `updateRegisterData`,
        credential
      );
      initalized.value = true;
    } catch (error: any) {
      error.value = error.message || "An error occurred while approving user";
      throw error;
    } finally {
      loading.value = false;
    }
  };

  const updateRegister = async (
    credentials: RegisterCredentials
  ): Promise<void> => {
    try {
      loading.value = true;
      clearError();

      const authReady = await waitForAuth();
      if (!authReady) {
        throw new Error("User is not authenticated");
      }

      const { $userAPI } = useNuxtApp();
      const { data } = await $userAPI.patch<RegisterCredentials>(
        `updateRegisterData`,
        credentials
      );
      initalized.value = true;
    } catch (error: any) {
      error.value =
        error.message || "An error occurred while updating register";
    } finally {
      loading.value = false;
    }
  };

  const deleteRegister = async (id: number) => {
    try {
      loading.value = true;
      clearError();

      const authReady = await waitForAuth();
      if (!authReady) {
        throw new Error("User is not authenticated");
      }

      const { $userAPI } = useNuxtApp();
      const { data } = await $userAPI.delete(`deleteRegisterDataById/${id}`);
      initalized.value = true;
    } catch (error: any) {
      error.value =
        error.message || "An error occurred while deleting register";
    } finally {
      loading.value = false;
    }
  };

  const invalidateCache = () => {
    initalized.value = false;
    users.value.data.data.length = 0;
  };

  return {
    //state
    credential,
    error,
    loading,
    initalized,
    user,
    users,

    //getters
    getUsers,
    getUser,
    getCredential,
    getError,
    getLoading,
    getInitialized,

    //actions
    registerUser,
    getRegisterUsers,
    getRegisterUsersById,
    approveUser,
    updateRegister,
    deleteRegister,
    invalidateCache,
    forceRefreshUsers,
  };
});
