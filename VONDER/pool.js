// Evita repetir conteúdo para quem joga em seguida: o que ainda não saiu vem primeiro.
// Quando tudo já saiu, o ciclo recomeça. Fica guardado no próprio totem.
window.VonderPool = (() => {
  const storeKey = key => `vonder-seen-${key}`;
  const read = key => { try { return new Set(JSON.parse(localStorage.getItem(storeKey(key)))); } catch (_) { return new Set(); } };
  const write = (key, seen) => { try { localStorage.setItem(storeKey(key), JSON.stringify([...seen])); } catch (_) {} };
  const shuffle = list => {
    const copy = [...list];
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  };
  return {
    // Itens ainda não vistos primeiro (embaralhados), depois os já vistos (embaralhados).
    order(key, items, id = item => item) {
      const seen = read(key);
      let fresh = items.filter(item => !seen.has(id(item)));
      if (!fresh.length) {
        items.forEach(item => seen.delete(id(item)));
        write(key, seen);
        fresh = items;
      }
      return [...shuffle(fresh), ...shuffle(items.filter(item => !fresh.includes(item)))];
    },
    // Marca como vistos os itens que entraram na rodada.
    mark(key, ids) {
      const seen = read(key);
      ids.forEach(id => seen.add(id));
      write(key, seen);
    },
  };
})();
