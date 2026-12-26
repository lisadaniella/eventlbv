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

const upcomingEvents = computed(() => props.events.slice(0, 3));
</script>

<template>
    <div>
        <section class="hero">
            <div class="page-wrap hero-layout">
                <div class="hero-copy">
                    <p class="eyebrow eyebrow-light"><span class="eyebrow-line"></span> Libreville se retrouve ici</p>
                    <h1>Les bonnes rencontres commencent <em>ici.</em></h1>
                    <p class="hero-description">
                        Découvrez les événements qui font vibrer la capitale et trouvez votre prochaine sortie.
                    </p>
                    <div class="hero-actions">
                        <RouterLink class="button button-primary button-large" to="/evenements">
                            Explorer les événements
                        </RouterLink>
                        <RouterLink
                            v-if="currentUser?.role === 'organizer'"
                            class="button button-light button-large"
                            to="/organiser"
                        >
                            Organiser un événement
                        </RouterLink>
                        <RouterLink
                            v-else-if="!currentUser"
                            class="button button-light button-large"
                            to="/inscription"
                        >
                            Rejoindre EventLBV
                        </RouterLink>
                    </div>
                    <div class="hero-proof">
                        <span class="proof-number">{{ events.length }}</span>
                        <span>événement(s) à découvrir</span>
                        <span class="proof-divider"></span>
                        <span>Libreville, Gabon</span>
                    </div>
                </div>
                <div class="hero-art" aria-label="EventLBV, l’agenda des événements de Libreville" role="img">
                    <div class="art-orbit art-orbit-one"></div>
                    <div class="art-orbit art-orbit-two"></div>
                    <div class="art-stamp">LBV</div>
                    <div class="art-caption">
                        <span>LA VILLE</span>
                        <strong>en mouvement</strong>
                        <span>RENCONTRES · CULTURE · IDÉES</span>
                    </div>
                    <span class="art-index">00°23′ N<br>09°27′ E</span>
                </div>
            </div>
        </section>

        <section class="page-wrap home-events section-space">
            <div class="section-heading">
                <div>
                    <p class="eyebrow">À l’agenda</p>
                    <h2>Les prochains rendez-vous</h2>
                    <p class="section-intro">Des événements à vivre, près de chez vous.</p>
                </div>
                <RouterLink class="text-link" to="/evenements">Tous les événements <span aria-hidden="true">→</span></RouterLink>
            </div>

            <p v-if="loading" class="empty-state">Chargement des événements…</p>
            <div v-else-if="upcomingEvents.length" class="event-list">
                <CarteEvenement
                    v-for="event in upcomingEvents"
                    :key="event.id"
                    :event="event"
                    :current-user="currentUser"
                    :all-events="events"
                />
            </div>
            <div v-else class="empty-state empty-state-row">
                <div>
                    <h3>Le programme se prépare.</h3>
                    <p>Les nouveaux événements de Libreville apparaîtront ici.</p>
                </div>
                <RouterLink
                    v-if="currentUser?.role === 'organizer'"
                    class="button button-primary"
                    to="/organiser"
                >
                    Publier un événement
                </RouterLink>
                <RouterLink v-else-if="!currentUser" class="text-link" to="/inscription">
                    Proposer un événement
                </RouterLink>
            </div>
        </section>

        <section v-if="!currentUser" class="organizer-banner">
            <div class="page-wrap organizer-banner-inner">
                <div>
                    <p class="eyebrow eyebrow-light">Vous organisez quelque chose ?</p>
                    <h2>Faites connaître votre événement à Libreville.</h2>
                </div>
                <RouterLink class="button button-light button-large" to="/inscription">
                    Créer un compte organisateur
                </RouterLink>
            </div>
        </section>
    </div>
</template>
