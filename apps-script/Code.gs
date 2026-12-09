/**
 * @OnlyCurrentDoc
 *
 * Diário de Escalada: recebe os registros do app e grava nesta planilha.
 * Passo a passo em LEIAME.md (mesma pasta do repositório).
 *
 * - Publicar como app da Web: Executar como "Eu", Quem pode acessar "Qualquer pessoa".
 * - Configurações do projeto > Propriedades do script: TOKEN = o mesmo token do app.
 * - O app manda cada dia pronto, com as linhas de cada aba. Aqui não há regra de treino:
 *   para cada dia, apaga as linhas daquela data em todas as abas e grava de novo
 *   (ou só apaga, quando vem excluir). Mandar o mesmo dia duas vezes não duplica nada.
 * - Este script só grava. Ele não devolve os dados da planilha para quem chama.
 */

const ABAS = {
  Sessoes: ["data", "treino", "lugar", "descanso", "esforco_1a10", "dor_max", "dor_pontos", "escalou",
    "escalada_min", "escalada_intensidade", "peso_kg_do_dia", "semana_ciclo", "enviado_em"],
  Series: ["data", "treino", "exercicio_k", "exercicio_nome", "medida", "lado", "serie_n", "valor",
    "unidade", "feito", "pct_peso", "hora"],
  Checklist: ["data", "treino", "item", "feito"],
  Pesos: ["data", "peso_kg"],
  Emil: ["data"],
  Testes: ["data"]
};
/* colunas guardadas como texto, para a planilha não trocar "2026-12-09" ou "19:42" por data ou hora */
const TEXTO = { Sessoes: ["data", "enviado_em"], Series: ["data", "hora"] };
const DATA = /^\d{4}-\d{2}-\d{2}$/;

function doGet() {
  return saida({ ok: true, app: "diario-escalada" });
}

function doPost(e) {
  let corpo;
  try {
    corpo = JSON.parse(e.postData.contents);
  } catch (err) {
    return saida({ ok: false, erro: "Envio inválido." });
  }
  const token = PropertiesService.getScriptProperties().getProperty("TOKEN");
  if (!token) return saida({ ok: false, erro: "Falta o TOKEN nas propriedades do script." });
  if (!corpo || corpo.token !== token) return saida({ ok: false, erro: "Token não confere." });

  const trava = LockService.getScriptLock();
  if (!trava.tryLock(30000)) return saida({ ok: false, erro: "Planilha ocupada. Tente de novo." });
  try {
    const ss = SpreadsheetApp.getActiveSpreadsheet();
    prepararAbas(ss);
    if (corpo.acao === "ping") return saida({ ok: true, planilha: ss.getName() });
    if (corpo.acao !== "dias" || !Array.isArray(corpo.dias)) return saida({ ok: false, erro: "Ação desconhecida." });
    const dias = corpo.dias.filter(function (d) { return d && DATA.test(d.data); });
    gravarDias(ss, dias);
    return saida({ ok: true, dias: dias.map(function (d) { return d.data; }) });
  } catch (err) {
    return saida({ ok: false, erro: "Erro no script: " + err.message });
  } finally {
    trava.releaseLock();
  }
}

/* cria as abas e os cabeçalhos que faltarem */
function prepararAbas(ss) {
  Object.keys(ABAS).forEach(function (nome) {
    const cab = ABAS[nome];
    const sh = ss.getSheetByName(nome) || ss.insertSheet(nome);
    const atual = sh.getRange(1, 1, 1, cab.length).getValues()[0];
    if (atual.join("|") !== cab.join("|")) {
      sh.getRange(1, 1, 1, cab.length).setValues([cab]).setFontWeight("bold");
      sh.setFrozenRows(1);
    }
  });
}

/* troca as datas recebidas em todas as abas: tira as linhas antigas e põe as novas, em ordem de data */
function gravarDias(ss, dias) {
  const datas = {};
  dias.forEach(function (d) { datas[d.data] = true; });
  Object.keys(ABAS).forEach(function (nome) {
    const sh = ss.getSheetByName(nome), cab = ABAS[nome], nc = cab.length, n = sh.getLastRow() - 1;
    const antigas = n > 0 ? sh.getRange(2, 1, n, nc).getValues() : [];
    const ficam = antigas.filter(function (l) { return !datas[textoData(l[0])]; });
    const novas = [];
    dias.forEach(function (d) {
      if (d.excluir || !d.linhas || !Array.isArray(d.linhas[nome])) return;
      d.linhas[nome].forEach(function (l) { if (Array.isArray(l)) novas.push(ajustar(l, nc)); });
    });
    if (ficam.length === antigas.length && !novas.length) return;
    const linhas = ficam.map(function (l) { l[0] = textoData(l[0]); return l; }).concat(novas);
    linhas.sort(function (a, b) { return a[0] < b[0] ? -1 : a[0] > b[0] ? 1 : 0; });
    if (n > 0) sh.getRange(2, 1, n, nc).clearContent();
    if (!linhas.length) return;
    const falta = linhas.length + 1 - sh.getMaxRows();
    if (falta > 0) sh.insertRowsAfter(sh.getMaxRows(), falta);
    (TEXTO[nome] || ["data"]).forEach(function (c) {
      sh.getRange(2, cab.indexOf(c) + 1, linhas.length, 1).setNumberFormat("@");
    });
    sh.getRange(2, 1, linhas.length, nc).setValues(linhas);
  });
}

/* a linha com o número certo de colunas; vazio vira "" */
function ajustar(l, nc) {
  const r = [];
  for (let i = 0; i < nc; i++) {
    const v = l[i];
    r.push(v === null || v === undefined ? "" : typeof v === "object" ? JSON.stringify(v) : v);
  }
  return r;
}

/* data da célula como AAAA-MM-DD, mesmo se alguém mudou o formato da coluna */
function textoData(v) {
  if (v instanceof Date) return Utilities.formatDate(v, Session.getScriptTimeZone(), "yyyy-MM-dd");
  return String(v);
}

function saida(o) {
  return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
}
