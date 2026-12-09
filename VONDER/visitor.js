// Dados dos visitantes: guardados no próprio totem, com exportação em CSV.
window.VonderVisitor = (() => {
  const LEADS = 'vonder-leads';
  const GAMES = {
    memory: 'Jogo da Memória', wordsearch: 'Caça-Palavras', quiz: 'Quiz VONDER', truefalse: 'Verdadeiro ou Falso',
    linkpairs: 'Ligue os Pares', category: 'Bancada Organizada', tap: 'Toque Relâmpago', stop: 'Pausa Certa',
  };
  const settings = () => window.VonderSettings.get();
  const readLeads = () => { try { return JSON.parse(localStorage.getItem(LEADS)) || []; } catch (_) { return []; } };
  const writeLeads = leads => localStorage.setItem(LEADS, JSON.stringify(leads));
  // Pede dados só se estiver ligado e se ao menos um campo estiver marcado.
  const collects = () => { const s = settings(); return Boolean(s.dataEnabled && (s.dataName || s.dataEmail || s.dataPhone)); };
  const flowEnabled = () => collects();

  function addLead(lead) { writeLeads([...readLeads(), lead]); }
  function addResult(id, text) {
    const leads = readLeads();
    const lead = leads.find(item => item.id === id);
    if (!lead) return;
    lead.jogos.push(text);
    writeLeads(leads);
  }
  const gameName = () => GAMES[document.body.dataset.settingsPage] || document.title;

  // Planilha em CSV com ponto e vírgula e acentos corretos, para abrir direto no Excel.
  function exportCsv() {
    const leads = readLeads();
    if (!leads.length) return false;
    const cell = value => {
      let text = String(value ?? '');
      if (/^[=+\-@]/.test(text)) text = `'${text}`; // evita que o Excel execute como fórmula
      return `"${text.replace(/"/g, '""')}"`;
    };
    const when = iso => new Date(iso).toLocaleString('pt-BR', { dateStyle: 'short', timeStyle: 'short' });
    const rows = [['Data e hora', 'Nome', 'E-mail', 'Telefone', 'Jogos'], ...leads.map(l => [when(l.quando), l.nome, l.email, l.telefone, l.jogos.join(' | ')])];
    const blob = new Blob(['\ufeff' + rows.map(row => row.map(cell).join(';')).join('\r\n')], { type: 'text/csv;charset=utf-8' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `cadastros-vonder-${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.append(link);
    link.click();
    setTimeout(() => { link.remove(); URL.revokeObjectURL(link.href); }, 1000);
    return true;
  }

  return {
    collects, flowEnabled, addLead, addResult, exportCsv, gameName,
    count: () => readLeads().length,
    clearLeads: () => localStorage.removeItem(LEADS),
  };
})();
