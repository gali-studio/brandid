import { describe, expect, it } from "vitest";
import { todoList, type TodoBrand } from "@/lib/todo";

const brand = (id: string, status = "draft"): TodoBrand => ({ id, name: id, slug: id, primary_color: "#000000", status });
const none = { sections: {}, comments: {}, reviewing: new Set<string>(), licences: {} };

describe("todoList", () => {
  it("met les demandes du client avant le travail en cours", () => {
    const todos = todoList([brand("a"), brand("b")], {
      ...none,
      sections: { a: { done: 1, total: 3 }, b: { done: 0, total: 4, rejected: 1 } },
      comments: { a: 2 },
    });
    expect(todos.map((t) => [t.brand.id, t.label])).toEqual([
      ["b", "1 section à modifier"],
      ["a", "2 commentaires à traiter"],
      ["a", "2 sections à valider"],
      ["b", "3 sections à valider"],
    ]);
    expect(todos[1].href).toBe("/brand/a?commentaires=1");
  });

  it("n'ajoute pas « à valider » pendant qu'une revue est attendue", () => {
    const todos = todoList([brand("a")], { ...none, sections: { a: { done: 0, total: 2 } }, reviewing: new Set(["a"]) });
    expect(todos.map((t) => t.label)).toEqual(["Réponse du client attendue"]);
  });

  it("ignore les marques archivées", () => {
    expect(todoList([brand("a", "archived")], { ...none, comments: { a: 1 } })).toEqual([]);
  });
});
