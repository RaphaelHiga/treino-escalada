# Diário de Escalada (treino-escalada)

App de treino de escalada em português (pt-BR), feito como PWA de um arquivo só.

## Estrutura

- `index.html`: todo o app (CSS, SVGs e JS). As linhas são longas; leia por trechos (`sed -n` + `cut -c`).
- `sw.js`: service worker. **A cada mudança publicada, aumente o número em `CACHE`** (ex.: v64 -> v65), senão o celular não pega a versão nova.
- Os dados ficam no `localStorage` (`diario-escalada-v3`) e são normalizados em `normalizar()`. Campo novo em `D` precisa entrar lá para sobreviver ao importar backup.

## Exercícios

- Lista em `EX` (configuração no topo do script). Cada um tem:
  - `k`, `cat` (`superior` | `inferior` | `core` | `especifico`), `nome`, `curto`, `proto`;
  - `lev`: `true` = só a carga conta no % do peso; `false` = peso + carga;
  - `maos`: tem lado esquerdo e direito; `membro`: nome do lado, `"mão"` por padrão (o Búlgaro usa `"perna"`);
  - `cor`: fundo do frango;
  - `med`: a medida (`MEDIDAS`): `carga` (kg e % do peso), `reps` (repetições por série), `tempo` (segundos por série) ou `series` (séries completas de 3, usada na Resistência: o % do peso continua no balão do gráfico e no card);
  - `alvo`: o texto da meta da série ("3 × 10 s"); `ini`: o valor sugerido antes do primeiro registro;
  - `fora: true`: saiu do plano (Paralela, Desenvolvimento, Agachamento, Terra Romeno e Caminhada com Mala). Não aparece nos Ajustes nem no Treino e não liga (`ativo()` devolve falso). Fica em `EX` só para os registros antigos continuarem no Histórico, na lista de sessões e no backup.
- Cada série guarda `c` (kg) e, conforme a medida, `r` (repetições) ou `tp` (segundos). Use `valSerie`, `fmtVal` e `fmtSerie`; registros antigos sem `r`/`tp` caem para kg.
- Cada exercício também precisa de entradas em `CORTES` (Frango, Frangão e Máquina, na unidade da medida), `INFO` e `CUIDADOS`. `D.cortesMed` guarda a medida dos cortes salvos: se a medida de um exercício mudar, `normalizar()` volta os cortes dele aos sugeridos.
- Acompanhados: `D.ativos`. Sem escolha salva, valem os de `ATIVOS_PADRAO` (os 9 do plano). `D.plano` marca a versão do plano (`PLANO`); dados de um plano anterior perdem `D.ativos` e passam ao padrão. Use `exAtivos()` nas telas; `EX` inteiro só onde importam os registros antigos (histórico, sessões).
- Desligar um exercício não apaga os registros. Nos Ajustes, o exercício desligado aparece como ovo (`ovoEspera`). Os cortes ficam embaixo de cada exercício ligado.

## Plano de treino

- `TREINOS` (A a E): `nome`, `lugar` (`ginasio` | `casa`) e `itens` na ordem do plano. Item `{ex}` é exercício com frango; item `{chk,nome,det}` é checklist (um toque de feito, em `s.chk`, sem frango nem fase). `nome` e `det` podem ser funções do dia (Campus ou dinâmicos no E, por `semanaPar`).
- Filas sem calendário: `FILAS` (ginásio A → C → E, casa B → D). `sugestao(lugar, dia)` dá o primeiro pendente da semana que pode no dia; a fila zera na segunda e semana incompleta não vira dívida. `treinoVisto(dia)` decide o que a tela mostra: troca manual (`D.escolha.t`), treino já registrado (`s.treino`) ou sugestão do lugar (`D.escolha.lugar`).
- Regras: 1) A e E com 48 h entre eles (`bloqueio`); 2) D ontem avisa ao abrir A ou E (`avisoD`), com botão para trocar pelo C; 3) um treino por dia. "Ver todos" (`folhaTreinos`) troca à mão.
- `s.treino` só fica na sessão com alguma série ou item marcado (`anotarTreino`). Sessão vazia é apagada.
- Rotina do Emil: `D.emil` (só datas, sem sequência nem cobrança). Não aparece em A e E.
- Itens do checklist e a Rotina do Emil também têm o "i": textos em `INFO_CHK` (como fazer, para que serve e cuidados), abertos com `data-v="chk:<chave>"`. Item novo no checklist precisa de entrada lá.
- Ciclo de 6 semanas: `D.ciclo.ini`, contado da segunda daquela semana (`semanaCiclo`). Semana 5 avisa semana leve; semana 6 liga a chave "Sessão de teste" em A e E (`D.testes`, só datas) e troca a meta pelos textos de `TESTES`.
- Exercício de carga com as 3 séries feitas na última sessão e a mesma carga de agora mostra a dica de subir 1 a 2 kg (`sugereSubir`). Só sugere; nunca muda a carga sozinho. O valor do campo vem de `D.carga` (kg) ou `D.valor` (reps e segundos), senão do último registro, senão de `ini`.

## Padrões de interface

- Abrir, recolher, ligar e desligar blocos usa `animarBloco(k, render, ancora)`: a altura desliza, sem pulo. Respeite `RM` (reduzir movimento).
- Excluir é um toque só, com Desfazer no aviso: `toast(texto, desfazer)` (ver `excluirComDesfazer`).
- Sem comemorações: fase nova, recorde, sequência e conquistas só aparecem atualizadas na tela, sem animação nem som. `verificarFases()` e `checarConquistas()` só sincronizam `D.fases` e `D.conq`. Ao registrar o treino (`salvarSessao`) continua o Resumo do dia (intensidade, dor e escalada).
- Sequência (`estadoSeq()`, `sequencia()`): cada dia de treino soma 1. Até `FOLGA_SEQ` (2) dias de descanso seguidos deixam a sequência parada, sem somar nem quebrar; o 3º quebra. Descanso faz parte do treino: o app não deve empurrar o usuário a treinar todo dia. `melhorSequencia()` e as conquistas `seq7` a `seq30` seguem a mesma regra. Metas da medalha em `META_SEQ` (as chaves têm nomes antigos: `seq7` vale com 5).
- Chama da sequência: use `chama(n)` (nunca `CHAMA` direto). Ela cresce em 5, 15 e 50 dias de treino (`nivelChama`); tamanho e brilho ficam no CSS `.ch1` a `.ch3`.
- Textos curtos e diretos, sem travessão, no tom do frango.
- Teste no Chromium com Playwright (já instalado globalmente) antes de enviar.

## Desempenho

Com meses de registros, as contas de fase e de conquistas rodam milhares de vezes por toque. Três atalhos seguram isso:

- `datas()` devolve a lista guardada e **congelada**: para `reverse()` ou `sort()`, copie antes com `.slice()`.
- `diasEntre` usa o número de cada dia guardado (`diaN`), sem criar datas.
- Durante o `render()`, `progressoFase`, `dorRecente` e `calcConquistas` ficam guardados em `MEMO` (só enquanto o render roda). Por isso o render nunca mexe em `D.sessoes`, `D.pesos` nem `D.cortes`; mudanças de dados acontecem antes, nas ações.

## Planilha (Google Sheets)

- Cópia de mão única: o `localStorage` segue como fonte da verdade e o app funciona 100% offline. O backup em JSON não muda.
- `KP` (`diario-escalada-v3-planilha`) guarda URL, token e `auto` só no aparelho: fora do backup e do repositório. `KS` (`...-sync`) guarda data → assinatura de cada dia enviado.
- `retratoDia(d)` monta as linhas do dia (Sessoes, Series, Checklist, Pesos, Emil, Testes). `pendentesSync()` devolve os dias mudados e os que sumiram (`excluir`). Envio em lotes de 60 (`LOTE_SYNC`); erro espera 30 s, 2 min, 10 min, 1 h.
- Dispara ao abrir, 4 s depois de `gravar`, ao voltar a internet, a cada 5 min e ao voltar ao app. Nada é enviado durante o tutorial (`TOUR.ativo`, conferido a cada lote).
- `marcarReenvio()` reenvia tudo: depois de importar backup, de "Enviar tudo de novo" e de trocar a URL.
- Lado da planilha: `apps-script/Code.gs` (confere o token, troca as linhas dos dias recebidos, sem duplicar) e o passo a passo em `apps-script/LEIAME.md`.
- Campo novo em `D` que deva ir para a planilha entra em `retratoDia` e no cabeçalho de `Code.gs`.

## Pendências

- [ ] **Validar no uso** os textos dos treinos, de "Como fazer" e "Cuidados" (vindos de `Treino.md` no Drive) e os cortes de reps, segundos e séries completas.

Decisões já tomadas com o usuário: a animação de toque do Feito fica; a regra do D só avisa (não bloqueia); a Resistência mostra % do peso na galeria e no card e séries completas no gráfico; os 5 exercícios fora do plano saíram (`fora: true`).

Ao começar um assunto sobre exercícios ou treinos, lembre o usuário desta pendência.
