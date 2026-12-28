import { act } from "react";
import { createRoot } from "react-dom/client";
import { afterEach, describe, expect, it, vi } from "vitest";
import SettingsField from "@/components/account/SettingsField";
import { licenceText } from "@/components/account/LicencesTab";
import { sortBrands } from "@/lib/brandList";
import { fromOldSettings, settingsHref, toSettingsTab } from "@/lib/settings";

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
const at = (days: number) => new Date(Date.now() + days * 86_400_000).toISOString();

describe("adresse des paramètres", () => {
  it("s'ouvre et se ferme sans perdre la vue en cours", () => {
    const open = settingsHref("/dashboard", "?vue=revue", "agence");
    expect(open).toBe("/dashboard?vue=revue&parametres=agence");
    expect(settingsHref("/dashboard", open.split("?")[1], null)).toBe("/dashboard?vue=revue");
    expect([toSettingsTab(null), toSettingsTab("x"), toSettingsTab("securite")]).toEqual([null, "compte", "securite"]);
  });
  it("garde les anciens liens valables", () => {
    expect([fromOldSettings("?tab=security"), fromOldSettings("")]).toEqual(["/dashboard?parametres=securite", "/dashboard?parametres=compte"]);
  });
});

describe("licences", () => {
  it("dit ce qui est couvert et ne réclame qu'au bon moment", () => {
    expect(licenceText(undefined)).toMatchObject({ renew: false });
    expect(licenceText({ status: "beta", period_end: at(200) })).toMatchObject({ renew: false });
    expect(licenceText({ status: "active", period_end: at(10) })).toMatchObject({ renew: true });
    expect(licenceText({ status: "active", period_end: at(-2) }).text).toContain("reste en ligne");
    expect(licenceText({ status: "active", period_end: at(-30) }).text).toContain("hors ligne");
  });
});

it("trie les marques sans toucher à la liste reçue", () => {
  const list = [{ id: "1", name: "Zola", updated_at: "2026-02" }, { id: "2", name: "élan", updated_at: "2026-01" }, { id: "3", name: "Kora", updated_at: "2026-03" }];
  const progress = { "2": { done: 4, total: 4 }, "1": { done: 1, total: 4 } };
  const ids = (s: Parameters<typeof sortBrands>[1]) => sortBrands(list, s, progress).map((b) => b.id).join("");
  expect([ids("recentes"), ids("nom"), ids("avancement")]).toEqual(["312", "231", "213"]);
  expect(list[0].id).toBe("1");
});

describe("réglage", () => {
  let host: HTMLElement;
  let root: ReturnType<typeof createRoot>;
  afterEach(async () => { await act(async () => root.unmount()); host.remove(); });
  it("se lit, s'ouvre, et reste ouvert si l'enregistrement échoue", async () => {
    const onSave = vi.fn().mockResolvedValueOnce(false).mockResolvedValueOnce(true);
    host = document.body.appendChild(document.createElement("div"));
    root = createRoot(host);
    await act(async () => root.render(<SettingsField title="Nom" value="Awa" initial="Awa" action="Changer le nom" onSave={onSave} />));
    expect(host.querySelector("input")).toBeNull();
    await act(async () => (host.querySelector("button") as HTMLElement).click());
    const input = host.querySelector("input")!;
    await act(async () => { Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value")!.set!.call(input, " Awa K "); input.dispatchEvent(new Event("input", { bubbles: true })); });
    const submit = () => act(async () => { host.querySelector("form")!.dispatchEvent(new Event("submit", { bubbles: true, cancelable: true })); });
    await submit();
    expect(onSave).toHaveBeenCalledWith("Awa K");
    expect(host.querySelector("input")).toBeTruthy();
    await submit();
    expect(host.querySelector("input")).toBeNull();
  });
});
