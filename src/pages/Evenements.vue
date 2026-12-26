<script setup>
import { computed, ref, watch } from 'vue';
import CarteEvenement from '../composants/CarteEvenement.vue';
import { useRoute } from 'vue-router';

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

const search = ref('');
const route = useRoute();
watch(() => route.hash, () => {
    search.value = '';
});

const filteredEvents = computed(() => {
    const query = search.value.trim().toLocaleLowerCase('fr');

    if (!query) {
        return props.events;
    }

    return props.events.filter((event) => (
        `${event.title} ${event.location} ${event.description || ''}`.toLocaleLowerCase('fr').includes(query)
    ));
});
</script>

<template>
    <section class="page-wrap page-content">
        <div class="page-heading">
            <div>
                <p class="eyebrow">L’agenda de Libreville</p>
                <h1>Tous les événements</h1>
                <p class="section-intro">Trouvez une activité, une idée ou une nouvelle rencontre.</p>
            </div>
            <span class="result-count">{{ filteredEvents.length }} résultat(s)</span>
        </div>

        <label class="search-field">
            <span class="search-label">Rechercher un événement</span>
            <input v-model="search" type="search" placeholder="Nom, lieu ou description">
        </label>

        <p v-if="loading" class="empty-state">Chargement des événements…</p>
        <div v-else-if="filteredEvents.length" class="event-list">
            <CarteEvenement
                v-for="event in filteredEvents"
                :key="event.id"
                :event="event"
                :current-user="currentUser"
                :all-events="events"
                @register="$emit('register', $event)"
            />
        </div>
        <div v-else class="empty-state">
            <h2>{{ search ? 'Aucun résultat pour cette recherche.' : 'Aucun événement publié pour le moment.' }}</h2>
            <p>Essayez une autre recherche ou revenez bientôt consulter l’agenda.</p>
        </div>
    </section>
</template>
