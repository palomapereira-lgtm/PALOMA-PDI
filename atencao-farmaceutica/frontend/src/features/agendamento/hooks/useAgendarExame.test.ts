import { describe, expect, it } from "vitest";
import { diaInicial } from "./useAgendarExame";

describe("diaInicial", () => {
  it("escolhe o primeiro dia que ainda tem horário livre", () => {
    expect(
      diaInicial([
        { data: "2026-12-02", temHorarioLivre: false },
        { data: "2026-12-03", temHorarioLivre: true },
        { data: "2026-12-04", temHorarioLivre: true },
      ]),
    ).toBe("2026-12-03");
  });

  it("sem dia livre, fica no primeiro; sem dias, nenhum", () => {
    expect(diaInicial([{ data: "2026-12-02", temHorarioLivre: false }])).toBe("2026-12-02");
    expect(diaInicial([])).toBeNull();
  });
});
