<!--
- E-Mail change
- Password change
- Account deletion
- Sign out
-->

<script setup lang="ts">
const supabase = useSupabaseClient()
const user = useSupabaseUser()


const newEmail = ref('')
const currentPassword = ref('')
const newPassword = ref('')




async function signOut() {
  await supabase.auth.signOut()
  await navigateTo('/login')
}

async function deleteAccount() {
  if (!confirm('Delete your account?')) return

  const { error } = await supabase.rpc('delete_user')
  if (error) return alert(error.message)

  await supabase.auth.signOut()
  await navigateTo('/login')
}


async function changeEmail() {
  // Supabase sends a confirmation link; the change only applies after clicking it
  const { error } = await supabase.auth.updateUser(
    { email: newEmail.value },
    { emailRedirectTo: `${window.location.origin}/confirm` },
  )
  if (error) return alert(error.message)
  alert('Check your inbox — we sent you a link to confirm the new e-mail address.')
  newEmail.value = ''
}

async function changePassword() {
  // check current password first
  const { error: authError } = await supabase.auth.signInWithPassword({
    email: user.value?.email ?? '',
    password: currentPassword.value,
  })
    if (authError) return alert('Current password is incorrect.')

    const { error } = await supabase.auth.updateUser({ password: newPassword.value })
  if (error) return alert(error.message)
  alert('Password updated.')
  currentPassword.value = ''
  newPassword.value = ''
}



</script>
<template>
    <div class="login-wrapper bg-gray-300">
        <div class="login-card">
            <h1>settings</h1>

            <form @submit.prevent="changeEmail">
                <h2>Email</h2>
                <input v-model="newEmail" type="email" placeholder="New email (press Enter)">
            </form>

            <form @submit.prevent="changePassword">
                <h2>Password</h2>
                <input v-model="currentPassword" type="password" placeholder="Current password">
                <input v-model="newPassword" type="password" placeholder="New password">     
                <button type="submit">Save</button>
            </form>

        <div class ="flex flex-col gap-6 mt-6">
            <button @click="signOut">Sign out</button>
            <button class="btn-delete" @click="deleteAccount">Delete account</button>
        </div>
        <div class="mt-6">
            <NuxtLink class="btn-back" to="/">Back</NuxtLink>

        </div>
        </div>
    </div>
</template>