export default defineNuxtPlugin((nuxtApp) => {
  const gloabalLoading = useGlobalLoadingScreen();

  const router = useRouter();

  router.beforeEach((to, from) => {
    const shouldShowLoading =
      to.path.startsWith("/login") ||
      to.path.startsWith("/register") ||
      to.path.startsWith("/forgot-password") ||
      to.path.startsWith("/reset-password") ||
      to.path.startsWith("/verify-email") ||
      to.path.startsWith("/verify-otp") ||
      to.path.startsWith("/change-password") ||
      to.path.startsWith("/change-email") ||
      to.path.startsWith("/change-phone") ||
      to.path.startsWith("/change-address") ||
      to.path.startsWith("/change-username") ||
      to.path.startsWith("/change-password") ||
      to.path.startsWith("/change-email") ||
      to.path.startsWith("/change-phone") ||
      to.path.startsWith("/change-address") ||
      to.path.startsWith("/change-username") ||
      to.path.startsWith("/change-password") ||
      to.path.startsWith("/change-email") ||
      to.path.startsWith("/change-phone") ||
      to.path.startsWith("/admin") ||
      to.path.startsWith("/checker") ||
      to.path.startsWith("/users");

    if (shouldShowLoading && to.path !== from.path) {
      gloabalLoading.show({
        message: "Loading...",
        subMessage: "Please wait a moment",
        animationType: "pulse",
        overlay: true,
      });
    }
  });

  router.afterEach(() => {
    // Hide loading after navigation
    nextTick(() => {
      setTimeout(() => {
        gloabalLoading.hide();
      }, 100);
    });
  });

  return {
    provide: {
      loading: gloabalLoading,
    },
  };
});
