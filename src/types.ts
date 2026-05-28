export interface MFPropDeclaration {
  name: string;
  type: "string" | "number" | "boolean" | "function" | "object" | "array";
  required: boolean;
  description?: string;
  schema?: Record<string, unknown>;
}

export interface MFComponentDeclaration {
  name: string;
  description?: string;
  props: MFPropDeclaration[];
}

export interface MFEventDeclaration {
  event: string;
  description?: string;
  direction: "emits" | "listens";
  payload: Record<string, { type: string; description?: string }>;
}

export interface MFManifest {
  $schema?: string;
  name: string;
  version: string;
  description?: string;
  framework: "react" | "vue" | "angular";
  port?: number;
  components: MFComponentDeclaration[];
  events: MFEventDeclaration[];
}

export type MFManifestInput = {
  [K in keyof MFManifest]: MFManifest[K];
};

export interface UniversalMF {
  mount(el: HTMLElement, props: Record<string, unknown>): void | Promise<void>;
  unmount?(el: HTMLElement): void;
}

export interface MFModule extends UniversalMF {
  manifest: MFManifest;
}
