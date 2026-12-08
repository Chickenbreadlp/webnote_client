<script setup lang="ts">
import { SystemBars, SystemBarsStyle } from '@capacitor/core';
import { useDisplay } from 'vuetify';

const route = useRoute();
const documentStore = useDocumentStore();
const netConn = useNetConn();

const { xs } = useDisplay();
const isApp = useIsApp()

if (isApp.value) {
  useHead({
    meta: [
      { name: 'viewport', content: 'width=device-width, initial-scale=1, viewport-fit=cover' }
    ]
  })
  SystemBars.setStyle({ style: SystemBarsStyle.Dark })

  const settingsStore = useSettingsStore();
  const matchMedia = window.matchMedia('(prefers-color-scheme: dark)')
  if (matchMedia) {
    function setTheme({ matches }: { matches: boolean }) {
      settingsStore.theme = matches ? 'dark' : 'light'
    }

    setTheme(matchMedia)
    matchMedia.addEventListener('change', setTheme)

    onBeforeUnmount(() => {
      matchMedia.removeEventListener('change', setTheme)
    })
  }
}

const navOpen = ref(true);

const pageTitle = computed(() => {
  switch (route.name) {
    case 'index':
      return 'Hauptseite';
    case 'new-text':
      return 'Neues Textdokument';
    case 'new-checklist':
      return 'Neue Checkliste';
    case 'documents-document':
      return documentStore.currentPageDocument?.title;
    case 'edit-text-document':
    case 'edit-checklist-document':
      return documentStore.currentPageDocument?.title + ' bearbeiten';
    default:
      return route.name;
  }
});
</script>

<template>
  <NuxtLayout>
    <v-app
      :class="{
        'app-layout': isApp
      }"
    >
      <v-layout>
        <v-navigation-drawer v-model="navOpen" mobile-breakpoint="sm">
          <conn-status />
          <v-divider />
          <nav-list />
        </v-navigation-drawer>

        <v-app-bar
          class="main-nav-bar"
          color="primary"
        >
          <template v-slot:prepend v-if="xs">
            <v-app-bar-nav-icon @click.stop="navOpen = !navOpen" />
          </template>

          <v-app-bar-title>{{ pageTitle }}</v-app-bar-title>

          <template v-slot:append>
            <quick-options />
          </template>
        </v-app-bar>

        <v-main>
          <NuxtPage />
        </v-main>
      </v-layout>

      <div v-if="isApp" class="mobile-app-underlay mobile-app-overlay--header bg-teal" />
      <div v-if="isApp" class="mobile-app-overlay mobile-app-overlay--header" />
      <div v-if="isApp" class="mobile-app-overlay mobile-app-overlay--footer" />

      <v-overlay
        :model-value="netConn.callbacks.length > 0"
        location-strategy="connected"
        scroll-strategy="none"
        class="d-flex justify-center align-center"
        persistent
      >
        <v-progress-circular
          indeterminate
          :size="100"
          :width="5"
        />
      </v-overlay>
    </v-app>
  </NuxtLayout>
</template>

<style lang="scss">
.non-selectable {
  user-select: none;
}

.v-main {
  max-height: 100vh;
  overflow-y: auto;
  overscroll-behavior: contain;
}

.app-layout {
  .main-nav-bar {
    top: $viewport-inset-top !important;
    padding-right: $viewport-inset-right !important;
  }
  .v-list--nav {
    padding-left: calc($viewport-inset-left + 8px);
    padding-bottom: calc($viewport-inset-bottom + 8px);
  }
  .v-main {
    padding-top: calc(var(--v-layout-top) + $viewport-inset-top);
    padding-bottom: calc(var(--v-layout-bottom) + $viewport-inset-bottom);
    //padding-right: calc(var(--v-layout-right) + $viewport-inset-right);
  }

  .mobile-app-underlay {
    position: fixed;
    left: 0;
    right: 0;
    z-index: 0;
    backdrop-filter: none;
  }
  .mobile-app-overlay {
    position: fixed;
    z-index: 2000;
    left: 0;
    right: 0;
    backdrop-filter: blur(4px);
    background-color: rgba(0,0,0,.26);

    &--header {
      height: $viewport-inset-top;
      top: 0;
    }
    &--footer {
      height: $viewport-inset-bottom;
      bottom: 0;
    }
  }
}
</style>
