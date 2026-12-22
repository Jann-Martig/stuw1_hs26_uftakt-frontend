<script setup lang="ts">
// Privacy policy (Swiss Federal Act on Data Protection, revFADP; written so it also
// covers visitors from the EU). Draft — to be checked before it is relied on.
definePageMeta({ layout: 'account', legal: true })
useHead({ title: 'Privacy policy — uftakt' })
</script>

<template>
  <LegalCard title="Privacy policy" updated="18 December 2026">
    <p>This policy explains which personal data uftakt processes, why, and what rights you have. uftakt is a free, non-commercial overview of concerts in Switzerland.</p>

    <h2>Who is responsible</h2>
    <p>Jann Martig, Luka Stanisic and Sandro Fankhauser, Switzerland<br>Email: <a href="mailto:team@uftakt.ch">team@uftakt.ch</a></p>
    <p>For any question about your data, or to use your rights, write to this address.</p>

    <h2>When you visit uftakt</h2>
    <p>To show you the website, your browser sends technical data with every request: your IP address, the date and time, the page requested, and your browser and operating system. Our network provider and our web server process this data to deliver the website and to protect it against attacks. It is not used to identify you or to build profiles.</p>
    <p>uftakt uses no analytics, no tracking, no advertising and no social media plugins.</p>

    <h2>Your account</h2>
    <p>You can use uftakt without an account. If you create one, we process:</p>
    <ul>
      <li>your email address,</li>
      <li>your password — stored only in encrypted (hashed) form; we never see it,</li>
      <li>the time of sign-up and of your last sign-in,</li>
      <li>the concerts you save as favorites,</li>
      <li>your chosen appearance (light, dark or like your device).</li>
    </ul>
    <p>We use this data only to provide your account: to sign you in, to show your favorites and to send the emails the account needs (confirming your email address, resetting your password, confirming an email change). We send no newsletters.</p>

    <h2>Stored on your device</h2>
    <p>uftakt stores a few things in your browser's local storage. They are needed for the website to work, so no consent banner is required:</p>
    <ul>
      <li>your login session, so you stay signed in,</li>
      <li>your chosen appearance, and the email address of the signed-in account so each account keeps its own appearance.</li>
    </ul>
    <p>You can delete this data at any time in your browser settings; you will then be signed out.</p>

    <h2>When you write to us</h2>
    <p>If you contact us by email, we use your message and your address only to answer you.</p>

    <h2>Service providers</h2>
    <p>We use the following providers. They process data only on our behalf and for the purposes above.</p>
    <ul>
      <li><b>Supabase</b> (Supabase Inc., USA) — database and login. Your account data is stored in Zurich, Switzerland.</li>
      <li><b>Cloudflare</b> (Cloudflare Inc., USA) — network and protection of the website, storage of the concert pictures.</li>
      <li><b>ZAP-Hosting</b> (Germany) — the web server that delivers the website.</li>
      <li><b>Resend</b> (Resend, Inc., USA) — sending of the account emails (your email address and the content of the email).</li>
      <li><b>Infomaniak</b> (Infomaniak Network SA, Switzerland) — domain and our email inbox.</li>
    </ul>
    <p>Germany ensures adequate data protection under Swiss law. Supabase, Cloudflare and Resend are US companies, so access from the USA cannot be ruled out; they are bound by the standard contractual clauses recognised by Switzerland and the EU or by the Swiss-US and EU-US Data Privacy Framework.</p>

    <h2>Concert information</h2>
    <p>The concerts shown on uftakt are collected from the public websites of the venues. This information is about events, not about you.</p>

    <h2>How long we keep data</h2>
    <p>Your account data and favorites are kept until you delete your account. You can do so at any time under Settings → Delete account; everything is then removed straight away. Technical access data is kept only briefly, as long as needed for operation and security. Concerts are removed once they are over.</p>

    <h2>Your rights</h2>
    <p>You have the right to know which data we hold about you, to have it corrected or deleted, to receive it in a common format and to object to its processing. Write to <a href="mailto:team@uftakt.ch">team@uftakt.ch</a>. You can also complain to the Swiss Federal Data Protection and Information Commissioner (FDPIC); if you live in the EU, to the data protection authority of your country.</p>

    <h2>Security</h2>
    <p>uftakt is delivered over an encrypted connection (HTTPS) only. Access to the database is restricted so that each account can see only its own data.</p>

    <h2>Changes</h2>
    <p>We may update this policy when uftakt changes. The current version is always on this page.</p>
  </LegalCard>
</template>
