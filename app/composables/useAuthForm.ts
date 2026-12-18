// Sign in and Sign up share what was typed: switching between the two keeps the email
// and the password. Only in the memory of the open page (useState) — not in the
// browser's storage, not in the address; gone on reload. Cleared once signed in.
export function useAuthForm() {
  const email = useState('auth-email', () => '')
  const password = useState('auth-password', () => '')
  function clear() {
    email.value = ''
    password.value = ''
  }
  return { email, password, clear }
}
