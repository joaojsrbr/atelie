# Ateliê

Skill de design para o [Claude Code](https://claude.com/claude-code), em português do Brasil. Ela junta
cinco especialistas e um método para ter ideias, e chama só o que o trabalho pede.

As regras dos especialistas se contradizem. Usar todas de uma vez dá um resultado médio, então aqui o
tipo de trabalho escolhe quem manda:

| O trabalho | Quem manda |
|---|---|
| Feature ou tela nova de app | Ideia |
| Página que precisa converter | AI Design |
| Página que precisa impressionar | Awwwards |
| Mexer no que já existe, seguir uma referência, levar o protótipo ao app | Garden |
| Movimento | Emil |
| Nota ou crítica | Review |

## Instalar

No Windows (PowerShell):

```powershell
git clone https://github.com/joaojsrbr/atelie "$HOME\.claude\skills\atelie"
```

No macOS e no Linux:

```sh
git clone https://github.com/joaojsrbr/atelie ~/.claude/skills/atelie
```

Abra uma sessão nova do Claude Code depois de instalar. A memória e o sorteio de ideias precisam do Node.js.

## Usar

```text
/atelie tela de estatísticas do meu app
/atelie só ideias para a página inicial
/atelie direto deixa esse formulário mais claro
/atelie só parecer dessa tela
/atelie barato tela de metas
/atelie olha que legal esse site: https://um-site-que-voce-admira.com
```

- `só ideias`: para antes de construir.
- `direto`: não para para mostrar a direção.
- `só parecer`: dá nota e consertos, sem editar nada.
- `com júri`: um subagente novo dá a nota sem saber a intenção.
- `barato`: gasta menos: não abre ferramentas, faz menos ideias e capturas, e não dá nota. Mudança pequena já
  segue esse caminho sozinha.

## O cérebro

A skill anota o que você aprova e recusa e consulta isso antes de cada trabalho. Só entra na conversa o que
cabe em mil tokens, com as recusas primeiro, então a memória pode crescer sem encarecer o uso.

- `gosto.md`: o que vale sempre. `gosto/<projeto>.md`: o que é de um projeto só.
- `presas.md`: o que foi aprendido em referências.

São arquivos de texto, ficam na sua máquina, fora do git, e você pode corrigir à mão. Para ver tudo:

```sh
node scripts/cerebro.mjs lembrar --tudo
```

## O predador

Nada disso precisa de comando. No fim de cada tarefa, a skill:

- **Aprende com você:** anota a sua reação, mesmo um "ficou bom".
- **Aprende com o próprio erro:** anota o que teve de consertar.
- **Caça:** guarda o mecanismo das ferramentas que abriu, nunca a aparência. A presa volta sozinha quando um
  trabalho parecido aparece. Mostrar um site de que você gostou também é caça.
- **Evolui:** o que acontece pela segunda vez vira regra. Regra aparece antes de tudo e é conferida uma a uma
  antes da entrega. Falhou de novo? É reescrita de forma mais concreta.

Essa evolução fica na sua máquina e não gasta uso com testes. Levar uma regra para os arquivos da skill, que
são públicos, só acontece se você pedir com `/atelie evoluir`: um teste mostra a falha, a regra muda, e ela só
fica se nenhum teste antigo cair e você aprovar. Cada arquivo tem um teto de tokens, então regra nova entra
no lugar de outra.

## Arquivos

- `SKILL.md`: a tabela de quem manda e o passo a passo
- `referencias/`: um arquivo por especialista, mais as lentes de ideia e os sinais de design genérico
- `referencias/egui.md`: como levar movimento e acabamento para apps em Rust com egui
- `referencias/cacar.md` e `evoluir.md`: como a skill aprende
- `scripts/cerebro.mjs`: a memória
- `scripts/sortear.mjs`: sorteia pessoas, restrições e domínios para abrir ideias
- `testes/`: pedidos de exemplo e o que a skill deve decidir em cada um

## Testar uma mudança

```sh
node testes/rodar.mjs --conferir
node testes/cerebro.test.mjs
node testes/rodar.mjs
```

O primeiro confere links, pesos e tamanhos, e mostra quantos tokens cada rota custa. O segundo testa a
memória. Os dois são sem custo. O terceiro manda os pedidos de `testes/casos.json` ao Claude Code, compara
as decisões e mostra o gasto; ele usa a sua conta. Precisa do
Node.js 18 ou mais novo e do comando `claude` conectado.

## Créditos e licença

[MIT](LICENSE). As fontes estão em [referencias/fontes.md](referencias/fontes.md), e os avisos delas em
[AVISOS-DE-TERCEIROS.md](AVISOS-DE-TERCEIROS.md).
