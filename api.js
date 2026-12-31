// Ponte de leitura dos dados estáticos publicados pelo GitHub Pages.
const bolaoApi = (() => {
  let cache, loadedAt = 0;
  function carregar() {
    if (!cache || Date.now() - loadedAt > 60000) {
      loadedAt = Date.now();
      cache = fetch('dados.json?v='+loadedAt,{cache:'no-store'}).then(r => {
        if (r.status === 404) return fetch('dados-fonte.json?v='+loadedAt,{cache:'no-store'});
        return r;
      }).then(r => {
        if (!r.ok) throw Error('Falha ao carregar os dados.');
        return r.json();
      }).then(d => {
        if (d.schema !== 1 || !d.home || !d.apostas) throw Error('Dados inválidos.');
        return d;
      }).catch(e => {cache = null; throw e;});
    }
    return cache;
  }
  function home(d) {
    const ano = Number(new Intl.DateTimeFormat('en-CA',{timeZone:'America/Sao_Paulo',year:'numeric'}).format(new Date()));
    const pessoas = new Map();
    d.home.ranking.filter(r => Number(r.position) === 1 && Number(r.year) < ano).forEach(r => {
      if (!pessoas.has(r.player)) pessoas.set(r.player,new Set());
      pessoas.get(r.player).add(Number(r.year));
    });
    const champions = [...pessoas].map(([name,years]) => ({name,years:[...years].sort((a,b)=>a-b)}))
      .sort((a,b)=>b.years.length-a.years.length || a.name.localeCompare(b.name,'pt-BR'));
    return {...d.home, champions, currentYear:ano, defaultYear:ano,
      years:[...new Set([...d.home.years,ano])].sort((a,b)=>a-b)};
  }
  function chain(success = () => {}, failure = () => {}) {
    return {
      withSuccessHandler(fn) {return chain(fn,failure);},
      withFailureHandler(fn) {return chain(success,fn);},
      dadosHomeFinalizada() {carregar().then(d=>home(d)).then(success,failure);},
      dadosApostasPorEdicao(ano) {carregar().then(d=>d.apostas[String(ano)] || {headers:[],rows:[],links:[]}).then(success,failure);}
    };
  }
  return chain();
})();
