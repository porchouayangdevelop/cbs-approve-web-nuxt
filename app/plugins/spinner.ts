
import {VueSpinnersPlugin}  from  'vue3-spinners';
export default defineNuxtPlugin(nuxtApp => {
    nuxtApp.vueApp.use(VueSpinnersPlugin);
    nuxtApp.vueApp.component('spinner', VueSpinnersPlugin);
})
