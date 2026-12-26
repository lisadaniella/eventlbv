<script setup>
import { computed } from 'vue';
import { RouterLink } from 'vue-router';

const props = defineProps({
    event: {
        type: Object,
        required: true,
    },
    currentUser: {
        type: Object,
        default: null,
    },
    showDelete: {
        type: Boolean,
        default: false,
    },
    allEvents: {
        type: Array,
        default: () => [],
    },
});

defineEmits(['register', 'delete']);

const eventDate = computed(() => new Date(props.event.event_date));
const month = computed(() => new Intl.DateTimeFormat('fr-FR', { month: 'short' }).format(eventDate.value).replace('.', ''));
const day = computed(() => new Intl.DateTimeFormat('fr-FR', { day: '2-digit' }).format(eventDate.value));
const fullDate = computed(() => new Intl.DateTimeFormat('fr-FR', {
    dateStyle: 'long',
    timeStyle: 'short',
}).format(eventDate.value));
// Une capacité nulle signifie qu’aucune limite d’inscription n’a été fixée.
const isFull = computed(() => props.event.capacity !== null
    && props.event.registrations_count >= props.event.capacity);
const isPast = computed(() => eventDate.value.getTime() <= Date.now());
const availableAlternatives = computed(() => props.allEvents
    .filter((event) => event.id !== props.event.id
        && new Date(event.event_date).getTime() > Date.now()
        && (event.capacity === null || event.registrations_count < event.capacity))
    .slice(0, 3));
</script>

<template>
    <article :id="`evenement-${event.id}`" class="event-card">
        <div class="event-date" aria-label="Date de l’événement">
            <span>{{ month }}</span>
            <strong>{{ day }}</strong>
        </div>
        <div class="event-content">
            <div class="event-card-topline">
                <span class="event-location">{{ event.location }}</span>
                <span class="event-capacity">
                    {{ event.capacity !== null && isFull
                        ? 'Complet'
                        : `${event.registrations_count}${event.capacity ? ` / ${event.capacity}` : ''} participant(s)` }}
                </span>
            </div>
            <h3>{{ event.title }}</h3>
            <p class="event-meta">{{ fullDate }} <span aria-hidden="true">·</span> Organisé par {{ event.organizer.name }}</p>
            <p class="event-age">
                Âge admis :
                {{ event.minimum_age === null && event.maximum_age === null
                    ? 'tous les âges'
                    : `${event.minimum_age} à ${event.maximum_age} ans` }}
            </p>
            <p v-if="event.description" class="event-description">{{ event.description }}</p>
            <div class="event-actions">
                <template v-if="event.is_owner">
                    <RouterLink
                        class="button button-small button-outline"
                        :to="{ name: 'organizer', query: { edit: event.id } }"
                    >
                        Gérer cet événement
                    </RouterLink>
                    <button
                        v-if="showDelete"
                        class="button button-small button-danger-outline"
                        type="button"
                        @click="$emit('delete', event)"
                    >
                        Supprimer
                    </button>
                </template>
                <template v-else-if="currentUser?.role === 'participant' && event.is_registered">
                    <span class="registration-status">Inscription confirmée</span>
                </template>
                <template v-else-if="isFull || isPast">
                    <div class="registration-closed">
                        <p>{{ isPast
                            ? 'Vous ne pouvez plus participer à cet événement : la date est passée.'
                            : 'Vous ne pouvez plus participer à cet événement : toutes les places sont prises.' }}</p>
                        <div v-if="availableAlternatives.length" class="event-alternatives">
                            <span>À découvrir également</span>
                            <RouterLink
                                v-for="alternative in availableAlternatives"
                                :key="alternative.id"
                                :to="{ name: 'events', hash: `#evenement-${alternative.id}` }"
                            >
                                {{ alternative.title }} · {{ alternative.location }}
                            </RouterLink>
                        </div>
                        <RouterLink v-else class="text-link" to="/evenements">
                            Voir tous les événements
                        </RouterLink>
                    </div>
                </template>
                <template v-else-if="currentUser?.role === 'participant'">
                    <button
                        class="button button-small button-primary"
                        type="button"
                        @click="$emit('register', event)"
                    >
                        Participer
                    </button>
                </template>
                <RouterLink v-else-if="!currentUser" class="text-link" to="/connexion">
                    Connectez-vous pour participer
                </RouterLink>
            </div>
        </div>
    </article>
</template>
