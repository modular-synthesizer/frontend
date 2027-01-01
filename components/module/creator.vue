<template>
  <v-dialog v-model="display" fullscreen scrollable :persistent="adding">
    <template v-slot:activator="{ props }">
      <sp-button-with-tooltip v-bind="props" label="modules.add" />
    </template>
    <v-card>
      <v-toolbar>
        <v-toolbar-title>{{ $t('modules.creator.title') }}</v-toolbar-title>
        <v-spacer></v-spacer>
        <v-btn icon @click="display = false" :disabled="adding">
          <v-icon>mdi-close</v-icon>
        </v-btn>
      </v-toolbar>
      <v-alert v-if="additionFailed" type="error" variant="outlined" class="ma-4 flex-grow-0">
        {{ $t('modules.creator.errors.addition') }}
      </v-alert>
      <v-card-text>
        <div v-if="status === 'loading'" class="d-flex justify-center">
          <v-progress-circular indeterminate size="64" />
        </div>
        <v-alert v-else-if="status === 'failed'" type="error" variant="outlined">
          {{ $t('modules.creator.errors.catalog') }}
        </v-alert>
        <template v-else-if="status === 'loaded'">
          <v-container v-for="category in categories" :key="category.name">
            <v-row>
              <v-col cols="12">
                <div class="text-h4">{{ $t(`categories.names.${category.name}`) }}</div>
              </v-col>
            </v-row>
            <v-row>
              <v-col cols="12">
                <v-list>
                  <v-list-item
                    v-for="entry in category.entries"
                    :key="entry.id"
                    :disabled="adding"
                    :title="$t(`modules.${category.name}.${entry.name}.title`)"
                    :subtitle="$t(`modules.${category.name}.${entry.name}.description`)"
                    @click="select(entry)"
                  />
                </v-list>
              </v-col>
            </v-row>
          </v-container>
        </template>
      </v-card-text>
    </v-card>
  </v-dialog>
</template>

<script lang="ts" setup>
import type { CatalogEntry, CatalogStatus } from '~/features/synthesizers/core/data/Catalog.type';
import type { AdditionOutcome } from '~/features/synthesizers/core/data/ModuleAddition.type';
import { groupByCategory } from '~/features/synthesizers/core/shared/catalog';
import { loadCatalog } from '~/features/synthesizers/shell/legacy/catalog.adapter';
import { assertNever } from '~/features/shared/facts';

const { add } = defineProps<{ add: (entry: CatalogEntry) => Promise<AdditionOutcome> }>();

const display = ref(false);
const adding = ref(false);
const additionFailed = ref(false);

const entries = ref<CatalogEntry[]>([]);
const status = ref<CatalogStatus>('idle');
const categories = computed(() => groupByCategory(entries.value));

watch(display, opened => {
  if (!opened) return;
  additionFailed.value = false;
  void loadCatalog({ entries, status });
});

function receive(outcome: AdditionOutcome): void {
  switch (outcome) {
    case 'added':
      display.value = false;
      return;
    case 'failed':
      additionFailed.value = true;
      return;
    case 'cancelled':
      return;
    default:
      assertNever(outcome);
  }
}

async function select(entry: CatalogEntry): Promise<void> {
  additionFailed.value = false;
  adding.value = true;
  try {
    receive(await add(entry));
  } finally {
    adding.value = false;
  }
}
</script>