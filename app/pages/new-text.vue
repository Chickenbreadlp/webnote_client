<script setup lang="ts">
import { DateTime } from 'luxon';
import { useIsApp } from '~/composables/useIsApp.ts';

const router = useRouter();
const documentStore = useDocumentStore();

const isApp = useIsApp()
documentStore.inProgressDocument = {
  changed: false,
  savable: false
}
documentStore.saveInProgress = false;

const title = ref('');
const text = ref('');

const titleError = ref<string | null>('Seitentitel ist erforderlich');
const textError = ref<string | null>('Text ist erforderlich');

watch(title, (newVal) => {
  if (documentStore.documents.find(document => document.id === generatePageId(newVal))) {
    titleError.value = 'Dieser Seitentitel kann nicht verwendet werden';
    documentStore.inProgressDocument.savable = false;
  } else if (newVal.trim() === '') {
    titleError.value = 'Seitentitel ist erforderlich';
    documentStore.inProgressDocument.savable = false;
  } else if (titleError.value) {
    titleError.value = null;
    documentStore.inProgressDocument.savable = true;
  }
});
watch(text, (newVal) => {
  if (newVal.trim() === '') {
    textError.value = 'Text ist erforderlich';
  }
  else if (textError.value) {
    textError.value = null;
  }
});

effect(() => {
  documentStore.inProgressDocument.changed = title.value !== '' && text.value !== '';
});

watch(() => documentStore.saveInProgress, async () => {
  const newDocument: DocumentChange = {
    type: 'create',
    timestamp: DateTime.utc().toISO(),
    document: generatePageId(title.value),
    title: title.value,
    content: text.value
  }
  await documentStore.stageChange(newDocument);
  await router.push('/documents/' + newDocument.document);
});
</script>

<template>
  <div
    :class="{
      'app-layout': isApp
    }"
  >
    <v-container>
      <v-text-field
        v-model="title"
        label="Seitentitel"
        :error="!!titleError"
        :error-messages="titleError"
        class="mb-4"
      />
      <v-textarea
        v-model="text"
        label="Text"
        :error="!!textError"
        :error-messages="textError"
        auto-grow
      />
    </v-container>
  </div>
</template>

<style lang="scss" scoped>
.app-layout {
  padding-right: $viewport-inset-right;
}
</style>