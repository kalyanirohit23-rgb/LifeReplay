import { describe, expect, it } from "vitest";
import { roleCan } from "@lifereplay/shared";

describe("roleCan", () => {
  it("grants owners full access", () => {
    expect(roleCan("OWNER", "memory:delete")).toBe(true);
    expect(roleCan("OWNER", "member:manage")).toBe(true);
  });

  it("lets editors write but not manage members", () => {
    expect(roleCan("EDITOR", "memory:write")).toBe(true);
    expect(roleCan("EDITOR", "member:manage")).toBe(false);
  });

  it("limits viewers to read-only", () => {
    expect(roleCan("VIEWER", "memory:read")).toBe(true);
    expect(roleCan("VIEWER", "memory:write")).toBe(false);
  });
});
