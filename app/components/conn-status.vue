<script setup lang="ts">
import { useIsApp } from '~/composables/useIsApp.ts';

const runtimeConfig = useRuntimeConfig();
const settingsStore = useSettingsStore();
const netConn = useNetConn();

const isApp = useIsApp()
const states: ConnectionStatusConfig = {
  'connected': {
    color: 'success',
    title: 'Verbunden',
  },
  'connecting': {
    color: 'amber-darken-2',
    title: 'Verbindungsaufbau...',
  },
  'connectionLost': {
    color: 'red-darken-3',
    title: 'Verbindung verloren',
  },
  'offline': {
    color: 'pink-darken-3',
    title: 'Offlinemodus',
  },
  'paused': {
    color: 'blue-grey-darken-2',
    title: 'Synchronisation pausiert',
  }
}

const status = computed(() => {
  if (runtimeConfig.public.offlineMode) return 'offline';
  else if (settingsStore.syncPaused) return 'paused';
  else {
    switch (netConn.wsConnectionStatus) {
      case WSReadyState.OPEN:
        return 'connected';
      case WSReadyState.CONNECTING:
        return 'connecting';
      default:
        return 'connectionLost';
    }
  }
});

function toggleSyncPause() {
  settingsStore.syncPaused = !settingsStore.syncPaused;
}
</script>

<template>
  <v-list
    class="conn-status non-selectable py-0"
    :class="{
      'conn-status--app': isApp
    }"
    :bg-color="states[status].color"
  >
    <v-list-item
      class="py-3"
      :title="states[status].title"
      subtitle="Verbindungsstatus"
      @click="toggleSyncPause()"
    />
  </v-list>
</template>

<style lang="scss" scoped>
.conn-status--app {
  padding-top: $viewport-inset-top;
  padding-left: $viewport-inset-left;
}
</style>
