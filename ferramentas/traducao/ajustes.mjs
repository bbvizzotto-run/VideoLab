// Trocas literais, para textos que ficam dentro de expressões do código
export const TROCAS = [
  [
    "+' a '+",
    "+' to '+"
  ],
  [
    "`${bu} e ${bv}`",
    "`${bu} and ${bv}`"
  ],
  [
    " q/s",
    " fps"
  ],
  [
    "'Correto.':'Não é essa.'",
    "'Correct.':'Not that one.'"
  ],
  [
    ", o mais significativo",
    ", the most significant"
  ],
  [
    ", o menos significativo",
    ", the least significant"
  ],
  [
    "'resíduo da predição, com contraste ampliado. Cinza é acerto.','um traço por bloco, do lugar atual até a origem.','quadro montado só com pedaços da referência.'",
    "'prediction residual, with amplified contrast. Gray is a match.','one line per block, from the current place to the origin.','frame assembled only from pieces of the reference.'"
  ],
  [
    "/^−0(,0+)?$/",
    "/^−0(\\.0+)?$/"
  ],
  [
    ">Erro de predição<",
    ">Prediction error<"
  ],
  [
    "'Erro de predição'",
    "'Prediction error'"
  ],
  [
    ">Erro de predição</",
    ">Prediction error</"
  ],
  [
    "'4 a 7'",
    "'4 to 7'"
  ],
  [
    "s=(b/d).toString()+',';",
    "s=(b/d).toString()+'.';"
  ],
  [
    "fixos: 4,18",
    "fixos: 4.18"
  ],
  [
    "1.600 ÷ 2.200 = 72,7%",
    "1,600 ÷ 2,200 = 72.7%"
  ],
  [
    "⅛ × 3 = 1,75.",
    "⅛ × 3 = 1.75."
  ],
  [
    "'1,00'",
    "'1.00'"
  ],
  [
    "?'0,'+c.bits",
    "?'0.'+c.bits"
  ],
  [
    "0,5 × 0,5 × 0,2 = 0,05.",
    "0.5 × 0.5 × 0.2 = 0.05."
  ],
  [
    "0,20 + 0,80 ÷ 16 = 0,25.",
    "0.20 + 0.80 ÷ 16 = 0.25."
  ],
  [
    "0,85 × 2⁴ = 13,6.",
    "0.85 × 2⁴ = 13.6."
  ],
  [
    "'1.023'",
    "'1,023'"
  ],
  [
    "Passa-baixas",
    "Low-pass"
  ],
  [
    "Passa-altas",
    "High-pass"
  ],
  [
    "i?'Até ':'Só '",
    "i?'Up to ':'Only '"
  ],
  [
    "'não se aplica'",
    "'not applicable'"
  ],
  [
    "`É ${[...sel].map(sg).join(' ou ')}?`",
    "`Is it ${[...sel].map(sg).join(' or ')}?`"
  ],
  [
    "value=\"o rato roeu a roupa do rei de roma\"",
    "value=\"she sells sea shells by the sea shore\""
  ],
  [
    ".replace(/,$/,'')",
    ".replace(/\\.$/,'')"
  ]
];

// Rótulos de duas linhas nos diagramas: [linha 1, linha 2, nova linha 1, nova linha 2]
export const PARES = [
  [
    "Motion comp.",
    "estimation",
    "Motion",
    "compensation"
  ],
  [
    "Prediction",
    "Intra-frame",
    "Intra-frame",
    "prediction"
  ],
  [
    "Encoding",
    "coding",
    "Entropy",
    "coding"
  ],
  [
    "Decoding",
    "coding",
    "Entropy",
    "decoding"
  ]
];

// Palavras que mudam de sentido em uma aula específica
export const POR_AULA = {
  "7": {
    "0,75A − 0,5B + 0,75C": "0.75A − 0.5B + 0.75C"
  },
  "16": {
    "fim": "end"
  },
  "14": {
    "Plano": "Flat"
  },
  "17": {
    "Bits por aviso": "Bits per signal"
  }
};
