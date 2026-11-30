import type { AudioModule } from "../Index";
import type { Identified } from "../utils/Identified";

export type Control = Identified & {
  // The component name, used to instanciate it in the dynamic component wrapper.
  component: string;
  // The payload containing all informations regarding the control.
  payload: Record<string, string|number>;
  // This indicates if the control is currently being edited by the user (TRUE) or not (FALSE).
  editing?: boolean;
}

export type ModControl = Control & {
  module: AudioModule,
}