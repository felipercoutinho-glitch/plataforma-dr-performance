import "server-only";
import { PDFDocument, rgb, StandardFonts, type PDFFont, type PDFPage } from "pdf-lib";

/**
 * Modelo do contrato, guardado no banco em "conteudo/contrato" (o texto não fica no código).
 * No texto, **negrito** e {{campo}}. Um bloco com "se" só aparece quando aquele campo foi preenchido;
 * com "senao", só quando não foi.
 */
export type ModeloContrato = {
  cabecalho: [string, string];
  titulo: [string, string];
  blocos: { t: "p" | "sub" | "titulo"; x: string; se?: string; senao?: string }[];
  local: string;
  /** Cada assinatura: nome em negrito e linhas de apoio. A primeira linha pode ter {{campo}}. */
  assinaturas: string[][];
  testemunhas?: boolean;
};

export type Campos = Record<string, string>;

const A4: [number, number] = [595.28, 841.89];
const MARGEM = 62;
const LARGURA = A4[0] - MARGEM * 2;
const TOPO = A4[1] - 88;
const BASE = 74;
const BRONZE = rgb(0.54, 0.41, 0.27);
const TINTA = rgb(0.1, 0.1, 0.1);
const CINZA = rgb(0.45, 0.45, 0.45);
const VAZIO = "____________________";

/** As fontes padrão do PDF não têm emojis nem outros alfabetos: troca por "?" em vez de falhar. */
function limpar(fonte: PDFFont, texto: string) {
  const aceitos = new Set(fonte.getCharacterSet());
  return [...texto.normalize("NFC").replace(/\s+/g, " ")].map((c) => (aceitos.has(c.codePointAt(0)!) ? c : "?")).join("");
}

export function preencher(texto: string, campos: Campos) {
  // Asteriscos digitados num campo não podem virar negrito.
  return texto.replace(/\{\{(\w+)\}\}/g, (_, k: string) => campos[k]?.trim().replaceAll("*", "") || VAZIO);
}

export async function gerarContrato(modelo: ModeloContrato, campos: Campos): Promise<Uint8Array> {
  const pdf = await PDFDocument.create();
  pdf.setTitle(modelo.titulo[0]);
  pdf.setLanguage("pt-BR");
  const [serif, serifB, sans, sansB] = await Promise.all(
    [StandardFonts.TimesRoman, StandardFonts.TimesRomanBold, StandardFonts.Helvetica, StandardFonts.HelveticaBold].map((f) => pdf.embedFont(f)),
  );

  let pagina!: PDFPage;
  let y = 0;
  const nova = () => {
    pagina = pdf.addPage(A4);
    y = TOPO;
  };
  const caber = (altura: number) => {
    if (y - altura < BASE) nova();
  };
  nova();

  /** Largura letra a letra: o PDF é escrito sem o ajuste entre pares de letras que a biblioteca desconta na medida. */
  const largura = (fonte: PDFFont, texto: string, tamanho: number) =>
    [...texto].reduce((soma, c) => soma + fonte.widthOfTextAtSize(c, tamanho), 0);

  /** Texto com espaço entre letras (títulos). Devolve a largura. */
  const espacado = (texto: string, fonte: PDFFont, tamanho: number, letra: number, x: number | "centro" | "direita", yy: number, cor = TINTA, p = pagina) => {
    const chars = [...limpar(fonte, texto)];
    const w = chars.reduce((s, c) => s + fonte.widthOfTextAtSize(c, tamanho) + letra, -letra);
    let px = x === "centro" ? (A4[0] - w) / 2 : x === "direita" ? A4[0] - MARGEM - w : x;
    for (const c of chars) {
      p.drawText(c, { x: px, y: yy, size: tamanho, font: fonte, color: cor });
      px += fonte.widthOfTextAtSize(c, tamanho) + letra;
    }
  };

  const paragrafo = (texto: string, { recuo = 0, tamanho = 10.5, depois = 7 } = {}) => {
    const alt = tamanho * 1.52;
    const max = LARGURA - recuo;
    const palavras: { trechos: { s: string; f: PDFFont }[]; w: number }[] = [];
    let colada = false;
    texto.split("**").forEach((parte, i) => {
      const f = i % 2 ? serifB : serif;
      const limpo = limpar(f, parte);
      limpo.split(" ").forEach((s, j) => {
        if (j > 0) colada = false;
        if (!s) return;
        const w = largura(f, s, tamanho);
        const ultima = palavras.at(-1);
        if (colada && ultima) {
          ultima.trechos.push({ s, f });
          ultima.w += w;
        } else palavras.push({ trechos: [{ s, f }], w });
        colada = true;
      });
      if (limpo.endsWith(" ")) colada = false;
    });
    const esp = serif.widthOfTextAtSize(" ", tamanho);
    const linhas: (typeof palavras)[] = [];
    let w = 0;
    for (const p of palavras) {
      const atual = linhas.at(-1);
      if (atual && w + esp + p.w <= max) {
        atual.push(p);
        w += esp + p.w;
      } else {
        linhas.push([p]);
        w = p.w;
      }
    }
    linhas.forEach((l, i) => {
      // Não deixa a primeira linha sozinha no pé da página.
      caber(i === 0 && linhas.length > 1 ? alt * 2 : alt);
      const soma = l.reduce((s, p) => s + p.w, 0);
      const vao = i < linhas.length - 1 && l.length > 1 ? (max - soma) / (l.length - 1) : esp;
      let x = MARGEM + recuo;
      for (const p of l) {
        for (const t of p.trechos) {
          pagina.drawText(t.s, { x, y: y - tamanho, size: tamanho, font: t.f, color: TINTA });
          x += largura(t.f, t.s, tamanho);
        }
        x += vao;
      }
      y -= alt;
    });
    y -= depois;
  };

  espacado(modelo.titulo[0], sansB, 13, 0.8, "centro", y - 13);
  espacado(modelo.titulo[1], sansB, 10.5, 2, "centro", y - 34, BRONZE);
  y -= 58;

  for (const b of modelo.blocos) {
    if (b.se && !campos[b.se]?.trim()) continue;
    if (b.senao && campos[b.senao]?.trim()) continue;
    if (b.t === "titulo") {
      y -= 6;
      caber(60);
      espacado(b.x, sansB, 9.8, 0.4, MARGEM, y - 10);
      y -= 22;
    } else paragrafo(preencher(b.x, campos), { recuo: b.t === "sub" ? 14 : 0 });
  }

  // Data e assinaturas ficam sempre juntas na mesma página.
  caber(modelo.testemunhas ? 250 : 130);
  y -= 14;
  const data = limpar(serif, `${modelo.local}, ${campos.dataAssinatura?.trim() || "____ de ______________ de ______"}.`);
  pagina.drawText(data, { x: A4[0] - MARGEM - serif.widthOfTextAtSize(data, 10.5), y: y - 10, size: 10.5, font: serif, color: TINTA });
  y -= 62;

  const col = (LARGURA - 22) / 2;
  const assinar = (linhas: string[], i: number, topo: number) => {
    const x = MARGEM + (i % 2) * (col + 22);
    pagina.drawLine({ start: { x, y: topo }, end: { x: x + col, y: topo }, thickness: 0.8, color: TINTA });
    linhas.forEach((l, k) => {
      const f = k === 0 ? serifB : serif;
      let s = limpar(f, preencher(l, campos));
      const t = k === 0 ? 9.5 : 8.5;
      while (s.length > 4 && f.widthOfTextAtSize(s, t) > col) s = `${s.slice(0, -2)}`;
      pagina.drawText(s, { x: x + (col - f.widthOfTextAtSize(s, t)) / 2, y: topo - 12 - k * 11, size: t, font: f, color: k ? CINZA : TINTA });
    });
  };
  const visiveis = modelo.assinaturas.filter((a) => {
    const campo = a[0].match(/^\{\{(\w+)\}\}\?$/);
    return !campo || campos[campo[1]]?.trim();
  });
  visiveis.forEach((a, i) => {
    if (i > 0 && i % 2 === 0) {
      y -= 78;
      caber(60);
    }
    assinar([a[0].replace(/\?$/, ""), ...a.slice(1)], i, y);
  });
  y -= 62;

  if (modelo.testemunhas) {
    caber(90);
    pagina.drawText("Testemunhas:", { x: MARGEM, y, size: 10.5, font: serif, color: TINTA });
    y -= 40;
    [0, 1].forEach((i) => {
      const x = MARGEM + i * (col + 22);
      pagina.drawLine({ start: { x, y }, end: { x: x + col, y }, thickness: 0.8, color: TINTA });
      ["Nome:", "CPF:"].forEach((l, k) => pagina.drawText(l, { x, y: y - 12 - k * 12, size: 8.5, font: serif, color: CINZA }));
    });
  }

  const paginas = pdf.getPages();
  paginas.forEach((p, i) => {
    const topo = A4[1] - 62;
    espacado(modelo.cabecalho[0], sans, 7.5, 0.7, MARGEM, topo, BRONZE, p);
    espacado(modelo.cabecalho[1], sans, 7.5, 0.4, "direita", topo, BRONZE, p);
    p.drawLine({ start: { x: MARGEM, y: topo - 10 }, end: { x: A4[0] - MARGEM, y: topo - 10 }, thickness: 0.7, color: CINZA });
    const pe = `Página ${i + 1} de ${paginas.length} · Rubricas: ________ ________`;
    p.drawText(pe, { x: (A4[0] - sans.widthOfTextAtSize(pe, 7)) / 2, y: 40, size: 7, font: sans, color: CINZA });
  });
  return pdf.save();
}
