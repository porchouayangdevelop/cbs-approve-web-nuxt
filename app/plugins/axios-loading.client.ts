export default defineNuxtPlugin((nuxtApp) => {
  const { $api, $authApi, $branchAPI, $userAPI } = useNuxtApp();
  const gloabalLoading = useGlobalLoadingScreen();

  let activeRequests = 0;
  let loadingTimeout: NodeJS.Timeout | null = null;

  const showLoading = () => {
    if (loadingTimeout) {
      clearTimeout(loadingTimeout);
    }

    loadingTimeout = setTimeout(() => {
      gloabalLoading.show({
        message: "Processing request...",
        subMessage: "please wait while we fetch your data",
        animationType: "pulse",
        overlay: true,
      });
    }, 300);
  };

  const hideLoading = () => {
    if (loadingTimeout) {
      clearTimeout(loadingTimeout);
      loadingTimeout = null;
    }
    gloabalLoading.hide();
  };

  const apis = [$api, $authApi, $branchAPI, $userAPI].filter(Boolean);

  apis.forEach((api) => {
    api.interceptors.request.use(
      (config) => {
        activeRequests++;
        if (activeRequests === 1) {
          showLoading();
        }
        return config;
      },
      (error) => {
        activeRequests = Math.max(0, activeRequests - 1);
        if (activeRequests === 0) {
          hideLoading();
        }
        return Promise.reject(error);
      }
    );

    api.interceptors.response.use(
      (response) => {
        activeRequests = Math.max(0, activeRequests - 1);
        if (activeRequests === 0) {
          hideLoading();
        }
        return response;
      },
      (error) => {
        activeRequests = Math.max(0, activeRequests - 1);
        if (activeRequests === 0) {
          hideLoading();
        }
        return Promise.reject(error);
      }
    );
  });
});
