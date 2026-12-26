import { createRouter, createWebHistory } from 'vue-router';
import Accueil from './pages/Accueil.vue';
import Connexion from './pages/Connexion.vue';
import Inscription from './pages/Inscription.vue';
import Evenements from './pages/Evenements.vue';
import EspaceOrganisateur from './pages/EspaceOrganisateur.vue';
import MesInscriptions from './pages/MesInscriptions.vue';

const router = createRouter({
    history: createWebHistory(),
    scrollBehavior(to) {
        if (to.hash) {
            return { el: to.hash, top: 24, behavior: 'smooth' };
        }

        return { top: 0 };
    },
    routes: [
        { path: '/', name: 'home', component: Accueil },
        { path: '/connexion', name: 'login', component: Connexion },
        { path: '/inscription', name: 'register', component: Inscription },
        { path: '/evenements', name: 'events', component: Evenements },
        { path: '/organiser', name: 'organizer', component: EspaceOrganisateur },
        { path: '/mes-inscriptions', name: 'registrations', component: MesInscriptions },
        { path: '/:pathMatch(.*)*', redirect: '/' },
    ],
});

const pageTitles = {
    home: 'Accueil',
    login: 'Connexion',
    register: 'Créer un compte',
    events: 'Événements',
    organizer: 'Espace organisateur',
    registrations: 'Mes inscriptions',
};

// Le titre de l’onglet reprend le nom de la page visitée.
router.afterEach((to) => {
    document.title = `${pageTitles[to.name] || 'Agenda'} | EventLBV`;
});

export default router;
