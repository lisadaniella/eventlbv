<script setup>
// Le menu se replie après chaque navigation, notamment sur mobile.
import { ref } from 'vue';
import { RouterLink } from 'vue-router';

defineProps({
    currentUser: {
        type: Object,
        default: null,
    },
});

defineEmits(['logout']);

const menuOpen = ref(false);

function closeMenu() {
    menuOpen.value = false;
}
</script>

<template>
    <header class="site-header">
        <div class="page-wrap header-inner">
            <RouterLink class="brand" to="/" aria-label="EventLBV, accueil" @click="closeMenu">
                <span class="brand-word">event</span><span class="brand-mark">LBV</span>
            </RouterLink>

            <button
                class="menu-toggle"
                type="button"
                :aria-expanded="menuOpen"
                aria-controls="main-navigation"
                @click="menuOpen = !menuOpen"
            >
                {{ menuOpen ? 'Fermer' : 'Menu' }}
            </button>

            <nav id="main-navigation" class="main-navigation" :class="{ 'navigation-open': menuOpen }" aria-label="Navigation principale">
                <RouterLink class="nav-link" to="/" @click="closeMenu">Accueil</RouterLink>
                <RouterLink class="nav-link" to="/evenements" @click="closeMenu">Événements</RouterLink>
                <template v-if="currentUser">
                    <RouterLink
                        v-if="currentUser.role === 'organizer'"
                        class="nav-link"
                        to="/organiser"
                        @click="closeMenu"
                    >
                        Espace organisateur
                    </RouterLink>
                    <RouterLink
                        v-else
                        class="nav-link"
                        to="/mes-inscriptions"
                        @click="closeMenu"
                    >
                        Mes inscriptions
                    </RouterLink>
                    <div class="account-actions">
                        <span class="account-name">{{ currentUser.name }}</span>
                        <button class="button button-small button-outline" type="button" @click="$emit('logout')">
                            Déconnexion
                        </button>
                    </div>
                </template>
                <template v-else>
                    <RouterLink class="nav-link" to="/connexion" @click="closeMenu">Connexion</RouterLink>
                    <RouterLink class="button button-small button-primary nav-cta" to="/inscription" @click="closeMenu">
                        Créer un compte
                    </RouterLink>
                </template>
            </nav>
        </div>
    </header>
</template>
