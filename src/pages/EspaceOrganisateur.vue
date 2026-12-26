<script setup>
import { computed, reactive, ref, watch } from 'vue';
import { useRoute, useRouter, RouterLink } from 'vue-router';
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
    eventError: {
        type: String,
        default: '',
    },
    savingEvent: Boolean,
    eventSavedToken: {
        type: Number,
        default: 0,
    },
    registrationsByEvent: {
        type: Object,
        default: () => ({}),
    },
    loadingAttendeesEventId: {
        type: Number,
        default: null,
    },
});

const emit = defineEmits(['save-event', 'delete-event', 'load-attendees']);
const route = useRoute();
const router = useRouter();
const form = reactive({
    title: '',
    description: '',
    location: '',
    event_date: '',
    capacity: '',
    minimum_age: '',
    maximum_age: '',
});
const expandedAttendeesEventId = ref(null);
const minEventDate = ref(formatLocalDateTime(new Date(Date.now() + 60_000)));
const editingId = computed(() => route.query.edit ? Number(route.query.edit) : null);
const myEvents = computed(() => props.events.filter((event) => event.is_owner));

function formatLocalDateTime(date) {
    const pad = (value) => String(value).padStart(2, '0');

    return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

function clearForm() {
    form.title = '';
    form.description = '';
    form.location = '';
    form.event_date = '';
    form.capacity = '';
    form.minimum_age = '';
    form.maximum_age = '';
}

function populateForm(event) {
    const date = new Date(event.event_date);
    form.title = event.title;
    form.description = event.description || '';
    form.location = event.location;
    form.event_date = formatLocalDateTime(date);
    form.capacity = event.capacity ?? '';
    form.minimum_age = event.minimum_age ?? '';
    form.maximum_age = event.maximum_age ?? '';
}

// L’URL conserve l’identifiant de l’événement en cours de modification.
watch(
    [() => route.query.edit, () => props.events],
    ([editId]) => {
        if (!editId) {
            clearForm();
            return;
        }

        const event = props.events.find((item) => item.id === Number(editId) && item.is_owner);
        if (event) {
            populateForm(event);
        } else if (props.events.length) {
            clearForm();
        }
    },
    { immediate: true },
);

watch(() => props.eventSavedToken, async () => {
    clearForm();
    if (route.query.edit) {
        await router.replace({ name: 'organizer' });
    }
});

function submit() {
    emit('save-event', {
        id: editingId.value,
        data: {
            ...form,
            capacity: form.capacity === '' ? null : Number(form.capacity),
            minimum_age: form.minimum_age === '' ? null : Number(form.minimum_age),
            maximum_age: form.maximum_age === '' ? null : Number(form.maximum_age),
        },
    });
}

function toggleAttendees(event) {
    if (expandedAttendeesEventId.value === event.id) {
        if (props.loadingAttendeesEventId === event.id) {
            return;
        }

        if (Object.prototype.hasOwnProperty.call(props.registrationsByEvent, event.id)) {
            expandedAttendeesEventId.value = null;
            return;
        }
    } else {
        expandedAttendeesEventId.value = event.id;
    }

    emit('load-attendees', event);
}

function isEventFull(event) {
    return event.capacity !== null && event.registrations_count >= event.capacity;
}

function remainingPlaces(event) {
    if (event.capacity === null) {
        return 'Sans limite de places';
    }

    return `${Math.max(0, event.capacity - event.registrations_count)} place(s) restante(s)`;
}

function registeredAt(date) {
    return new Intl.DateTimeFormat('fr-FR', {
        dateStyle: 'medium',
        timeStyle: 'short',
    }).format(new Date(date));
}

function cancelEdit() {
    clearForm();
    router.replace({ name: 'organizer' });
}
</script>

<template>
    <section class="page-wrap page-content">
        <template v-if="!currentUser">
            <div class="access-panel">
                <p class="eyebrow">Espace organisateur</p>
                <h1>Publiez vos événements à Libreville.</h1>
                <p>Connectez-vous avec un compte organisateur ou créez votre compte pour commencer.</p>
                <div class="hero-actions">
                    <RouterLink class="button button-primary" to="/connexion">Se connecter</RouterLink>
                    <RouterLink class="button button-outline" to="/inscription">Créer un compte organisateur</RouterLink>
                </div>
            </div>
        </template>
        <template v-else-if="currentUser.role !== 'organizer'">
            <div class="access-panel">
                <p class="eyebrow">Espace organisateur</p>
                <h1>Cet espace est réservé aux organisateurs.</h1>
                <p>Avec votre compte participant, vous pouvez découvrir les événements et gérer vos inscriptions.</p>
                <RouterLink class="button button-primary" to="/evenements">Découvrir les événements</RouterLink>
            </div>
        </template>
        <template v-else>
            <div class="page-heading organizer-heading">
                <div>
                    <p class="eyebrow">Votre espace</p>
                    <h1>Bonjour, {{ currentUser.name }}.</h1>
                    <p class="section-intro">Créez vos rendez-vous et retrouvez les événements que vous organisez.</p>
                </div>
                <span class="result-count">{{ myEvents.length }} événement(s) publié(s)</span>
            </div>

            <div class="organizer-layout">
                <section class="form-panel">
                    <p class="eyebrow">{{ editingId ? 'Modification' : 'Nouvelle publication' }}</p>
                    <h2>{{ editingId ? 'Modifier l’événement' : 'Créer un événement' }}</h2>
                    <form class="form-stack" @submit.prevent="submit">
                        <label class="form-label">
                            Titre de l’événement
                            <input v-model="form.title" required maxlength="255" placeholder="Ex. Rencontre créative">
                        </label>
                        <label class="form-label">
                            Description
                            <textarea v-model="form.description" rows="4" placeholder="Présentez votre événement"></textarea>
                        </label>
                        <label class="form-label">
                            Lieu
                            <input v-model="form.location" required maxlength="255" placeholder="Quartier ou adresse">
                        </label>
                        <label class="form-label">
                            Date et heure
                            <input v-model="form.event_date" required type="datetime-local" :min="minEventDate">
                        </label>
                        <label class="form-label">
                            Nombre maximum de participants
                            <input v-model="form.capacity" type="number" min="1" placeholder="Aucune limite">
                        </label>
                        <div class="age-range-fields">
                            <label class="form-label">
                                Âge minimum admis
                                <input
                                    v-model="form.minimum_age"
                                    type="number"
                                    min="0"
                                    max="120"
                                    :required="form.maximum_age !== ''"
                                    placeholder="Ex. 18"
                                >
                            </label>
                            <label class="form-label">
                                Âge maximum admis
                                <input
                                    v-model="form.maximum_age"
                                    type="number"
                                    min="0"
                                    max="120"
                                    :min="form.minimum_age || 0"
                                    :required="form.minimum_age !== ''"
                                    placeholder="Ex. 35"
                                >
                            </label>
                            <p class="field-hint">Laissez les deux champs vides pour autoriser tous les âges.</p>
                        </div>
                        <p v-if="eventError" class="form-error" role="alert">{{ eventError }}</p>
                        <div class="form-actions">
                            <button class="button button-primary" type="submit" :disabled="savingEvent">
                                {{ savingEvent ? 'Enregistrement…' : editingId ? 'Enregistrer les changements' : 'Publier l’événement' }}
                            </button>
                            <button v-if="editingId" class="button button-outline" type="button" @click="cancelEdit">
                                Annuler
                            </button>
                        </div>
                    </form>
                </section>

                <section class="organizer-events">
                    <div class="subsection-heading">
                        <h2>Vos événements</h2>
                        <p>Modifiez ou retirez une publication à tout moment.</p>
                    </div>
                    <div v-if="myEvents.length" class="event-list">
                        <article v-for="event in myEvents" :key="event.id" class="organizer-event">
                            <CarteEvenement
                                :event="event"
                                :current-user="currentUser"
                                show-delete
                                @delete="$emit('delete-event', $event)"
                            />
                            <div class="organizer-event-summary">
                                <strong :class="{ 'capacity-full': isEventFull(event) }">
                                    {{ isEventFull(event) ? 'Toutes les places sont prises' : remainingPlaces(event) }}
                                </strong>
                                <span>{{ event.registrations_count }} inscrit(s){{ event.capacity !== null ? ` sur ${event.capacity}` : '' }}</span>
                                <button
                                    class="text-link attendee-toggle"
                                    type="button"
                                    :aria-expanded="expandedAttendeesEventId === event.id"
                                    @click="toggleAttendees(event)"
                                >
                                    {{ loadingAttendeesEventId === event.id
                                        ? 'Chargement…'
                                        : expandedAttendeesEventId === event.id
                                            ? 'Masquer la liste des inscrits'
                                            : 'Voir la liste des inscrits' }}
                                </button>
                            </div>
                            <div
                                v-if="expandedAttendeesEventId === event.id && Object.prototype.hasOwnProperty.call(registrationsByEvent, event.id)"
                                class="attendee-list"
                            >
                                <p v-if="!registrationsByEvent[event.id].length" class="attendee-empty">
                                    Aucune inscription pour le moment.
                                </p>
                                <ul v-else>
                                    <li v-for="attendee in registrationsByEvent[event.id]" :key="attendee.id">
                                        <span>{{ attendee.name }}</span>
                                        <a :href="`mailto:${attendee.email}`">{{ attendee.email }}</a>
                                        <time :datetime="attendee.registered_at">{{ registeredAt(attendee.registered_at) }}</time>
                                    </li>
                                </ul>
                            </div>
                        </article>
                    </div>
                    <div v-else class="empty-state">
                        <h3>Votre premier événement commence ici.</h3>
                        <p>Publiez-le avec le formulaire pour le rendre visible dans l’agenda EventLBV.</p>
                    </div>
                </section>
            </div>
        </template>
    </section>
</template>
