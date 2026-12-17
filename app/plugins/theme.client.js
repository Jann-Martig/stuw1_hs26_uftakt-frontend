// The appearance (Graphit / Hell, public/theme.js) is saved per account: tell it who
// is signed in, so it can pick that account's choice (signed out: the device decides).
export default defineNuxtPlugin(() => {
  const user = useSupabaseUser()
  watch(
    () => user.value?.email ?? null,
    email => window.uftaktTheme?.setAccount(email),
    { immediate: true },
  )
})
