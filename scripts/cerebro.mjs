// A memória da skill: o que a pessoa aprovou e recusou (gosto) e o que foi aprendido em referências (presas).
//   node cerebro.mjs lembrar [palavras do trabalho] [--projeto nome] [--limite 1000] [--tudo]
//   node cerebro.mjs anotar recusado|aprovado|jeito|erro|presa 'texto' [--projeto nome] [--novo]
//   node cerebro.mjs reforcar id ['texto novo']     aconteceu de novo; na segunda vez vira regra sozinha
//   node cerebro.mjs digerir id                     foi para os arquivos da skill
//   node cerebro.mjs esquecer id
//   node cerebro.mjs maduro                         o que já pode ir para a skill, e o que está parado
// Tudo fica em markdown, para a pessoa ler e corrigir à mão. ATELIE_PESSOAL aponta para outra pasta.
import { createHash } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, readdirSync, renameSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const SKILL = join(dirname(fileURLToPath(import.meta.url)), "..");
const PASTA = process.env.ATELIE_PESSOAL || SKILL;
const SECOES = { recusado: "Recusado", aprovado: "Aprovado", jeito: "Jeito de trabalhar", erro: "Erros meus", presa: "Presas" };
const CARACTERES_POR_TOKEN = 2.26; // medido no português desta skill
const MAX_PALAVRAS = 40;
const REPETIU = { gosto: 2, presa: 3 }; // vezes até amadurecer
const PARADA_DIAS = 120;

const madura = (it) => it.vezes >= REPETIU[it.nome === "presas.md" ? "presa" : "gosto"];
const hoje = () => new Date().toLocaleDateString("sv-SE"); // AAAA-MM-DD no fuso da pessoa
const tokens = (s) => Math.ceil(s.length / CARACTERES_POR_TOKEN);
const sair = (msg) => { console.error(msg); process.exit(1); };

const VAZIAS = new Set("que com para por uma uns umas dos das nos nas pelo pela mais mas nao sem sao ser ter tem foi este esta esse essa isso isto aqui ali como quando onde quem sua seu suas seus meu minha the and".split(" "));
/** Raízes curtas, sem acento: "animação" e "animar" viram a mesma coisa. */
const raizes = (s) => new Set(
  s.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase().split(/[^a-z0-9]+/).filter((p) => p.length > 2 && !VAZIAS.has(p)).map((p) => p.slice(0, 5)),
);
const emComum = (a, b) => [...a].filter((x) => b.has(x)).length;

const FIM = /(?: · ×(\d+)(?: \((\d{4}-\d\d-\d\d)\))?)?( · digerida)?$/;

/** Lê um arquivo de memória. Uma linha pode continuar embaixo, com recuo. */
function ler(nome) {
  const caminho = join(PASTA, nome);
  if (!existsSync(caminho)) return [];
  const itens = [];
  let secao = "", aberto = null;
  readFileSync(caminho, "utf8").split(/\r?\n/).forEach((linha, i) => {
    if (linha.startsWith("## ")) { secao = linha.slice(3).trim(); aberto = null; }
    else if (linha.startsWith("- ") && secao) itens.push((aberto = { nome, secao, de: i, ate: i, cru: linha.slice(2).trim() }));
    else if (aberto && /^\s+\S/.test(linha)) { aberto.cru += ` ${linha.trim()}`; aberto.ate = i; }
    else aberto = null;
  });
  for (const it of itens) {
    const [marca, vezes, visto, digerida] = it.cru.match(FIM);
    it.texto = it.cru.slice(0, it.cru.length - marca.length);
    it.data = it.texto.match(/^\d{4}-\d\d-\d\d/)?.[0] ?? "";
    it.vezes = +(vezes ?? 1);
    it.visto = visto ?? it.data;
    it.digerida = Boolean(digerida);
    it.id = createHash("sha1").update(`${nome}\n${it.texto}`).digest("hex").slice(0, 5);
    it.raizes = raizes(it.texto.replace(/^\d{4}-\d\d-\d\d/, ""));
  }
  return itens;
}

const doProjeto = (p) => {
  if (!/^[\p{L}\p{N}][\p{L}\p{N}._ -]*$/u.test(p)) sair(`Nome de projeto inválido: ${p}`);
  return `gosto/${p}.md`;
};
const memorias = (projeto) => ["gosto.md", ...(projeto ? [doProjeto(projeto)] : []), "presas.md"].flatMap(ler);
const todas = () => {
  const dir = join(PASTA, "gosto");
  const projetos = existsSync(dir) ? readdirSync(dir).filter((f) => f.endsWith(".md")).map((f) => `gosto/${f}`) : [];
  return ["gosto.md", ...projetos, "presas.md"].flatMap(ler);
};

function gravar(nome, mudar) {
  const caminho = join(PASTA, nome);
  let texto;
  if (existsSync(caminho)) texto = readFileSync(caminho, "utf8");
  else if (nome === "presas.md") texto = "# Presas\n\nO que foi aprendido em referências. O mecanismo, nunca a aparência.\n\n## Presas\n";
  else texto = readFileSync(join(SKILL, "gosto.modelo.md"), "utf8");
  const quebra = texto.includes("\r\n") ? "\r\n" : "\n";
  const linhas = texto.split(/\r?\n/);
  mudar(linhas);
  mkdirSync(dirname(caminho), { recursive: true });
  // Troca de uma vez: se cair no meio, o arquivo antigo continua inteiro.
  writeFileSync(`${caminho}.tmp`, linhas.join(quebra));
  renameSync(`${caminho}.tmp`, caminho);
}

const mostrar = (it) => `[${it.id}] ${it.texto}${it.vezes > 1 ? ` · ×${it.vezes}` : ""}`;
const linhaDe = (texto, vezes, visto, digerida) => `- ${texto}${vezes > 1 ? ` · ×${vezes} (${visto})` : ""}${digerida ? " · digerida" : ""}`;
const conferirTexto = (texto) => {
  if (!texto) sair("Falta o texto.");
  const limpo = texto.replace(/\s+/g, " ").trim();
  const n = limpo.split(" ").length;
  if (n > MAX_PALAVRAS) sair(`Tem ${n} palavras; o limite é ${MAX_PALAVRAS}. Fique com a frase e a regra.`);
  return limpo;
};
const achar = (id) => {
  const it = todas().filter((x) => x.id === id);
  if (it.length !== 1) sair(it.length ? `Há ${it.length} linhas iguais com o id ${id}; apague a repetida à mão.` : `Não achei o id ${id}. O id muda quando o texto muda: rode lembrar --tudo.`);
  return it[0];
};

const comandos = {
  lembrar(palavras, { projeto, limite, tudo }) {
    const busca = raizes(palavras.join(" "));
    const vivas = memorias(projeto).filter((it) => !it.digerida);
    if (!vivas.length) return console.log("Memória vazia: ainda não há gosto nem presas anotados.");
    const nota = (it) => emComum(busca, it.raizes) * 3 + Math.min(it.vezes, 5) + (it.nome.startsWith("gosto/") ? 2 : 0);
    const ordem = (a, b) => nota(b) - nota(a) || b.visto.localeCompare(a.visto);
    const gosto = vivas.filter((it) => it.nome !== "presas.md");
    const presas = vivas.filter((it) => it.nome === "presas.md");
    // O que se repetiu vem primeiro, depois as recusas: esquecer uma custa uma rodada inteira.
    // Presa só aparece se tem a ver.
    const recusa = (it) => it.secao === SECOES.recusado;
    const fila = [
      ...gosto.filter(madura).sort(ordem),
      ...gosto.filter((it) => !madura(it) && recusa(it)).sort(ordem),
      ...gosto.filter((it) => !madura(it) && !recusa(it)).sort(ordem),
      ...(tudo ? presas : presas.filter((it) => emComum(busca, it.raizes)).sort(ordem).slice(0, 4)),
    ];
    let sobra = tudo ? Infinity : limite;
    const cabe = new Set(fila.filter((it) => { const t = tokens(mostrar(it)); if (t > sobra) return false; sobra -= t; return true; }));
    const grupo = (it) => (it.nome !== "presas.md" && madura(it) ? "Regras: aconteceram de novo. Confira uma a uma antes de entregar" : it.secao);
    const regras = gosto.filter((it) => madura(it) && cabe.has(it));
    if (regras.length) console.log(`${grupo(regras[0])}\n${regras.sort(ordem).map((it) => `(${it.secao}) ${mostrar(it)}`).join("\n")}`);
    for (const secao of new Set(fila.map((it) => it.secao))) {
      const itens = fila.filter((it) => grupo(it) === secao && cabe.has(it));
      if (itens.length) console.log(`${secao}\n${itens.map(mostrar).join("\n")}`);
    }
    const fora = fila.filter((it) => !cabe.has(it));
    const recusas = fora.filter(recusa).length;
    if (fora.length) console.log(`Não couberam ${fora.length}${recusas ? `, ${recusas} delas recusas` : ""}. Para ver: --tudo`);
    const caladas = presas.length - fila.filter((it) => it.nome === "presas.md").length;
    if (caladas > 0) console.log(`${caladas} presa(s) sem relação com estas palavras.`);
  },

  anotar([tipo, ...resto], { projeto, novo }) {
    const secao = SECOES[tipo];
    if (!secao) sair(`Tipo desconhecido: ${tipo}. Use ${Object.keys(SECOES).join(", ")}.`);
    const texto = conferirTexto(resto.join(" "));
    const nome = tipo === "presa" ? "presas.md" : projeto ? doProjeto(projeto) : "gosto.md";
    if (!novo) {
      const r = raizes(texto);
      const parecidas = memorias(projeto).filter((it) => (it.nome === "presas.md") === (tipo === "presa")).filter((it) => {
        const c = emComum(r, it.raizes);
        return c >= 3 && c / Math.min(r.size, it.raizes.size) >= 0.5;
      });
      if (parecidas.length) {
        for (const it of parecidas) console.log(`${it.secao}${it.digerida ? " (já é regra da skill)" : ""}: ${mostrar(it)}`);
        console.log("Não anotei: já há linha parecida. Mesmo assunto? reforcar id 'texto atualizado'. Assunto novo? repita com --novo.");
        process.exitCode = 3;
        return;
      }
    }
    gravar(nome, (linhas) => {
      let i = linhas.findIndex((l) => l.trim() === `## ${secao}`);
      if (i < 0) { while (linhas.at(-1) === "") linhas.pop(); linhas.push("", `## ${secao}`, "", ""); i = linhas.length - 3; }
      let fim = i + 1;
      while (fim < linhas.length && !linhas[fim].startsWith("## ")) fim++;
      while (linhas[fim - 1].trim() === "") fim--;
      linhas.splice(fim, 0, ...(fim === i + 1 ? [""] : []), linhaDe(`${hoje()} · ${texto}`, 1));
      if (linhas.at(-1) !== "") linhas.push("");
    });
    console.log(`Anotado em ${nome}, ${secao}.`);
  },

  reforcar([id, ...resto]) {
    const it = achar(id);
    const texto = resto.length ? `${it.data || hoje()} · ${conferirTexto(resto.join(" "))}` : it.texto;
    const vezes = it.vezes + 1;
    gravar(it.nome, (l) => l.splice(it.de, it.ate - it.de + 1, linhaDe(texto, vezes, hoje(), it.digerida)));
    console.log(`×${vezes}: ${texto}`);
    if (it.nome === "presas.md") return;
    if (it.digerida) console.log("Esta já é regra da skill e voltou a acontecer: a regra não está funcionando. Avise a pessoa.");
    else if (vezes === REPETIU.gosto) console.log("Virou regra: agora aparece sempre, antes de tudo.");
    else if (it.secao !== SECOES.aprovado) console.log("Já era regra e falhou de novo. Reescreva como conferência, com um número ou um lugar para olhar, e conte à pessoa.");
  },

  digerir([id]) {
    const it = achar(id);
    gravar(it.nome, (l) => l.splice(it.de, it.ate - it.de + 1, linhaDe(it.texto, it.vezes, it.visto || hoje(), true)));
    console.log(`Digerida: ${it.texto}`);
  },

  esquecer([id]) {
    const it = achar(id);
    gravar(it.nome, (l) => l.splice(it.de, it.ate - it.de + 1));
    console.log(`Esquecida: ${it.texto}`);
  },

  maduro() {
    const its = todas();
    const vivas = its.filter((it) => !it.digerida);
    const prontas = vivas.filter(madura).sort((a, b) => b.vezes - a.vezes);
    const corte = new Date(Date.now() - PARADA_DIAS * 864e5).toLocaleDateString("sv-SE");
    const paradas = vivas.filter((it) => it.nome === "presas.md" && it.visto && it.visto < corte);
    console.log(prontas.length ? `Maduras: podem ir para a skill\n${prontas.map((it) => `${mostrar(it)} (${it.nome})`).join("\n")}` : "Nada amadureceu ainda.");
    if (paradas.length) console.log(`Presas sem uso há ${PARADA_DIAS} dias\n${paradas.map(mostrar).join("\n")}`);
    console.log(`Memória: ${vivas.length} vivas, ${its.length - vivas.length} digeridas, cerca de ${tokens(vivas.map(mostrar).join("\n"))} tokens.`);
  },
};

const opcoes = { limite: 1000 };
const soltos = [];
const args = process.argv.slice(2);
while (args.length) {
  const a = args.shift();
  if (a === "--projeto") opcoes.projeto = args.shift() || sair("--projeto pede um nome.");
  else if (a === "--limite") (opcoes.limite = Number(args.shift())) > 0 || sair("--limite pede um número.");
  else if (a === "--tudo") opcoes.tudo = true;
  else if (a === "--novo") opcoes.novo = true;
  else if (a.startsWith("--")) sair(`Opção desconhecida: ${a}`);
  else soltos.push(a);
}
const [comando, ...resto] = soltos;
if (!Object.hasOwn(comandos, comando ?? "")) sair(`Use: ${Object.keys(comandos).join(", ")}.`);
comandos[comando](resto, opcoes);
