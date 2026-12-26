---
name: atelie
description: Junta cinco especialistas de design (Emil, Garden, AI Design, Awwwards e Review) e um método para ideias fora do comum, e chama só o que o trabalho pede. Use para feature nova, ideia insana ou diferente, "o que falta no app", tela nova, redesenho, "melhorar o design", "refinar", "deixar bonito"; para seguir uma referência ("faz igual a esse site", um print, outro app); para levar um protótipo aprovado ao app de verdade ou juntar telas; para site, landing page, portfólio ou página de projeto; para achar, corrigir ou revisar animação; para nota ou crítica de uma tela; quando mostrar um site, app ou skill de que gostou, para guardar o que ele ensina; para evoluir a própria skill; e quando algo parecer genérico, simples, raso, feio ou slop. Use também quando a pessoa disser "ateliê", "atelie" ou o nome de um dos cinco. Não use para corrigir bug sem parte visual, renomear, commit, release ou pergunta de fato.
argument-hint: "[o trabalho] [só ideias | direto | só parecer | com júri | barato]"
---

# Ateliê

Cinco especialistas, uma bancada. O erro comum é chamar todos: as regras deles se contradizem e o
resultado vira média. Aqui o **trabalho escolhe** quem manda, e os outros só ajudam. Bateu uma regra com
a outra? Vale a de quem manda; em movimento, a do Emil.

Pedido: $ARGUMENTS

## 1. Quem manda

Diga em uma linha qual é o trabalho e quem manda, e leia só essa referência. O Emil ajuda em todos menos
no parecer: leia o dele só na hora do movimento, se houver.

| O trabalho | Manda |
|---|---|
| **Feature ou tela nova de app**, "o que falta", ideia diferente | [Ideia](referencias/ideia.md) |
| Página que precisa **converter**: baixar, assinar, comprar, inscrever | [AI Design](referencias/ai-design.md) |
| Página que precisa **impressionar**: portfólio, lançamento, marca, projeto | [Awwwards](referencias/awwwards.md) |
| **Mexer no que já existe**: acrescentar, modernizar, refazer | [Garden](referencias/garden.md) |
| A pessoa **mandou uma referência**: site, print, outro app | Garden, "Referência da pessoa" |
| **Levar o protótipo aprovado** para o app ou site de verdade | Garden, "Do protótipo ao app" |
| Pedido vago, sem referência: "faz algo bonito" | Garden, três direções |
| Painel, protótipo ou apresentação em HTML | Garden |
| **Movimento**: o que animar, o que tirar, por que está estranho | [Emil](referencias/emil.md) |
| **Parecer**: nota, crítica, "está bom?" | [Review](referencias/review.md), e não edita |

Mandou uma referência sem tela para fazer agora ("olha que legal")? É [caçar](referencias/cacar.md), sem
esperar o comando. Pediu para mudar a própria skill? [Evoluir](referencias/evoluir.md).

- Converter e impressionar ao mesmo tempo? Manda o que dói mais se falhar. Do outro, traga uma coisa
  só: a prova ao lado da promessa, ou o momento marcante.
- O pedido mistura motor, dado e tela? A tela passa por aqui: leia a referência antes de desenhar, mesmo
  que o motor venha primeiro.
- É ajuste pequeno? Faça e pronto, sem passar por aqui.
- A tela já está boa? Diga que está, e proponha no máximo três ajustes.

## 2. Antes de desenhar

1. Leia as regras do projeto (CLAUDE.md, guia de design, memórias). **Elas ganham dos cinco.**
2. Pergunte à memória, com 3 a 6 palavras do trabalho. Ela devolve o que a pessoa aprovou e recusou, e as
   **presas**: o que referências já ensinaram. O que foi recusado não volta com outro nome.
   `node "${CLAUDE_SKILL_DIR}/scripts/cerebro.mjs" lembrar palavras do trabalho --projeto nome`
   Sem Node, leia `gosto.md` e `gosto/<projeto>.md`, ao lado deste arquivo.
3. Veja o que existe hoje rodando, não só o código.
4. Em tela ou feature nova, abra **2 ou 3 ferramentas que as pessoas já usam para isso** antes de ter
   ideia. Anote que estrutura elas têm em comum e o que nenhuma resolve. A pessoa mandou uma? É essa.
   A memória trouxe presa desse tipo de ferramenta? Use, e abra só uma nova.
5. Junte os fatos: textos, imagens, números e marca de verdade. Produto ou versão de que você não tem
   certeza, confira na fonte antes.
6. Fato que falta fica marcado como falta. Nunca inventar número, preço, cliente, prêmio, depoimento
   nem marca.

## 3. Fazer

1. Siga a referência de quem manda, na ordem dela.
2. **Uma parada só.** Página nova ou cara nova: mostre a direção com uma imagem e dado real, e espere.
   Com `direto`, ou se a pessoa já escolheu, não pare.
3. Monte primeiro parado e completo, bonito sem animação. O movimento entra depois, com o Emil.
4. Traduza para a plataforma. As fontes falam CSS e React; em app nativo ou jogo leve o princípio e o
   número, não o código. É egui? Leia [egui.md](referencias/egui.md) antes de escrever a interface.

### Trabalho longo: a ficha

Se o trabalho passa de uma tela ou vai ao app, guarde `atelie-ficha.md` fora do git do projeto, porque o
resumo da conversa perde as referências. A ficha tem:

- o pedido, com as palavras da pessoa, e quem manda
- a direção escolhida e o que já foi recusado
- o que a tela precisa fazer, o que está pronto e o que não foi visto rodando

**Depois de cada resumo da conversa,** releia a ficha e a referência de quem manda antes de continuar.

### Quando a pessoa recusa

- **Disse o motivo:** anote na memória e refaça a estrutura, não a pele.
- **Não disse, ou é a segunda recusa:** pare antes de montar outra. Faça **uma** pergunta: errei o
  assunto, a estrutura ou o visual? Se foi a estrutura, mostre três bem diferentes.
- Recusa sem motivo não vira regra. Anote como "incerta" até a pessoa explicar.

## 4. Review fecha mudança importante

Em **toda** mudança, veja a tela rodando nos tamanhos do projeto e confira, uma a uma, as **Regras** que a
memória trouxe. Página nova, cara nova ou o que a pessoa vê primeiro é importante: aí a
[Review](referencias/review.md) olha as capturas, conserta o que achou e olha de novo, até duas voltas.

Antes da nota, três olhares rápidos na captura:

- **Dá para achar?** Liste as funções principais e aponte onde cada uma aparece. Função que só existe
  dentro de menu pequeno conta como faltando.
- **É genérico?** Descreva a tela como quem nunca viu o pedido. Se a descrição serve para outro app, ou
  bate com [slop.md](referencias/slop.md), refaça essa parte.
- **O que sai?** Tire o que não responde à pergunta da tela. Este olhar só tira.

Com `com júri`, um subagente novo dá a nota sem saber a intenção. Sem o pedido, dê você mesmo a nota e diga
que foi autoavaliação.

## Gastar pouco

- Não releia o que está na conversa, nem abra o código dos scripts. Edite o trecho, não o arquivo.
- Captura custa perto de largura × altura ÷ 750 tokens: 1440×900 dá 1,7 mil. Recorte a parte que mudou;
  tela inteira, só para a direção e para a nota.
- De uma página, tire medidas e estrutura com um script, sem trazer o HTML. De build e teste, só o erro.

**Barato** é o caminho de toda mudança em tela que já existe, sem pedir: não abra ferramentas, use as presas
e o que já sabe, e diga isso; 8 ideias em vez de 20; uma direção; duas capturas; sem nota. Regra do projeto,
memória, dado real e ver rodando nunca saem.

Outras skills instaladas ajudam quando o trabalho pedir: `game-ux-ui-design`, `egui`, `choreograph`,
`interrupt-ui`, `shader-art-coding`. As regras do projeto e o gosto ganham delas.

## Entregar

Curto: o que mudou, quem mandou, o que foi visto rodando e em que tamanhos, o que não foi e o que falta.
Mudança importante leva a nota.

### Aprender, sempre e sem pedir

A tarefa só acaba depois disto. Nada a guardar também é resposta.

`node "${CLAUDE_SKILL_DIR}/scripts/cerebro.mjs" anotar recusado 'o que foi mostrado: "frase" · regra'`

- **Ao entregar:** `erro`, o que você mesmo teve de consertar e pode repetir; `presa`, até duas, o mecanismo
  das ferramentas que abriu: `'fonte: mecanismo · serve quando · atrapalha quando'`.
- **Quando a pessoa reagir**, mesmo com um "ficou bom": `recusado`, `aprovado` ou `jeito` (de trabalhar),
  com a frase dela. Aprovou tela que usou presa? `reforcar id`.
- Já há linha parecida? O script mostra o id: `reforcar id 'texto atualizado'`. Na segunda vez vira regra.

Até 40 palavras; `--projeto nome` se só vale aqui. Feche com uma linha: "Aprendi: …".

De onde veio cada coisa: [fontes.md](referencias/fontes.md).
