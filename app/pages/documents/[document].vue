<script setup lang="ts">
import { DateTime } from "luxon";
import { useIsApp } from '~/composables/useIsApp.ts';
import { useListScrollAnchor } from '~/composables/useListScrollAnchor.ts';

definePageMeta({
  middleware: [
    'reset-scroll-anchor'
  ]
})

const CROSSED_CLASSES = 'text-disabled text-decoration-line-through';
const documentStore = useDocumentStore();

const isApp = useIsApp()

const openDocument = computed(() => {
  return documentStore.currentPageDocument;
});
const openDocumentIsList = computed(() => {
  return !!(openDocument.value && 'entries' in openDocument.value);
});

watch(openDocument, (_, oldDoc) => {
  const contentContainerEl = document.querySelector('.v-main')
  if (contentContainerEl && oldDoc) {
    contentContainerEl.scrollTo({ top: 0, behavior: 'instant' })
  }
})

function toggleCrossedState(entry: ChecklistEntry) {
  const changeObj: DocumentChange = {
    type: 'update',
    document: documentStore.currentPageDocument?.id || '',
    timestamp: DateTime.utc().toISO(),
    entryChange: {
      id: entry.id,
      newCrossedState: !entry.crossed
    }
  }
  documentStore.stageChange(changeObj);
}

// Restore the previously saved scroll position of the list
useListScrollAnchor('entryIdx')
</script>

<template>
  <v-container
    :class="{
      'app-layout': isApp
    }"
    :fluid="openDocumentIsList"
  >
    <template v-if="openDocument">
      <div class="text-display" v-if="'text' in openDocument" v-text="openDocument.text" />
      <template v-if="'entries' in openDocument">
        <v-list bg-color="transparent" class="ma-n4 non-selectable">
          <template
            v-for="(entry, i) in openDocument.entries"
            :key="i"
          >
            <v-list-item
              :class="entry.crossed ? CROSSED_CLASSES : ''"
              :data-entry-idx="i"
              @click="toggleCrossedState(entry)"
            >
              <v-list-item-title
                v-text="entry.text"
              />
            </v-list-item>
            <v-divider v-if="i !== openDocument.entries.length - 1" />
          </template>
        </v-list>
      </template>
    </template>
    <h1 v-else>
      404 - Not Found
    </h1>
  </v-container>
</template>

<style lang="scss" scoped>
.text-display {
  font-family: "Roboto", sans-serif;
  white-space: pre-line;
  overflow-wrap: break-word;
}

.app-layout {
  .text-display {
    padding-right: $viewport-inset-right;
  }

  .v-list-item {
    padding-right: calc(16px + $viewport-inset-right);
  }
}
</style>