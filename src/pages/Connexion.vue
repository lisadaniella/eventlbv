<script setup>
import { reactive } from 'vue';
import { RouterLink } from 'vue-router';

defineProps({
    currentUser: {
        type: Object,
        default: null,
    },
    authError: {
        type: String,
        default: '',
    },
    authBusy: Boolean,
});

const emit = defineEmits(['submit-auth']);
const form = reactive({
    email: '',
    password: '',
});

function submit() {
    emit('submit-auth', {
        mode: 'login',
        form: { ...form },
    });
}
</script>

<template>
    <section class="auth-layout page-wrap">
        <div class="auth-aside">
            <p class="eyebrow eyebrow-light">Ravi de vous revoir</p>
            <h1>Retrouvez votre place dans la vie de Libreville.</h1>
            <p>Connectez-vous pour gérer vos événements ou retrouver vos prochaines sorties.</p>
            <span class="auth-aside-label">EVENTLBV · LIBREVILLE</span>
        </div>
        <div class="auth-card">
            <template v-if="currentUser">
                <p class="eyebrow">Votre compte</p>
                <h2>Vous êtes déjà connecté.</h2>
                <p class="auth-intro">Vous pouvez continuer à explorer les événements de Libreville.</p>
                <RouterLink class="button button-primary button-full" to="/evenements">Voir les événements</RouterLink>
            </template>
            <template v-else>
                <p class="eyebrow">Connexion</p>
                <h2>Connectez-vous à votre compte</h2>
                <p class="auth-intro">Accédez à votre espace EventLBV.</p>

                <form class="form-stack" @submit.prevent="submit">
                    <label class="form-label">
                        Adresse e-mail
                        <input
                            v-model="form.email"
                            required
                            type="email"
                            autocomplete="email"
                            placeholder="nom@exemple.com"
                        >
                    </label>
                    <label class="form-label">
                        Mot de passe
                        <input
                            v-model="form.password"
                            required
                            type="password"
                            autocomplete="current-password"
                            placeholder="Votre mot de passe"
                        >
                    </label>
                    <p v-if="authError" class="form-error" role="alert">{{ authError }}</p>
                    <button class="button button-primary button-full" type="submit" :disabled="authBusy">
                        {{ authBusy ? 'Connexion…' : 'Se connecter' }}
                    </button>
                </form>
                <p class="auth-switch">Pas encore de compte ? <RouterLink to="/inscription">Créer un compte</RouterLink></p>
            </template>
        </div>
    </section>
</template>
