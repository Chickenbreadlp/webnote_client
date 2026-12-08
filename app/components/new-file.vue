<script setup lang="ts">
import { DateTime } from 'luxon';

const router = useRouter();
const documentStore = useDocumentStore();

const props = defineProps<{
  openDialog: boolean;
  type: 'text' | 'checklist'
}>();

const emit = defineEmits<{
  (e: 'close'): void
}>();

const documentTitle = ref('')
const titleError = ref<string | null>(null);

const inputField = useTemplateRef('editChecklistEntryInput');
function focusInput() {
  if (inputField.value) {
    inputField.value.focus();
  }
}
async function saveEntry() {
  runErrorChecks(documentTitle.value)
  if (titleError.value) {
    return;
  }

  const newDocument: DocumentChange = {
    type: 'create',
    timestamp: DateTime.utc().toISO(),
    document: generatePageId(documentTitle.value),
    title: documentTitle.value,
    content: props.type === 'text' ? '' : []
  }
  await documentStore.stageChange(newDocument);
  console.log(`/edit-${props.type}/${newDocument.document}`);
  await router.push(`/edit-${props.type}/${newDocument.document}`);
  emit('close')
}

watch(() => props.openDialog, (isOpen) => {
  if (isOpen) {
    documentTitle.value = '';
    titleError.value = null;
    nextTick(() => {
      titleError.value = null;
      focusInput();
    })
  }
});


function runErrorChecks(currentTitle: string) {
  if (documentStore.documents.find(document => document.id === generatePageId(currentTitle))) {
    titleError.value = 'Dieser Seitentitel kann nicht verwendet werden';
  } else if (currentTitle.trim() === '') {
    titleError.value = 'Seitentitel ist erforderlich';
  } else if (titleError.value) {
    titleError.value = null;
  }
}

watch(documentTitle, (newVal) => {
  runErrorChecks(newVal)
});
</script>

<template>
  <v-dialog
    :model-value="openDialog"
    width="70%"
    min-width="300"
    max-width="600"
    persistent
  >
    <v-card>
      <v-card-title class="px-4 pt-4 new-file-title">
        <template v-if="type === 'text'">
          <v-icon size="24" icon="mdi-text" />
          <span>Neue Text Seite</span>
        </template>
        <template v-else-if="type === 'checklist'">
          <v-icon size="24" icon="mdi-format-list-checks" />
          <span>Neue Checkliste</span>
        </template>
      </v-card-title>
      <v-card-text class="px-4 py-2">
        <v-text-field
          v-model="documentTitle"
          ref="editChecklistEntryInput"
          label="Title"
          required
          hide-details="auto"
          :error-messages="titleError"
          @keydown.enter="saveEntry()"
        />
      </v-card-text>
      <v-card-actions class="px-3 pb-3">
        <v-btn
          text="Abbrechen"
          @click="emit('close')"
        ></v-btn>

        <v-spacer></v-spacer>

        <v-btn
          text="Speichern"
          color="green"
          @click="saveEntry()"
        ></v-btn>
      </v-card-actions>
    </v-card>
  </v-dialog>
</template>

<style scoped>
.new-file-title {
  display: flex;
  flex-flow: row;
  align-items: center;
  gap: 8px;
}
</style>