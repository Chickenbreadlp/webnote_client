export default defineNuxtRouteMiddleware((to, from) => {
    if (import.meta.client && to.params['document'] !== from.params['document']) {
        console.log('clear');
        sessionStorage.removeItem('listScrollAnchor');
    }
})