// Read-only bridge to the published Bolão Apps Script.
const bolaoApi = (() => {
  const endpoint = 'https://script.google.com/macros/s/AKfycbw7-tJ25HxfNXlFYrX6q8FJ39yFuN4jwLq0_2fNN_192FXT4ogOWcGQRJiCC1WDoCDUFQ/exec';
  function call(op, year) {
    return new Promise((resolve, reject) => {
      const callback = 'bolaoCb_' + Date.now().toString(36) + Math.random().toString(36).slice(2);
      const url = new URL(endpoint);
      url.searchParams.set('bolaoApi', 'v1');
      url.searchParams.set('op', op);
      url.searchParams.set('callback', callback);
      if (year != null) url.searchParams.set('year', String(year));
      const script = document.createElement('script');
      let timer;
      function clean() {
        clearTimeout(timer);
        script.remove();
        delete window[callback];
      }
      window[callback] = result => {
        clean();
        if (result && result.ok) resolve(result.data);
        else reject(new Error(result?.error || 'Falha ao consultar os dados.'));
      };
      script.onerror = () => { clean(); reject(new Error('Falha ao conectar à planilha.')); };
      timer = setTimeout(() => { clean(); reject(new Error('Tempo de consulta esgotado.')); }, 45000);
      script.src = url.toString();
      document.head.append(script);
    });
  }
  function chain(success = () => {}, failure = () => {}) {
    function run(op, year) { call(op, year).then(success, failure); }
    return {
      withSuccessHandler(fn) { return chain(fn, failure); },
      withFailureHandler(fn) { return chain(success, fn); },
      dadosHomeFinalizada() { run('home'); },
      dadosApostasPorEdicao(year) { run('apostas', year); },
      lerPodioHome(year) { run('podio', year); }
    };
  }
  return chain();
})();
