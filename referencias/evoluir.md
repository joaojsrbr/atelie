# Evoluir: a skill muda com prova

A maior parte da evolução é automática: no fim de cada tarefa a skill anota, e o que se repete vira regra
na memória desta pessoa, sem custo e sem pergunta. Este arquivo é para o passo seguinte: levar uma regra
para os arquivos da skill, que são públicos e valem para todos. Só quando a pessoa pedir.

A evolução não tem fim, mas cada volta tem: **uma mudança, uma prova**. Regra sem prova só engorda a
skill, e skill gorda custa mais e obedece menos.

## 1. O que amadureceu

Rode `cerebro.mjs maduro`. São candidatas a regra da memória e a presa que já serviu três vezes.
Também vale um erro que a pessoa apontar agora. **Nada amadureceu? Diga isso e pare.** Não invente melhoria.

Escolha uma: a que mais custou retrabalho. Decida onde ela mora:

- Só vale para esta pessoa ou este projeto? Fica na memória. Pode reescrever a linha para ficar mais clara.
- Vale para qualquer pessoa que use a skill? Segue abaixo.

## 2. A prova antes

Escreva em `testes/casos.json` um caso que repete a falha, sem frase, nome nem projeto da pessoa: isso é
público. Rode só ele, `node testes/rodar.mjs id-do-caso`.

- **Reprovou:** a falha é real, siga.
- **Passou:** a skill já decide certo. O problema é na execução, não na regra. Não acrescente nada; pense
  em um item de checklist, ou em mudar de lugar o que já existe.

Cada caso gasta uso da conta. Avise antes de rodar a suíte inteira.

## 3. A mudança

Prefira nesta ordem: apagar o que causa a falha, afiar uma regra que existe, trocar uma por outra, e só
então acrescentar. Regra nova diz o que fazer e quando, com um número ou exemplo.

O peso é fixo: `node testes/rodar.mjs --conferir` mostra os tokens de cada rota e barra o que passa do
teto. Não coube? Corte o que menos serviu. Só a pessoa aumenta o teto.

## 4. Seleção

1. O caso novo passa, e `--conferir` também.
2. A suíte inteira passa. Um caso antigo que caiu derruba a mudança, por melhor que ela pareça.
3. Não passou em duas tentativas? Desfaça só o que você mudou e anote o que tentou.

## 5. A pessoa decide

Mostre a diferença, a queixa que a causou, o resultado antes e depois e o peso antes e depois. Só fica com
o sim dela. Aí rode `cerebro.mjs digerir id`: a linha sai da memória, porque agora é regra. Se a queixa
voltar, o script avisa que a regra não funciona.

A mudança mexe em arquivo do git. Sugira guardar num branch, para a próxima atualização não bater com ela.
