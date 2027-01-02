<template>
  <v-btn-group divided class="position-absolute menu-btn-group" color="deep-purple darken-2" rounded="pill">
    <sp-button-with-tooltip label="common.back" icon="chevron-left" to="/synthesizers" />
    <module-creator v-if="editable" :add="add" />
    <sp-button-with-tooltip @click="useLinksDisplay().toggle()" :icon="linksIcon" :label="`synthesizers.cables.${cablesLabel}`" />
    <sp-button-with-tooltip label="synthesizers.center" icon="compass-outline" @click="emit('recenter')" />
  </v-btn-group>
</template>

<script lang="ts" setup>
import { useLinksDisplay } from '~/composables/links/useLinksDisplay';
import type { CatalogEntry } from '~/features/synthesizers/core/data/Catalog.type';
import type { AdditionOutcome } from '~/features/synthesizers/core/data/ModuleAddition.type';

defineProps<{ add: (entry: CatalogEntry) => Promise<AdditionOutcome>, editable: boolean }>();

type EmitType = {
  recenter: [ ]
}
const emit = defineEmits<EmitType>();

const linksIcon = computed((): string => {
  return useLinksDisplay().displayed ? 'eye-outline' : 'eye-off-outline'
});

const cablesLabel = computed((): string => {
  return useLinksDisplay().displayed ? 'hide' : 'show';
})
</script>

<style scoped>
.menu-btn-group {
  top: 30px;
  left: 30px;
}
</style>