<script setup>
import { computed } from 'vue';
import { RouterLink } from 'vue-router';
import CarteEvenement from '../composants/CarteEvenement.vue';

const props = defineProps({
    currentUser: {
        type: Object,
        default: null,
    },
    events: {
        type: Array,
        default: () => [],
    },
    loading: Boolean,
});

defineEmits(['register']);

const registrations = computed(() => props.events.filter((event) => event.is_registered));
</script>

<template>
    <section class="page-wrap page-content">
        <template v-if="!currentUser">
            <div class="access-panel">
                <p class="eyebrow">Votre espace participant</p>
                <h1>Retrouvez vos prochains rendez-vous.</h1>
                <p>Connectez-vous pour consulter les événements auxquels vous êtes inscrit.</p>
                <RouterLink class="button button-primary" to="/connexion">Se connecter</RouterLink>
            </div>
        </template>
        <template v-else-if="currentUser.role !== 'participant'">
            <div class="access-panel">
                <p class="eyebrow">Votre espace participant</p>
                <h1>Votre compte est organisateur.</h1>
                <p>Retrouvez ici les événements que vous publiez et gérez votre espace organisateur.</p>
                <RouterLink class="button button-primary" to="/organiser">Ouvrir mon espace organisateur</RouterLink>
            </div>
        </template>
        <template v-else>
            <div class="page-heading">
                <div>
                    <p class="eyebrow">Votre agenda personnel</p>
                    <h1>Mes inscriptions</h1>
                    <p class="section-intro">Les événements que vous avez choisi de rejoindre.</p>
                </div>
                <span class="result-count">{{ registrations.length }} inscription(s)</span>
            </div>

            <p v-if="loading" class="empty-state">Chargement de vos inscriptions…</p>
            <div v-else-if="registrations.length" class="event-list">
                <CarteEvenement
                    v-for="event in registrations"
                    :key="event.id"
                    :event="event"
                    :current-user="currentUser"
                />
            </div>
            <div v-else class="empty-state empty-state-row">
                <div>
                    <h2>Votre agenda est encore libre.</h2>
                    <p>Parcourez les événements de Libreville et inscrivez-vous à ceux qui vous intéressent.</p>
                </div>
                <RouterLink class="button button-primary" to="/evenements">Explorer les événements</RouterLink>
            </div>
        </template>
    </section>
</template>
