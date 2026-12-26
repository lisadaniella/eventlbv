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
    name: '',
    email: '',
    password: '',
    password_confirmation: '',
    role: 'participant',
});

function submit() {
    emit('submit-auth', {
        mode: 'register',
        form: { ...form },
    });
}
</script>

<template>
    <section class="auth-layout page-wrap">
        <div class="auth-aside auth-aside-register">
            <p class="eyebrow eyebrow-light">Un compte, deux façons de vivre la ville</p>
            <h1>La prochaine belle rencontre est peut-être un événement.</h1>
            <p>Inscrivez-vous pour participer aux événements ou partager ceux que vous organisez.</p>
            <span class="auth-aside-label">EVENTLBV · LIBREVILLE</span>
        </div>
        <div class="auth-card">
            <template v-if="currentUser">
                <p class="eyebrow">Votre compte</p>
                <h2>Vous êtes déjà inscrit.</h2>
                <p class="auth-intro">Votre espace EventLBV est prêt.</p>
                <RouterLink class="button button-primary button-full" to="/evenements">Voir les événements</RouterLink>
            </template>
            <template v-else>
                <p class="eyebrow">Créer un compte</p>
                <h2>Rejoignez EventLBV</h2>
                <p class="auth-intro">Choisissez votre espace et commencez dès maintenant.</p>

                <form class="form-stack" @submit.prevent="submit">
                    <label class="form-label">
                        Nom complet
                        <input v-model="form.name" required maxlength="255" autocomplete="name" placeholder="Votre nom">
                    </label>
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
                        Vous souhaitez
                        <select v-model="form.role">
                            <option value="participant">Participer aux événements</option>
                            <option value="organizer">Organiser des événements</option>
                        </select>
                    </label>
                    <label class="form-label">
                        Mot de passe
                        <input
                            v-model="form.password"
                            required
                            type="password"
                            minlength="8"
                            autocomplete="new-password"
                            placeholder="8 caractères minimum"
                        >
                    </label>
                    <label class="form-label">
                        Confirmer le mot de passe
                        <input
                            v-model="form.password_confirmation"
                            required
                            type="password"
                            minlength="8"
                            autocomplete="new-password"
                            placeholder="Saisissez-le à nouveau"
                        >
                    </label>
                    <p v-if="authError" class="form-error" role="alert">{{ authError }}</p>
                    <button class="button button-primary button-full" type="submit" :disabled="authBusy">
                        {{ authBusy ? 'Création du compte…' : 'Créer mon compte' }}
                    </button>
                </form>
                <p class="auth-switch">Vous avez déjà un compte ? <RouterLink to="/connexion">Se connecter</RouterLink></p>
            </template>
        </div>
    </section>
</template>
