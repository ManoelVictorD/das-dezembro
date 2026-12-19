// Regressao 19/12/2026: alerta CodeQL 8 js/file-system-race no
// visual-qa-check (existsSync por caminho antes de abrir e ler).
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

describe("regressao race de sistema de arquivos no visual-qa-check", () => {
  it("le pelo descritor com O_NOFOLLOW e fstatSync, sem existsSync do arquivo servido", () => {
    const codigo = readFileSync(join(process.cwd(), "scripts/visual-qa-check.mjs"), "utf8");
    expect(codigo).toContain("constants.O_RDONLY | constants.O_NOFOLLOW");
    expect(codigo).toContain("fstatSync(fd).isFile()");
    expect(codigo).toContain("readFileSync(fd)");
    expect(codigo).not.toContain("existsSync(arquivo)");
    expect(codigo).not.toContain("existsSync(semBase)");
    expect(codigo).not.toContain('openSync(arquivo, "r")');
    expect(codigo).not.toContain("existsSync(baseline)");
  });
});
