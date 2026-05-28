import type { MFManifest, MFEventDeclaration, MFModule, MFManifestInput } from "./types";
import { MFModuleSchema } from "./schemas";

export function defineManifest<T extends MFManifestInput>(m: T): T {
  return m;
}

export async function fetchManifest(baseUrl: string): Promise<MFManifest> {
  const normalized = baseUrl.endsWith("/") ? baseUrl : baseUrl + "/";
  const url = `${normalized}manifest.json`;
  const res = await fetch(url);
  if (!res.ok) throw new Error(`Failed to fetch manifest: ${res.status}`);
  return res.json() as Promise<MFManifest>;
}

export function validateManifest(mod: unknown): asserts mod is MFModule {
  const result = MFModuleSchema.safeParse(mod);
  if (!result.success) {
    const issues = result.error.issues
      .map((i) => `  - ${i.path.join(".")}: ${i.message}`)
      .join("\n");
    throw new Error(
      `Module does not conform to MFModule contract:\n${issues}`,
    );
  }
}

export function getEmittedEvents(
  manifest: MFManifest,
): MFEventDeclaration[] {
  return manifest.events.filter((e) => e.direction === "emits");
}

export function getListenedEvents(
  manifest: MFManifest,
): MFEventDeclaration[] {
  return manifest.events.filter((e) => e.direction === "listens");
}

export function getComponentByName(manifest: MFManifest, name: string) {
  return manifest.components.find((c) => c.name === name);
}
