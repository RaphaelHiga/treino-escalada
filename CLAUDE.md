# Diário de Escalada (treino-escalada)

App de treino de escalada em português (pt-BR), PWA de um arquivo só. Versão 2027: visual "M3 Lista que abre" (painel escuro #111214, Archivo Narrow em maiúsculas nos títulos, IBM Plex Mono nos números, cor do treino), sem mascote.

## Estrutura

- `index.html`: todo o app (CSS, desenho da mão e JS). O `MAO_TPL` é uma linha enorme: leia o arquivo por trechos (`sed -n` + `cut -c`).
- `sw.js`: service worker. **A cada mudança publicada, aumente o número em `CACHE`** (ex.: v85 -> v86), senão o celular não pega a versão nova.
- `fontes/`: Inter, Space Grotesk, Archivo Narrow e IBM Plex Mono (OFL), servidas pelo próprio app para abrir sem internet.
- `icon-*.png`: 4 agarras nas cores dos treinos sobre grafite. `manifest.webmanifest`: nome "Diário de Escalada".
- Os dados ficam no `localStorage` (`diario-escalada-v3`, a mesma chave do app antigo) e passam por `normalizar()`. Campo novo em `D` precisa entrar lá para sobreviver ao importar backup.

## Plano 2027

- Fonte do conteúdo: notas do Drive (Escalada/_Notas: Treino de Força, Coordenação, Potência, Mobilidade, Aquecimento, Treino.md) e a aba "Plano - Testes" da planilha. Mudou a nota, mude `EX`/`TREINOS` aqui. Todo exercício tem `fonte`.
- `TREINOS`: A Força (seg), B Coordenação (ter), C Potência (qui), D Mobilidade (sex), com `ginasio` e `casa` (D usa a mesma lista; `"casa"` como texto aponta para a outra versão). T1 e T2 são os dias de teste.
- Item `{aq:1}` aquecimento (módulos em `aquecDe`), `{prev:1}` prevenção (`PREV`): um toque marca, a seta abre a lista. `{chk,...}` item de um toque com "i". `{ex}` exercício registrado. `sem:"impar"|"par"` alterna por semana (4x4/ARC, repeaters/1 on 1 off).
- `EX`: `med` = `carga` (kg; `lev` = só a carga conta no % do peso), `reps`, `tempo`, `cm` ou `marca` (só feito/falha). `series`, `alvo`, `desc` (descanso em s, só no texto do "i"; o tempo fica em outro app), `ini`, `lados` (+ `membro`), `niveis` (progressão escolhida, vai em cada série como `n`), `comCarga` (kg ao lado de reps/tempo, pode ser negativo), `como`, `prog`, `fonte`.
- Série guardada: `{ok,t,c|r|tp|cm,n}`. Toque: feita (com o valor do campo) → falha → limpa. O valor do campo vem de `D.carga`/`D.valor`, senão do último registro, senão de `ini`.
- Treino do dia: `treinoDoDia(d)` = registrado (`s.plano===2027`) > troca manual (`D.escolha[d].t`, "" = livre) > calendário (`treinoPlanejado`). Lugar: `s.lugar` > `D.escolha[d].lugar` > `D.lugar[t]` > ginásio.
- Ciclo de 6 semanas desde `D.ciclo.ini` (padrão 11/01/2027, conta da segunda). A semana anterior ao início é a de testes iniciais (`semanaCiclo` devolve ciclo 0, semana 6). Semana 5: metade das séries (`nSeries`). Semana 6: seg = T1, qui = T2.
- Testes: o valor do campo vale só para o dia (`k@data` em `D.carga`/`D.valor`). Sem teste anterior começa em 0; depois parte do último teste (carga −4 kg) e os repeaters usam 60% de (peso + Max Hang) − peso (`baseTeste`).
- Rotina do Emil (`D.emil`, só datas) aparece fora de seg, qui, A, C e testes.
- Fim do treino (`abrirResumo`): esforço 1 a 10, dor nos dedos no desenho da mão (`dor` = {"mão:Dedo:Seg": 1..3}) e escalada (`{min,int}` ou `false`). Em A, C e testes a escalada começa em "não".
- Sugere subir carga (`sugereSubir`) quando todas as séries da última sessão saíram com a carga atual. Nunca muda sozinho.

## Registros antigos

- Sessões sem `plano:2027` são do v3 ou anteriores: aparecem em cinza no Histórico com `TREINOS_V3`, e os exercícios que saíram estão em `EX_ANTIGOS`. Não apagar: vão para a planilha e o backup.

## Planilha (Google Sheets)

- Cópia de mão única: o `localStorage` é a fonte da verdade e o app funciona offline. Backup em JSON igual.
- `KP` (`diario-escalada-v3-planilha`) guarda URL, token e `auto` só no aparelho. `KS` (`...-sync`) guarda data → assinatura de cada dia enviado.
- `retratoDia(d)` monta as linhas (Sessoes, Series, Checklist, Pesos, Emil, Testes). **As colunas de `apps-script/Code.gs` não mudam.** Nível e carga extra vão no `exercicio_nome` (ex.: "Front lever (Tuck)"); `marca` vai com medida "marca" e valor vazio.
- Envio em lotes de 60, espera 30 s, 2 min, 10 min, 1 h depois de erro. Dispara ao abrir, 4 s depois de `gravar`, ao voltar a internet, a cada 5 min e ao voltar ao app. `marcarReenvio()` depois de importar backup, trocar a URL ou mudar o início do ciclo.

## Padrões de interface

- Hoje é uma lista: só um exercício aberto por vez (`U.exAb[dia]`, padrão = primeiro com séries por fazer). Fechado mostra traços das séries e o valor; aberto mostra o valor grande, o campo e as séries (✓ feita, ✕ falha listrada, próxima com contorno).
- Cor do treino em `--c` (A vermelho, B azul, C laranja, D verde, testes branco); destaque geral verde-limão `--cor`.
- Excluir é um toque só, com Desfazer no aviso (`excluirComDesfazer`).
- Sem comemorações, sem sequência e sem mascote. Ficam as animações de toque (`animar`, discretas: botão afunda e volta com um anel fino na cor do treino, falha balança de leve, folha que sobe). Respeitar reduzir movimento (`RM`).
- Rotina do Emil vem antes do aquecimento. Dia livre mostra o que ficou para trás na semana (`pendentesSemana`), sem cobrar.
- Textos curtos e diretos, sem travessão.
- Teste no Chromium com Playwright (já instalado) antes de enviar.

## Pendências

- [ ] **Validar no uso** os textos de "Como fazer", alvos e níveis de progressão (vindos das notas de 2027).

Ao começar um assunto sobre exercícios ou treinos, lembre o usuário desta pendência.
