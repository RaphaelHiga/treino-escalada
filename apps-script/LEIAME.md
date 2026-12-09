# Planilha do Diário de Escalada

O app manda cada registro sozinho para uma planilha no seu Drive. O app continua funcionando sem internet: o que não foi enviado vai na próxima conexão. A planilha é só uma cópia; os dados de verdade seguem no celular (e no backup em JSON).

## Ligar (uma vez)

1. **Planilha.** No Drive, em Escalada/App, crie uma planilha chamada `Diário de Escalada - dados`.
2. **Script.** Na planilha, abra Extensões → Apps Script. Apague o que estiver em `Code.gs`, cole o conteúdo de [`Code.gs`](Code.gs) e salve.
3. **Token.** No app, abra Ajustes → Planilha do Google e toque em **Gerar** e depois em **Copiar**.
4. **Guardar o token no script.** No Apps Script, abra Configurações do projeto (engrenagem) → Propriedades do script → Adicionar propriedade. Use `TOKEN` como nome e o token copiado como valor. Salve.
5. **Publicar.**
   - Clique em Implantar → Nova implantação → tipo **App da Web**.
   - Escolha Executar como: **Eu** e Quem pode acessar: **Qualquer pessoa**.
   - Clique em Implantar e autorize. O Google avisa que o app não foi verificado: toque em Avançado → Acessar.
   - Copie a **URL do app da Web**, a que termina em `/exec`.
6. **Colar no app.** Em Ajustes → Planilha do Google, cole a URL e toque em **Testar conexão**. Deve aparecer "Conectado", e as abas surgem na planilha.
7. **Ligar.** Ligue **Enviar automaticamente**. Para mandar o histórico inteiro, toque em **Enviar tudo de novo**.

## Abas

- **Sessoes:** uma linha por dia com registro. Traz treino, intensidade, dor, escalada, peso e semana do ciclo.
- **Series:** uma linha por série, com valor, unidade, feito e % do peso.
- **Checklist:** uma linha por item do treino, feito ou não.
- **Pesos:** uma linha por pesagem.
- **Emil:** uma linha por dia de Rotina do Emil.
- **Testes:** uma linha por sessão de teste.

As datas ficam no formato `AAAA-MM-DD`. `peso_kg_do_dia` é o peso em vigor no dia, ou seja, a última pesagem até aquela data.

## Bom saber

- **Mudou o `Code.gs`?** Implantar → Gerenciar implantações → lápis → Versão: Nova versão → Implantar. A URL continua a mesma.
- **Trocar o token:** toque em Gerar no app e troque a propriedade `TOKEN` no script. Não precisa publicar de novo.
- **Segurança:**
  - A URL e o token ficam só no celular, fora do backup e fora do repositório.
  - Quem tiver os dois consegue gravar na planilha, mas não ler: o script não devolve dados.
  - O script só mexe nesta planilha (`@OnlyCurrentDoc`).
- **Enviar tudo de novo** pode rodar quantas vezes quiser: o script substitui cada data, sem duplicar.
- **Celular novo ou dados apagados no app:** dias que só existem na planilha ficam lá. Para começar do zero, apague as linhas das abas (deixe os cabeçalhos) e toque em **Enviar tudo de novo**.
