export const useDocumentStore = defineStore(
    'documents',
    () => {
        const runtimeConfig = useRuntimeConfig();
        const route = useRoute();
        const netConn = useNetConn();

        const inProgressDocument = ref({
            savable: false,
            changed: false
        });
        const saveInProgress = ref(false);

        const documents = ref<DocumentPage[]>([]);
        const stagedChanges = ref<DocumentChange[]>([]);

        const currentPageDocument = computed<DocumentPage | undefined>(() => {
            const id = route.params.document;

            if (typeof id === 'string') {
                // id get's "decoded" by the browser, but we need it encoded here >.>
                const encodedId= encodeURIComponent(id);
                return documents.value.find(document => document.id === encodedId);
            }

            return undefined;
        })

        async function stageChange(change: DocumentChange) {
            if (runtimeConfig.public.offlineMode) {
                applyChange(change);
            }
            else {
                let changeCommitted = false;
                if (netConn.wsConnectionStatus === WSReadyState.OPEN) {
                    changeCommitted = await netConn.postWithCallback(WSMessageTypes.CHANGE, { change });
                }

                if (!changeCommitted && !(change.type === 'update' && 'entryReorder' in change)) {
                    stagedChanges.value.push(change);
                    applyChange(change);
                }
            }
        }
        function applyChange(change: DocumentChange) {
            switch (change.type) {
                case 'create':
                    if (Array.isArray(change.content)) {
                        documents.value.push({
                            id: change.document,
                            title: change.title,
                            entries: change.content
                        })
                    }
                    else {
                        documents.value.push({
                            id: change.document,
                            locked: false,
                            title: change.title,
                            text: change.content
                        });
                    }
                    break;
                case 'update':
                    const documentId = documents.value.findIndex(document => document.id === change.document);
                    if (documentId !== -1) {
                        const documentObj = documents.value[documentId];

                        if (documentObj) {
                            if (change.textChange && 'text' in documentObj) {
                                documentObj.text = change.textChange;
                            }
                            if (change.entryChange && 'entries' in documentObj) {
                                const entryChange = change.entryChange;
                                const entryIndex = documentObj.entries.findIndex(entry => entry.id === entryChange.id);

                                if (entryIndex !== -1) {
                                    const entry = documentObj.entries[entryIndex];

                                    if (entry) {
                                        if (entryChange.newText)
                                            entry.text = entryChange.newText;
                                        if (entryChange.newCrossedState === true || entryChange.newCrossedState === false)
                                            entry.crossed = entryChange.newCrossedState;
                                    }
                                }
                            }
                            if (change.entryAdd && 'entries' in documentObj) {
                                if (change.entryAdd.atTop) {
                                    documentObj.entries.unshift({
                                        id: change.entryAdd.id,
                                        text: change.entryAdd.text,
                                        crossed: change.entryAdd.crossedState
                                    });
                                } else {
                                    documentObj.entries.push({
                                        id: change.entryAdd.id,
                                        text: change.entryAdd.text,
                                        crossed: change.entryAdd.crossedState
                                    });
                                }
                            }
                            if (typeof change.entryRemove === 'number' && 'entries' in documentObj) {
                                const index = documentObj.entries.findIndex(entry => entry.id === change.entryRemove);
                                if (index !== -1) {
                                    documentObj.entries.splice(index, 1);
                                }
                            }
                            if (change.entryReorder && 'entries' in documentObj) {
                                const newEntryOrder = [];
                                for (const entryId of change.entryReorder) {
                                    const entry = documentObj.entries.find(entry => entry.id === entryId);
                                    if (entry) {
                                        newEntryOrder.push(entry);
                                    }
                                }
                                documentObj.entries = newEntryOrder;
                            }
                        }
                    }
                    break;
                case 'delete':
                    documents.value = documents
                        .value
                        .filter(document => document.id !== change.document);
                    break;
            }
        }

        netConn.createStoreLink(
            (docs: DocumentPage[]) => documents.value = docs,
            applyChange,
            () => ([...stagedChanges.value]),
            () => stagedChanges.value = []
        );

        return { documents, currentPageDocument, stagedChanges, stageChange, inProgressDocument, saveInProgress };
    },
    {
        persist: {
            storage: piniaPluginPersistedstate.localStorage(),
            pick: [
                'documents',
                'stagedChanges'
            ]
        }
    }
)