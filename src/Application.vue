<script setup>
import { onMounted, ref } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import NavigationPrincipale from './composants/NavigationPrincipale.vue';
import api from './serviceApi.js';

const router = useRouter();
const route = useRoute();
const currentUser = ref(null);
const events = ref([]);
const loading = ref(true);
const authBusy = ref(false);
const savingEvent = ref(false);
const loadingAttendeesEventId = ref(null);
const registrationsByEvent = ref({});
const authError = ref('');
const eventError = ref('');
const notice = ref('');
const eventSavedToken = ref(0);

function getErrorMessage(error) {
    const status = error.response?.status;
    const responseMessage = error.response?.data?.message;
    const validationErrors = error.response?.data?.errors;

    if (status >= 500) {
        return 'Une erreur est survenue sur le serveur. Vérifiez la configuration de l’application.';
    }

    if (validationErrors) {
        return Object.values(validationErrors).flat().join(' ');
    }

    if (status === 401) {
        return 'Vous devez vous connecter pour effectuer cette action.';
    }

    if (status === 403) {
        return 'Votre type de compte ne vous permet pas d’effectuer cette action.';
    }

    if (status === 404) {
        return 'La ressource demandée est introuvable.';
    }

    if (status === 409 || status === 422) {
        return responseMessage || 'Les informations envoyées ne sont pas valides.';
    }

    if (status === 419) {
        return 'Votre session a expiré. Rechargez la page puis réessayez.';
    }

    if (status === 429) {
        return 'Trop de tentatives. Veuillez réessayer plus tard.';
    }

    return 'Impossible de communiquer avec le serveur. Vérifiez votre connexion puis réessayez.';
}

async function loadEvents() {
    // Les pages partagent cette même liste pour garder l’agenda à jour.
    const response = await api.get('/api/events');
    events.value = response.data.events;
}

async function loadUser() {
    try {
        const response = await api.get('/api/user');
        currentUser.value = response.data.user;
    } catch (error) {
        if (error.response?.status !== 401) {
            authError.value = getErrorMessage(error);
        }
    }
}

async function submitAuth({ mode, form }) {
    authError.value = '';
    eventError.value = '';
    notice.value = '';
    authBusy.value = true;

    try {
        const url = mode === 'register' ? '/api/register' : '/api/login';
        const response = await api.post(url, form);
        currentUser.value = response.data.user;
        registrationsByEvent.value = {};
        notice.value = mode === 'register' ? 'Votre compte EventLBV est créé.' : 'Vous êtes connecté.';
        await loadEvents();
        await router.push(currentUser.value.role === 'organizer' ? '/organiser' : '/evenements');
    } catch (error) {
        authError.value = getErrorMessage(error);
    } finally {
        authBusy.value = false;
    }
}

async function logout() {
    authError.value = '';

    try {
        await api.post('/api/logout');
        currentUser.value = null;
        registrationsByEvent.value = {};
        notice.value = 'Vous êtes déconnecté.';
        await loadEvents();
        await router.push('/');
    } catch (error) {
        authError.value = getErrorMessage(error);
    }
}

async function registerForEvent(event) {
    eventError.value = '';
    notice.value = '';

    try {
        await api.post(`/api/events/${event.id}/registrations`);
        notice.value = 'Votre inscription est confirmée.';
        await loadEvents();
    } catch (error) {
        if (error.response?.status === 409) {
            try {
                await loadEvents();
            } catch (refreshError) {
                eventError.value = getErrorMessage(refreshError);
                return;
            }
        }

        eventError.value = getErrorMessage(error);
    }
}

async function loadAttendees(event) {
    eventError.value = '';
    loadingAttendeesEventId.value = event.id;

    try {
        const response = await api.get(`/api/events/${event.id}/registrations`);
        registrationsByEvent.value = {
            ...registrationsByEvent.value,
            [event.id]: response.data.registrations,
        };
        events.value = events.value.map((item) => (
            item.id === event.id
                ? { ...item, registrations_count: response.data.registrations.length }
                : item
        ));
    } catch (error) {
        eventError.value = getErrorMessage(error);
    } finally {
        loadingAttendeesEventId.value = null;
    }
}

async function saveEvent({ id, data }) {
    eventError.value = '';
    notice.value = '';
    savingEvent.value = true;

    try {
        if (id) {
            await api.put(`/api/events/${id}`, data);
            notice.value = 'Événement modifié.';
        } else {
            await api.post('/api/events', data);
            notice.value = 'Événement créé.';
        }

        await loadEvents();
        eventSavedToken.value += 1;
    } catch (error) {
        eventError.value = getErrorMessage(error);
    } finally {
        savingEvent.value = false;
    }
}

async function deleteEvent(event) {
    if (!window.confirm(`Supprimer « ${event.title} » ?`)) {
        return;
    }

    eventError.value = '';

    try {
        await api.delete(`/api/events/${event.id}`);
        notice.value = 'Événement supprimé.';
        await loadEvents();
    } catch (error) {
        eventError.value = getErrorMessage(error);
    }
}

onMounted(async () => {
    await loadUser();

    try {
        await loadEvents();
    } catch (error) {
        eventError.value = getErrorMessage(error);
    } finally {
        loading.value = false;
    }
});
</script>

<template>
    <div class="app-shell">
        <NavigationPrincipale :current-user="currentUser" @logout="logout" />

        <main>
            <div
                v-if="notice || (eventError && route.name !== 'organizer') || (authError && !['login', 'register'].includes(route.name))"
                class="status-stack page-wrap"
                aria-live="polite"
            >
                <p v-if="notice" class="notice notice-success" role="status">{{ notice }}</p>
                <p v-if="authError && !['login', 'register'].includes(route.name)" class="notice notice-error" role="alert">
                    {{ authError }}
                </p>
                <p v-if="eventError && route.name !== 'organizer'" class="notice notice-error" role="alert">{{ eventError }}</p>
            </div>

            <RouterView v-slot="{ Component }">
                <component
                    :is="Component"
                    :current-user="currentUser"
                    :events="events"
                    :loading="loading"
                    :auth-error="authError"
                    :event-error="eventError"
                    :auth-busy="authBusy"
                    :saving-event="savingEvent"
                    :event-saved-token="eventSavedToken"
                    :registrations-by-event="registrationsByEvent"
                    :loading-attendees-event-id="loadingAttendeesEventId"
                    @submit-auth="submitAuth"
                    @register="registerForEvent"
                    @save-event="saveEvent"
                    @load-attendees="loadAttendees"
                    @delete-event="deleteEvent"
                />
            </RouterView>
        </main>

        <footer class="site-footer">
            <div class="page-wrap footer-inner">
                <RouterLink class="footer-brand" to="/">event<span>LBV</span></RouterLink>
                <p>Les événements de Libreville, au même endroit.</p>
                <span>© {{ new Date().getFullYear() }} EventLBV</span>
            </div>
        </footer>
    </div>
</template>
