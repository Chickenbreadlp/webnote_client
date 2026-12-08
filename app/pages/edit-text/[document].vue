<script setup lang="ts">
import { DateTime } from "luxon";
import { useIsApp } from '~/composables/useIsApp.ts';

const router = useRouter()
const documentStore = useDocumentStore();

const isApp = useIsApp()
documentStore.inProgressDocument = {
  changed: false,
  savable: true
}
documentStore.saveInProgress = false;

let startingVals = {
  id: '',
  text: ''
}

const text = ref('');

const textError = ref<string | null>('Text ist erforderlich');

watch(text, (newVal) => {
  if (newVal.trim() === '') {
    textError.value = 'Text ist erforderlich';
  }
  else if (textError.value) {
    textError.value = null;
  }
});

watch(() => documentStore.saveInProgress, async () => {
  const changeDocument: DocumentChange = {
    type: 'update',
    timestamp: DateTime.utc().toISO(),
    document: startingVals.id,
  };

  if (text.value !== startingVals.text)
    changeDocument.textChange = text.value;

  await documentStore.stageChange(changeDocument);
  await router.push('/documents/' + startingVals.id);
})

onMounted(async () => {
  await nextTick();
  if (documentStore.currentPageDocument && 'text' in documentStore.currentPageDocument) {
    startingVals = {
      id: documentStore.currentPageDocument.id,
      text: documentStore.currentPageDocument.text
    };

    text.value = startingVals.text;

    effect(() => {
      documentStore.inProgressDocument.changed =
        text.value !== '' &&
        text.value !== startingVals.text
      ;
    });
  }
  else {
    router.push('/');
  }
})
</script>

<template>
  <div
    :class="{
      'app-layout': isApp
    }"
  >
    <v-container>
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