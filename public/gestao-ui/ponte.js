/* Ponte entre o painel de gestão e a plataforma.
   O painel pede "db", "user", "assets", "downloads" e "dictation"; aqui cada um fala com /api/gestao. */
(function () {
  "use strict";
  var API = "/api/gestao/";
  var INTERVALO = 12000;

  // ---------- pedidos ----------
  async function pedir(rota, metodo, corpo) {
    var r;
    try {
      r = await fetch(API + rota, {
        method: metodo || "GET",
        headers: corpo ? { "content-type": "application/json", "x-gestao": "1" } : { "x-gestao": "1" },
        body: corpo ? JSON.stringify(corpo) : undefined,
        cache: "no-store",
      });
    } catch {
      throw { codigo: "rede", erro: "Sem conexão com a internet. Nada foi salvo; tente de novo." };
    }
    if (r.status === 401) {
      window.top.location.href = "/entrar?next=" + encodeURIComponent("/admin/gestao/painel");
      throw { codigo: "login", erro: "Sua sessão terminou. Entre de novo." };
    }
    var j = await r.json().catch(function () { return null; });
    if (!r.ok) throw j && j.erro ? j : { codigo: "servidor", erro: "A plataforma não respondeu. Tente de novo em instantes." };
    return j;
  }

  // ---------- dados ----------
  var docs = new Map(); // path -> data
  var hist = new Map(); // id -> linha
  var ouvintes = []; // { col, fn, sujo }
  var seq = 0, histSeq = 0, carregado = false, rodando = null, falhas = 0;

  var foto = function (id, data) {
    return { id: id, exists: Boolean(data), data: function () { return data ? structuredClone(data) : undefined; } };
  };
  function fotografar(col) {
    var lista = [];
    if (col === "historico") {
      hist.forEach(function (h) { lista.push(foto(String(h.id), { em: h.em, autor: h.autor, sigla: h.sigla, acao: h.acao, path: h.path, resumo: h.resumo, antes: h.temAntes })); });
      lista.sort(function (a, b) { return b.data().em.localeCompare(a.data().em); });
      lista = lista.slice(0, 300);
    } else {
      docs.forEach(function (d, p) { if (p.startsWith(col + "/")) lista.push(foto(p.split("/")[1], d)); });
    }
    return { docs: lista, metadata: { fromCache: false } };
  }
  function avisar(cols) {
    ouvintes.forEach(function (o) { if (cols.has(o.col)) o.fn(fotografar(o.col)); });
  }
  function guardar(path, data) {
    var velho = docs.get(path);
    if (data) {
      if (velho && JSON.stringify(velho) === JSON.stringify(data)) return false;
      docs.set(path, data);
    } else if (!docs.delete(path)) return false;
    return true;
  }

  async function sincronizar() {
    var mudou = new Set(), r;
    do {
      r = await pedir("sincronizar?desde=" + seq + "&hist=" + histSeq);
      r.docs.forEach(function (d) { if (guardar(d.path, d.excluido ? null : d.data)) mudou.add(d.path.split("/")[0]); });
      r.historico.forEach(function (h) { hist.set(h.id, h); mudou.add("historico"); });
      seq = r.seq;
      histSeq = r.hist;
    } while (r.mais);
    if (!carregado) {
      carregado = true;
      mudou = new Set(ouvintes.map(function (o) { return o.col; }));
    }
    avisar(mudou);
  }
  function puxar() {
    if (!rodando) {
      rodando = sincronizar()
        .then(function () { if (falhas >= 2) conexao(true); falhas = 0; })
        .catch(function (e) { if (++falhas === 2) conexao(false); if (!carregado) ouvintes.forEach(function (o) { o.erro && o.erro(e); }); })
        .finally(function () { rodando = null; });
    }
    return rodando;
  }
  function conexao(ok) {
    var f = document.getElementById("semRede");
    if (ok) return f && f.remove();
    if (f) return;
    f = document.createElement("div");
    f.id = "semRede";
    f.setAttribute("role", "status");
    f.textContent = "Sem conexão. Os dados na tela podem estar desatualizados.";
    document.body.appendChild(f);
  }
  (function relogio() {
    setTimeout(async function () {
      if (!document.hidden && ouvintes.length) await puxar();
      relogio();
    }, falhas ? Math.min(60000, INTERVALO * (falhas + 1)) : INTERVALO);
  })();
  document.addEventListener("visibilitychange", function () { if (!document.hidden && ouvintes.length) puxar(); });

  // Depois de salvar, mostra na hora e já busca o histórico novo.
  async function salvar(path, data, acao, resumo) {
    var r = await pedir("doc", "POST", { path: path, data: data, acao: acao, resumo: resumo });
    if (guardar(path, r.data)) avisar(new Set([path.split("/")[0]]));
    if (acao != null) setTimeout(puxar, 50);
    return r.data;
  }
  async function excluir(path, resumo) {
    await pedir("doc", "DELETE", { path: path, resumo: resumo || "" });
    if (guardar(path, null)) avisar(new Set([path.split("/")[0]]));
    setTimeout(puxar, 50);
  }

  function referencia(path) {
    return {
      id: path.split("/").pop(),
      get: async function () { return foto(path.split("/").pop(), (await pedir("doc?path=" + encodeURIComponent(path))).data); },
      set: function (data) { return salvar(path, data, null, ""); },
      delete: function () { return excluir(path, ""); },
    };
  }
  function colecao(col) {
    var c = {
      doc: function (id) { return referencia(col + "/" + (id || crypto.randomUUID().replaceAll("-", "").slice(0, 20))); },
      orderBy: function () { return c; },
      limit: function () { return c; },
      onSnapshot: function (fn, erro) {
        var o = { col: col, fn: fn, erro: erro };
        ouvintes.push(o);
        if (carregado) fn(fotografar(col)); else puxar();
        return function () { ouvintes.splice(ouvintes.indexOf(o), 1); };
      },
    };
    return c;
  }

  var db = {
    doc: referencia,
    collection: colecao,
    salvar: salvar,
    excluir: excluir,
    anotar: async function (path, acao, resumo) { await pedir("anotar", "POST", { path: path, acao: acao, resumo: resumo }); setTimeout(puxar, 50); },
    versaoAnterior: async function (id) { return (await pedir("versao/" + id)).antes; },
    gerarContrato: function (campos) { return pedir("contrato", "POST", { campos: campos }); },
    linkPublico: async function (url) {
      var id = url.startsWith(API + "arquivo/") ? url.slice((API + "arquivo/").length) : null;
      return (await pedir("link", "POST", id ? { id: id } : { fixo: url })).url;
    },
  };

  // ---------- arquivos ----------
  var assets = {
    upload: async function (file) {
      var p = await pedir("arquivo", "POST", { tamanho: file.size });
      var f = new FormData();
      f.append("cacheControl", "3600");
      f.append("", file);
      var r = await fetch(p.url, { method: "PUT", body: f }).catch(function () { return null; });
      if (!r || !r.ok) throw { codigo: "arquivo", erro: "O arquivo não foi enviado. Verifique a conexão e tente de novo.", message: "O arquivo não foi enviado. Verifique a conexão e tente de novo." };
      return { id: p.id };
    },
  };
  var downloads = {
    save: async function (o) {
      var blob = o.data instanceof Blob ? o.data : new Blob([o.data]);
      var arq = new File([blob], o.filename, { type: blob.type || "application/octet-stream" });
      // No celular, a janela de compartilhar permite salvar ou mandar direto pelo WhatsApp.
      if (matchMedia("(pointer: coarse)").matches && navigator.canShare && navigator.canShare({ files: [arq] })) {
        try { await navigator.share({ files: [arq] }); return; } catch (e) { if (e && e.name === "AbortError") return; }
      }
      var a = document.createElement("a");
      a.href = URL.createObjectURL(blob);
      a.download = o.filename;
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(function () { URL.revokeObjectURL(a.href); }, 30000);
    },
  };

  // ---------- ditado (usa o reconhecimento de voz do próprio navegador) ----------
  function ditado() {
    var SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR) return null;
    var rec = null, final = function () {}, estado = function () {};
    return {
      onFinal: function (f) { final = f; },
      onState: function (f) { estado = f; },
      start: function () {
        return new Promise(function (ok, no) {
          rec = new SR();
          rec.lang = "pt-BR";
          rec.continuous = true;
          rec.onstart = function () { ok(); };
          rec.onresult = function (e) { for (var i = e.resultIndex; i < e.results.length; i++) if (e.results[i].isFinal) final({ text: e.results[i][0].transcript.trim() }); };
          rec.onerror = function (e) { no({ code: e.error === "not-allowed" ? "not_granted" : e.error }); };
          rec.onend = function () { estado({ state: "idle" }); };
          rec.start();
        });
      },
      stop: async function () { if (rec) rec.stop(); },
    };
  }

  // ---------- conversa com a plataforma (menu do administrador) ----------
  var aba = function () { return location.hash.slice(1) || "painel"; };
  function contar() { if (window.parent !== window) window.parent.postMessage({ gestao: "aba", aba: aba() }, location.origin); }
  addEventListener("hashchange", contar);
  addEventListener("message", function (e) {
    if (e.origin !== location.origin || !e.data || e.data.gestao !== "ir") return;
    if (aba() !== e.data.aba) location.hash = "#" + e.data.aba;
    else scrollTo({ top: 0, behavior: "smooth" });
  });

  // ---------- partida ----------
  function preencher(id, valor) { if (valor) document.getElementById(id).textContent = JSON.stringify(valor); }
  function carregar(src) {
    return new Promise(function (ok, no) {
      var s = document.createElement("script");
      s.src = src; s.onload = ok; s.onerror = no;
      document.body.appendChild(s);
    });
  }
  (async function () {
    try {
      var i = await pedir("inicio");
      var c = i.conteudo;
      preencher("docs", c.docs && c.docs.itens);
      preencher("cards", c.cards && c.cards.itens);
      preencher("dpdocs", c.dpdocs && c.dpdocs.itens);
      preencher("gal", c.gal);
      var nomes = {}, siglas = {};
      i.socios.forEach(function (s) { nomes[s.id] = { name: s.nome }; siglas[s.sigla] = s.nome; });
      if (!siglas.M) siglas.M = "Dr. Moisés Rodrigues";
      window.ponte = {
        eu: i.eu,
        siglas: siglas,
        config: c.config || {},
        use: async function (nome) {
          return {
            db: db,
            user: { id: async function () { return i.eu.id; }, isOwner: async function () { return i.eu.dono; }, can: async function () { return true; }, profiles: async function () { return nomes; } },
            assets: assets,
            downloads: downloads,
            dictation: ditado(),
          }[nome] || null;
        },
      };
      await carregar("/gestao-ui/painel.js");
      await carregar("/gestao-ui/comando.js");
      if (i.eu.dono && !c.docs && !c.config) {
        var a = document.createElement("div");
        a.className = "aviso";
        a.innerHTML = 'Os dados do painel antigo ainda não foram transferidos. <a href="/admin/transferir" target="_top">Transferir agora</a>';
        document.querySelector("main").prepend(a);
      }
      contar();
    } catch (e) {
      document.getElementById("status").textContent = (e && e.erro) || "Não foi possível abrir o painel. Recarregue a página.";
    }
  })();
})();
