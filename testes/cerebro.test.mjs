// Testa a memória numa pasta temporária, sem modelo e sem custo: node testes/cerebro.test.mjs
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";

const SCRIPT = fileURLToPath(new URL("../scripts/cerebro.mjs", import.meta.url));

function caso(nome, fn) {
  test(nome, () => {
    const pasta = mkdtempSync(join(tmpdir(), "cerebro-"));
    const roda = (...args) => {
      const r = spawnSync(process.execPath, [SCRIPT, ...args], { encoding: "utf8", env: { ...process.env, ATELIE_PESSOAL: pasta } });
      return { sai: r.stdout + r.stderr, codigo: r.status };
    };
    const le = (f) => readFileSync(join(pasta, f), "utf8");
    const poe = (f, t) => writeFileSync(join(pasta, f), t);
    const id = (texto) => roda("lembrar", "--tudo").sai.split("\n").find((l) => l.includes(texto)).match(/\[(\w+)\]/)[1];
    try { fn({ pasta, roda, le, poe, id }); } finally { rmSync(pasta, { recursive: true, force: true }); }
  });
}

caso("vazia não quebra nem cria arquivo", ({ roda, le }) => {
  assert.match(roda("lembrar", "painel").sai, /vazia/);
  assert.match(roda("maduro").sai, /Nada amadureceu/);
  assert.throws(() => le("gosto.md"));
});

caso("anota na seção certa e lembra", ({ roda, le }) => {
  roda("anotar", "recusado", 'painel de vendas: "tá muito básica" · tabela sozinha não basta');
  roda("anotar", "aprovado", 'lista de metas: "agora sim" · valor editável na própria linha');
  const t = le("gosto.md");
  assert.ok(t.indexOf("tabela sozinha") > t.indexOf("## Recusado") && t.indexOf("tabela sozinha") < t.indexOf("## Aprovado"));
  assert.ok(t.indexOf("valor editável") < t.indexOf("## Jeito de trabalhar"));
  assert.match(roda("lembrar").sai, /Recusado\n\[\w+\].*tabela sozinha[^]*Aprovado\n/);
});

caso("linha parecida não duplica, mesmo no lado oposto", ({ roda, le }) => {
  roda("anotar", "recusado", "borda colorida no card · nunca usar borda colorida");
  const r = roda("anotar", "aprovado", "borda colorida no card do painel · pode usar");
  assert.equal(r.codigo, 3);
  assert.match(r.sai, /^Recusado: \[/);
  assert.doesNotMatch(le("gosto.md"), /pode usar/);
  assert.equal(roda("anotar", "aprovado", "borda colorida no card do painel · pode usar", "--novo").codigo, 0);
});

caso("na segunda vez vira regra sozinha, vem primeiro e mostra o lado", ({ roda, id }) => {
  roda("anotar", "recusado", "neon roxo no fundo · nunca");
  roda("anotar", "recusado", "tela genérica · começar pela estrutura");
  const r = roda("reforcar", id("tela genérica"), "tela genérica de novo · três estruturas antes do visual");
  assert.match(r.sai, /×2: .*três estruturas[^]*Virou regra/);
  assert.match(roda("lembrar", "neon").sai, /^Regras.*\n\(Recusado\) .*três estruturas.*×2\nRecusado\n.*neon/);
  assert.match(roda("reforcar", id("três estruturas")).sai, /falhou de novo/);
  assert.match(roda("maduro").sai, /Maduras.*\n.*três estruturas.*×3/);
});

caso("regra aprovada que se repete não é falha, e erro próprio tem seção", ({ roda, le, id }) => {
  roda("anotar", "aprovado", "valor editável na linha · repetir");
  roda("reforcar", id("valor editável"));
  assert.doesNotMatch(roda("reforcar", id("valor editável")).sai, /falhou/);
  roda("anotar", "erro", "título cortado a 390 px · medir o nome mais comprido");
  assert.ok(le("gosto.md").indexOf("título cortado") > le("gosto.md").indexOf("## Erros meus"));
});

caso("digerida sai da lembrança e avisa se voltar", ({ roda, id }) => {
  roda("anotar", "recusado", "ícone torto no botão · centrar ícone pela tinta");
  const i = id("ícone torto");
  roda("digerir", i);
  assert.match(roda("lembrar", "ícone").sai, /vazia/);
  assert.match(roda("anotar", "recusado", "ícone torto no botão outra vez").sai, /já é regra da skill/);
  assert.match(roda("reforcar", i).sai, /não está funcionando/);
});

caso("limite corta, recusa tem prioridade e o corte é avisado", ({ roda, poe }) => {
  const linhas = (n, s) => Array.from({ length: n }, (_, i) => `- 2026-01-01 · ${s}${i} com um texto comprido o bastante para ocupar`).join("\n");
  poe("gosto.md", `# Gosto\n\n## Aprovado\n\n${linhas(20, "sim")}\n\n## Recusado\n\n${linhas(10, "vidro")}\n- 2026-01-01 · gráfico de pizza · nunca\n`);
  const { sai } = roda("lembrar", "gráficos", "--limite", "120");
  assert.match(sai.split("\n")[1], /pizza/);
  assert.doesNotMatch(sai, /sim\d/);
  assert.match(sai, /Não couberam \d+, \d+ delas recusas/);
});

caso("presa só aparece quando tem a ver", ({ roda }) => {
  roda("anotar", "presa", "calculadora X: o resultado responde enquanto arrasta · serve em simulação");
  assert.doesNotMatch(roda("lembrar", "perfil").sai, /calculadora/);
  assert.match(roda("lembrar", "simulador").sai, /Presas\n.*calculadora/);
});

caso("respeita arquivo escrito à mão: linha quebrada e CRLF", ({ roda, le, poe, id }) => {
  poe("gosto.md", "# Gosto\r\n\r\n## Recusado\r\n\r\n- 2026-01-01 · primeira parte\r\n  segunda parte\r\n- outra, sem data\r\n");
  assert.match(roda("lembrar").sai, /primeira parte segunda parte/);
  roda("reforcar", id("primeira parte"));
  assert.match(le("gosto.md"), /- 2026-01-01 · primeira parte segunda parte · ×2 \(.{10}\)\r\n- outra, sem data\r\n$/);
  roda("esquecer", id("outra, sem data"));
  assert.doesNotMatch(le("gosto.md"), /outra|[^\r]\n/);
});

caso("gosto de um projeto não vaza para outro, nem sai da pasta", ({ pasta, roda }) => {
  mkdirSync(join(pasta, "gosto"));
  roda("anotar", "recusado", "fonte serifada no app", "--projeto", "Lua");
  assert.match(roda("lembrar", "--projeto", "Lua").sai, /serifada/);
  assert.match(roda("lembrar", "--projeto", "Sol").sai, /vazia/);
  assert.equal(roda("anotar", "recusado", "x", "--projeto", "../fora").codigo, 1);
});

caso("texto comprido é recusado", ({ roda }) => {
  assert.match(roda("anotar", "jeito", "palavra ".repeat(41)).sai, /41 palavras/);
});
