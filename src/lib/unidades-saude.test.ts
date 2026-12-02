import { describe, expect, test } from "vitest";
import unidades from "../../config/unidades_saude_referencia.json";
import { TEXTO_SEM_UNIDADE, referenciaSaude, zones } from "@/lib/radar-data";

describe("unidades de saúde de referência (config/unidades_saude_referencia.json)", () => {
  test("todo bairro usa só unidades confirmadas na base ou o aviso de confirmação", () => {
    const nomes = Object.values(unidades.unidades).map((u) => `${u.nome_oficial} (${u.bairro})`);
    for (const z of zones) {
      const partes = z.upaReference.split(" / ");
      for (const p of partes) expect([...nomes, TEXTO_SEM_UNIDADE]).toContain(p);
      expect(z.upaReference).toBe(referenciaSaude(z.id));
    }
  });

  test("unidades não encontradas na base não aparecem", () => {
    const todos = zones.map((z) => z.upaReference).join(" ");
    expect(todos).not.toMatch(/Olinda|Restaura/);
  });

  test("fonte registrada", () => {
    expect(unidades.fonte.dataset).toContain("dados.recife.pe.gov.br");
  });
});
