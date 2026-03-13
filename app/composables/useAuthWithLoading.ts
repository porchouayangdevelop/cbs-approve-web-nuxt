import type { Credentials as LoginCredentials } from "~/composables/useAuth";
import type { RegisterCredentials } from "~/app/types/user.client";

export const useAuthWithLoading = () => {
  const auth = useAuth();
  const loading = useLoadingScreen();

  const loginWithLoading = async (credentials: LoginCredentials) => {
    await loading.withLoading(
      () => auth.login(credentials),
      loading.scenarios.auth("login")
    );
  };

  const logoutWithLoading = async () => {
    await loading.withLoading(
      () => auth.logout(),
      loading.scenarios.auth("logout")
    );
  };

  const registerWithLoading = async (credentials: RegisterCredentials) => {
    const steps = computed(() => [
      { name: "Validate", message: "Validating registration data..." },
      { name: "Create", message: "Creating your account..." },
      { name: "Setup", message: "Setting up your profile..." },
      { name: "Complete", message: "Finalizing registration..." },
    ]);

    await loading.withSteps(
      steps.value,
      async (updateStep) => {
        updateStep(0);

        await new Promise((_) => setTimeout(_, 5000));
        updateStep(1);

        await new Promise((_) => setTimeout(_, 5000));
        updateStep(2);

        await new Promise((_) => setTimeout(_, 5000));
        updateStep(3);
      },
      {
        overlay: true,
        animationType: "blocks",
      }
    );
  };

  return {
    ...auth,
    loginWithLoading,
    logoutWithLoading,
    registerWithLoading,
  };
};
