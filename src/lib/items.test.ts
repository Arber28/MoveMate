import { describe, expect, it } from "vitest";
import { buildPivot, computeStats, effectivePrice, filterItems } from "./items";
import { roomEmoji, roomName, PIVOT_COLUMNS } from "./catalog";
import { joinLinks, parsePrice, priceToInput, splitLinks } from "./format";
import { EMPTY_FILTERS, type Item } from "./types";

let id = 1;
const item = (over: Partial<Item>): Item => ({
  id: id++,
  title: "Produkt",
  room: "🛋 Wohnzimmer",
  priority: "P0",
  link: "",
  price: 100,
  paid_price: null,
  country: "AT",
  status: "offen",
  image_url: "",
  created_at: "2026-01-01T00:00:00Z",
  ...over,
});

describe("Räume", () => {
  it("trennt Emoji und Name", () => {
    expect(roomName("🛋 Wohnzimmer")).toBe("Wohnzimmer");
    expect(roomName("➕ Flur")).toBe("Flur");
    expect(roomName("Büro")).toBe("Büro");
    expect(roomEmoji("💼 Büro")).toBe("💼");
    expect(roomEmoji("🎮 Gaming")).toBe("🎮");
  });
});

describe("filterItems", () => {
  const items = [
    item({ title: "Sofa", room: "🛋 Wohnzimmer" }),
    item({ title: "Schreibtisch", room: "💼 Büro", priority: "P2", country: "XK" }),
    item({ title: "Pflanze", room: "🌿 Balkon", status: "gekauft" }),
  ];

  it("filtert auch Räume außerhalb der früheren 4er-Liste (Bug-Fix)", () => {
    const r = filterItems(items, "", { ...EMPTY_FILTERS, rooms: ["Büro", "Balkon"] });
    expect(r.map((i) => i.title)).toEqual(["Schreibtisch", "Pflanze"]);
  });

  it("berücksichtigt den Kaufort-Filter (wurde früher ignoriert)", () => {
    const r = filterItems(items, "", { ...EMPTY_FILTERS, countries: ["XK"] });
    expect(r.map((i) => i.title)).toEqual(["Schreibtisch"]);
  });

  it("kombiniert Suche, Priorität und Status", () => {
    expect(filterItems(items, "SOFA", EMPTY_FILTERS)).toHaveLength(1);
    expect(filterItems(items, "", { ...EMPTY_FILTERS, priorities: ["P2"] })).toHaveLength(1);
    expect(filterItems(items, "", { ...EMPTY_FILTERS, statuses: ["gekauft"] })).toHaveLength(1);
  });
});

describe("computeStats", () => {
  it("rechnet Budget, Ist, Ersparnis und Fortschritt", () => {
    const s = computeStats([
      item({ price: 100 }),
      item({ price: 200, status: "gekauft", paid_price: 150 }),
      item({ price: 50, status: "gekauft" }),
    ]);
    expect(s).toMatchObject({ budget: 350, spent: 200, saved: 50, bought: 2, open: 1, total: 3, progress: 67 });
  });

  it("leere Liste → 0 %", () => {
    expect(computeStats([]).progress).toBe(0);
  });
});

describe("effectivePrice", () => {
  it("nutzt bezahlten Preis nur bei gekauften Produkten", () => {
    expect(effectivePrice({ status: "offen", price: 100, paid_price: 80 })).toBe(100);
    expect(effectivePrice({ status: "gekauft", price: 100, paid_price: 80 })).toBe(80);
    expect(effectivePrice({ status: "gekauft", price: 100, paid_price: null })).toBe(100);
  });
});

describe("buildPivot", () => {
  it("gruppiert nach Raumname und summiert je Priorität", () => {
    const p = buildPivot(
      [
        item({ room: "🛋 Wohnzimmer", priority: "P0", price: 100 }),
        item({ room: "Wohnzimmer", priority: "P3", price: 40 }),
        item({ room: "🍳 Küche", priority: "P1", price: 500 }),
      ],
      PIVOT_COLUMNS,
    );
    expect(p.total).toBe(640);
    expect(p.rows.map((r) => r.room)).toEqual(["Küche", "Wohnzimmer"]);
    expect(p.rows[1].byPriority).toEqual({ P3: 40, P2: 0, P1: 0, P0: 100 });
    expect(p.byPriority.P1).toBe(500);
  });
});

describe("parsePrice", () => {
  it.each([
    ["12,50", 12.5],
    ["12.50", 12.5],
    ["1.250,00", 1250],
    ["1,250.00", 1250],
    ["1.250.000", 1250000],
    ["1.250", 1250],
    ["0.5", 0.5],
    ["€ 99", 99],
    ["", null],
    ["abc", null],
  ])("%s → %s", (input, expected) => {
    expect(parsePrice(input)).toBe(expected);
  });

  it("formatiert für die Eingabe zurück", () => {
    expect(priceToInput(12.5)).toBe("12,5");
    expect(priceToInput(0)).toBe("");
    expect(priceToInput(null)).toBe("");
  });
});

describe("Links", () => {
  it("bleibt mit einem einzelnen alten Link kompatibel", () => {
    expect(splitLinks("https://a.at")).toEqual(["https://a.at"]);
    expect(splitLinks("")).toEqual([]);
    expect(splitLinks(null)).toEqual([]);
  });
  it("speichert mehrere Links zeilenweise und ignoriert leere", () => {
    const saved = joinLinks(["https://a.at", " ", "https://b.at "]);
    expect(saved).toBe("https://a.at\nhttps://b.at");
    expect(splitLinks(saved)).toEqual(["https://a.at", "https://b.at"]);
  });
});
