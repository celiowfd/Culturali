"""Verificação automática do PDF gerado por gerar_relatorio.py.

Uso:
  docs\\security-audit\\.venv\\Scripts\\python.exe docs\\security-audit\\verificar_relatorio.py
"""

from __future__ import annotations

from pathlib import Path

from pypdf import PdfReader

ROOT = Path(__file__).resolve().parents[2]
PDF = ROOT / "docs" / "security-audit" / "relatorio-auditoria-seguranca.pdf"

REQUIRED = [
    "Relatório de Auditoria de Segurança",
    "CULTURALI - Palco & Fomento",
    "Nota metodológica",
    "Resumo executivo",
    "Distribuição dos achados por severidade",
    "Achados por categoria da auditoria",
    "Pontos fortes (com evidência)",
    "NÃO SE APLICA.",
    "Recomendações priorizadas",
    "--- ISSUE 1 ---",
    "--- FIM ISSUE 1 ---",
    "--- ISSUE 2 ---",
    "--- FIM ISSUE 2 ---",
    "--- ISSUE 3 ---",
    "--- FIM ISSUE 3 ---",
]


def main() -> None:
    reader = PdfReader(str(PDF))
    pages = reader.pages
    text_by_page = [(page.extract_text() or "") for page in pages]
    all_text = "\n".join(text_by_page)

    missing = [term for term in REQUIRED if term not in all_text]
    image_counts = [len(page.images) for page in pages]

    outside = 0
    samples: list[str] = []
    for index, page in enumerate(pages, start=1):
        width = float(page.mediabox.width)
        height = float(page.mediabox.height)

        def visit(text, _cm, tm, _font, _size):
            nonlocal outside
            x, y = float(tm[4]), float(tm[5])
            if text.strip() and (x < -1 or y < -1 or x > width + 1 or y > height + 1):
                outside += 1
                if len(samples) < 5:
                    samples.append(f"p{index}: {text[:40]!r} em ({x:.1f}, {y:.1f})")

        page.extract_text(visitor_text=visit)

    bad_char = "\x7f" in all_text
    ok = (
        len(pages) == 8
        and not missing
        and image_counts[1] >= 1
        and image_counts[2] >= 1
        and outside == 0
        and not bad_char
        and all_text.rstrip().endswith("--- FIM ISSUE 3 ---")
    )

    print(f"PDF: {PDF}")
    print(f"Páginas: {len(pages)} (esperado: 8)")
    print(f"Imagens por página: {image_counts}")
    print(f"Termos obrigatórios ausentes: {missing or 'nenhum'}")
    print(f"Texto fora dos limites da página: {outside}")
    print(f"Caractere de marcador inválido (\\x7f): {'sim' if bad_char else 'não'}")
    print(f"Última linha: {all_text.rstrip().splitlines()[-1]}")
    if samples:
        print("Amostras fora do limite:")
        for sample in samples:
            print(f"  {sample}")
    print(f"RESULTADO: {'APROVADO' if ok else 'REPROVADO'}")
    if not ok:
        raise SystemExit(1)


if __name__ == "__main__":
    main()
