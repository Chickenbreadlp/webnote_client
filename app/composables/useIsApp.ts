export const useIsApp = () => {
    return computed(() => navigator && navigator.userAgent.includes('wnApp/'))
}