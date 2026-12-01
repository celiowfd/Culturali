// Imagens dos protótipos Stitch aprovados (documentação em docs/design/stitch).
// Falhas de rede caem para os gradientes dos cards, sem quebrar a interface.
export const media = {
  hero:
    'https://lh3.googleusercontent.com/aida/ALJJyrDLsWm-VOHc9oCFPwtYY6XR8DEHGikfLp1wdixuSvNRfEkJIj_YC_EOd0Lh7U-G8SiZtc3NPBE3NNTVdr6qe3tK6y6Cbrjje2cV9424yLbvLnVebGhWb1xWqetmKFae8nQuxhN11_J7vfF8SYQLyStFEUOl2d_4Qi0z-kmuJ8SJibUs_EtlvR2TwDc2btPT56BG6cMIO7ljcsCGwb2dRLtIyImV9XZNWO8djN1CobIA0VcOS5ziaq2a3IKycw',
  show:
    'https://lh3.googleusercontent.com/aida/ALJJyrCuAP7w9ZBYiDWcdZPI0R2C5jYVje4Wdec2lYGxUmuJvqUv7dW5VNPgKtgQM7-27LZ6qFn5jbu98C50ll77nO5xOqnQoxGGgD7hDrGb4GO_Vzbwl_8k0AsZ2aDfiVwnQhpLkEqebfp9NJ8d9Gvwc0hAQqNp1VVr9QP7xU9rWqeyXHExfeEV6-fCyvzL8b8EGnK0XSHMFzzSPG7dHGhNKCna88nw1aEFVOXvnAHZX0IPnJB_C2D_a7i7eCcK1Q',
  workshop:
    'https://lh3.googleusercontent.com/aida/ALJJyrBz4HWyugi1iEgpbIUYKmRaJ-L09v-lMzuC9wPx3Jt-berbIDl_PO21T7bHYDlYsB9AZwM4c3U8pD_lH6LMd4j-OsMvVk6wgHxnsu2Ejlb2BWzB4Ut8vU-f1y_Snzngar00TGJaBWo7CjkGF8jlpup7bdsXnrmJ9Yh2yeoX4i_cIyXW9IthVpzh-UVTb1s34mYrPfH-VkKpLR2HaTCMFtMfJYMjjIGPxiqTCFk-SwZBi-da-FBzWcYVTVHBpSM',
  samba:
    'https://lh3.googleusercontent.com/aida/ALJJyrCaIjLrPohfhLuxBStM2NPxBJ4wBF0rgR-uokvfH4fg7AYndG1bQYYgZcMo7qNRvByQxFbcLMoYeWGH7hXRCAKzY4Lf4l6MEAUUQqgH8BVaP2TW-skiIcerZIoeZSbcsQ47ORAE4Rcj9TFZwBy_AfrcNPrVV0_azMRU0loqFtKJelQRfVfbUOFg7ZwOA7Q1kFJfsaC0QJF15WFwLpdOE1Mm2kb-wY3VAlp7zKFo9w58I8LjtIq1w-7ZZQ',
  artist:
    'https://lh3.googleusercontent.com/aida/ALJJyrDaitpSjBcuKFF3icQoEovB57LC2jFlRgvSuTaPL81l73Wyk8BjaKh2DF9knXSfQxFltnFgIMzes5lXmtnpPv6LEhP7s0g-KFfb3ZQT41zq0fuSi26irf6zRMbvEXOyNDcY9bjVzjGrA2NRAUiTEh_aMrmFnhq44DCaAHPOH1gqA3fg5ON84HDh1DqEoJHPiMXxSy-XrNBpFgGKAUmmcdpEB0LGtw1EITjXrHGDd6MG7X9AZNTm1dMB_UU',
  avatar:
    'https://lh3.googleusercontent.com/aida/ALJJyrA_Hg89Y46OVWZd9ldqdn1-_OHifTA9eHlFRk2Nibcn_oiaMnMNVrNKeIZQxMuBPe89cQ8a6VLz0a_AamVPqeSs8yWIT5bewm-2f88RwSq8bj1sUeE1FT5uH0GverwBOcQPT08QnlKAUIdGU4R7OZ95MD7MIyJ6t3Qv0Hy07Ycxxq3KsPujOGEy93MUWOqoMdcULc9w7y13-5dqm6iBuzk_goCK_5pHMCEtSouVMqhrNdSUt4w',
  chiquitinho:
    'https://lh3.googleusercontent.com/aida/ALJJyrAP6wydVAmyYXpgOsa1RmFujd_RdUKJUmw4hVA2N9Fii73ZfBFQYCMxUh_4z8jq1sA8pkZE8yUNGo-5KDP0Qv4NaxtMmnc4R-mY_AQa9TFqMu64GYK8s9mjUMWU-vDGqrsGZMAfz2T6xDyQfAa-U3lBGgYFxqKhAI9EQAT_-1p4UR6_f9Z5AuMaP9-BJEnVjOHGYkGv5yBWEcQVugWr6ODlWhDFIzzUUTGKC3lu3QZ7Lfl58WIBOzKSOp730g',
  // Derivados do hotsite aprovado (ADR-0010). Assets locais, sem dependência de rede.
  culturaPessoas: '/assets/brand/cultura-pessoas.webp',
  patrimonio: '/assets/brand/patrimonio-banner.webp',
  previewEcosystem: '/assets/brand/preview-ecossistema.webp',
  previewPalco: '/assets/brand/preview-palco-fomento.webp',
  marcaClara: '/assets/brand/culturali-marca-clara.webp',
  simbolo: '/assets/brand/simbolo-patrimonial-referencia.png',
} as const;
