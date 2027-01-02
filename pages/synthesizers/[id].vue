<template>
  <v-layout class="d-flex flex-column justify-center align-center" v-if="status === 'failed'">
    <div class="mb-8">{{ useI18n().t('synthesizers.loader.failed') }}</div>
    <v-btn to="/synthesizers">{{ useI18n().t('common.back') }}</v-btn>
  </v-layout>
  <v-layout class="d-flex flex-column justify-center align-center" v-else-if="status === 'loading'">
    <v-progress-circular indeterminate size="80" class="mb-8" />
    <div>
      <div class="d-flex" v-for="(state, name) in loading">
        <div class="flex-0-1 pr-8">{{ useI18n().t(`synthesizers.loader.${name}`) }}</div>
        <div class="flex-1-0 text-right text-green" v-if="state === 'loaded'">OK</div>
      </div>
    </div>
  </v-layout>
  <div v-else @mousedown.capture="initialize" class="full-size">
    <sp-stage
      v-if="synthesizer"
      :target="synthesizer"
      @zoom="deltaY => zoomSynthesizer(synthesizer, deltaY)"
      @pan-released="(from, to) => panSynthesizer(synthesizer, from, to)"
    >
      <synthesizer-background />
      <sp-stage-svg-layer name="modules">
        <sp-stage-draggable
          v-for="module in modules"
          :target="module"
          :sx="SLOT_SIZE"
          :sy="RACK_HEIGHT"
          :accepts="position => acceptsModuleAt(module, position, modules)"
          @moved="() => syncModule(module)"
          @released="(from, to) => moveModuleAdapter(module, from, to, modules)"
        >
          <module v-if="!module.deleted" :module @deleted="onDeleted(module)" @disconnected="() => cablesAdapter.unplugModule(module)">
            <g v-for="control in module.controls" :transform="translate({ x: +(control.payload.x || 0), y: +(control.payload.y || 0)})">
              <sp-control-wrapper v-bind="{ control, module, synthesizer, ...control.payload }" />
            </g>
          </module>
        </sp-stage-draggable>
      </sp-stage-svg-layer>
      <sp-stage-svg-layer name="forefront" />
      <sp-stage-svg-layer name="cables">
        <cable-list :cables="cables" />
        <cable-creation v-if="cableDrag.step !== 'idle'" />
      </sp-stage-svg-layer>
    </sp-stage>
    <synthesizer-menu v-if="synthesizer.id" :add="addModule" :editable="editable" @recenter="resetSynthesizer(synthesizer)" />
  </div>
</template>

<script setup lang="ts">
import { RACK_HEIGHT, SLOT_SIZE } from "../../features/synthesizers/core/shared/Constants"
import type { AudioModule, Synthesizer } from '~/types/Index';
import { deleteModule } from '~/utils/functions/modules';
import { translate } from "~/utils/functions/svg"
import { useI18n } from 'vue-i18n';
import { panSynthesizer, resetSynthesizer, zoomSynthesizer } from '~/features/synthesizers/shell/legacy/viewport.adapter';
import { acceptsModuleAt, moveModuleAdapter, syncModule } from '~/features/synthesizers/shell/legacy/module.adapter';
import { makeHub } from '~/features/midi/shell/hub';
import { CABLES, MIDI_HUB } from '~/features/synthesizers/shared/Constants';
import { startMidi, type MidiSession } from '~/features/midi/shell/session';
import type { MidiMessage } from '~/features/midi/core/data/MidiMessage.type';
import { type Cable } from "~/features/cables/core/data/Cable.type"
import type { CableDrag } from '~/features/cables/core/data/CableDrag.type';
import { IDLE_DRAG } from '~/features/cables/core/shared/Constants';
import { createCables } from '~/features/cables/shell/legacy/cables.adapter';
import { toObjectId } from '~/features/shared/data/ObjectId.type';
import { listLinks } from '~/features/cables/shell/api/listLinks.http';
import { loadSynthesizerAdapter } from '~/features/synthesizers/shell/legacy/synthesizerLoad.instance';
import type { LoadTarget } from '~/features/synthesizers/shell/legacy/synthesizerLoad.adapter';
import { INITIAL_LOADING } from '~/features/synthesizers/shared/Loading';
import type { ListStatus } from "~/features/synthesizers/core/data/ListStatus.type";
import type { LoadingState } from "~/features/synthesizers/core/data/Loading.type";
import { openModulesSession } from "~/features/synthesizers/shell/legacy/modulesSession.instance";
import { addModule as addModuleAdapter } from "~/features/synthesizers/shell/legacy/addModule.adapter";
import type { CatalogEntry } from "~/features/synthesizers/core/data/Catalog.type";
import { canEdit } from "~/features/synthesizers/core/shared/membership";
import type { AdditionOutcome } from "~/features/synthesizers/core/data/ModuleAddition.type";

async function onDeleted(module: AudioModule) {
  await cablesAdapter.unplugModule(module)
  await deleteModule(module)
}

definePageMeta({ layout: false });

const hub = makeHub()

provide(MIDI_HUB, hub)

const midiLearn = useMidiLearn()

const modulesSession = openModulesSession()

let session: MidiSession | null = null
let unlistenLearn = (): void => {}

onMounted(() => {
  session = startMidi({ navigator, window }, hub.emit)
  unlistenLearn = hub.listen((message: MidiMessage): void => { void midiLearn.receive(message) })
})

onBeforeUnmount(() => {
  session?.stop()
  session = null
  unlistenLearn()
  midiLearn.reset()
  modulesSession.dispose()
})

const id: string = useRoute().params.id as string;

const synthesizer: Ref<Synthesizer> = ref(createEmptySynthesizer());
const modules: Ref<AudioModule[]> = ref([]);
const cables: Ref<Cable[]> = ref([]);
const cableDrag: Ref<CableDrag> = ref(IDLE_DRAG)
const cablesAdapter = createCables(toObjectId(id), () => modules.value, cables, cableDrag)

const status = ref<ListStatus>("loading")

const loading = ref<LoadingState>(INITIAL_LOADING)

const target: LoadTarget = {
  loading,
  synthesizer,
  status,
  modules,
}

const links = { fetch: () => listLinks(toObjectId(id)), plug: cablesAdapter.load }

loadSynthesizerAdapter(toObjectId(id), target, modulesSession.instantiate, links)

provide(CABLES, cablesAdapter)

const editable = computed(() => canEdit(synthesizer.value.members, useSession().username))

function addModule(entry: CatalogEntry): Promise<AdditionOutcome> {
  return addModuleAdapter(toObjectId(id), entry, modules, modulesSession.instantiate)
}

const initialized: Ref<boolean> = ref(false);

function initialize() {
  if (!initialized.value) {
    useAudio().context.resume();
    initialized.value = true;
  }
}
</script>

<style scoped>
.full-size {
  width: 100vw;
  height: 100vh;
}
</style>