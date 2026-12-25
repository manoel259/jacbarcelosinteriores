"""
Gera o .json para importar no Elementor a partir da pasta pagina-html/.

Como usar (no terminal do VS Code, dentro da pasta do repositório):
    python ferramentas/gerar_elementor.py

Gera um JSON para cada página da lista PAGINAS (abaixo), na pasta elementor/.
Sempre que editar os .html / .css / script.js, rode de novo e importe o JSON novo.
"""
import base64
import json
import mimetypes
import re
import secrets
from pathlib import Path

RAIZ = Path(__file__).resolve().parent.parent
HTML_DIR = RAIZ / "pagina-html"
SAIDA = RAIZ / "elementor"
# (arquivo HTML, título do modelo no Elementor = nome do .json)
PAGINAS = [
    ("index.html", "Jacqueline Barcelos Interiores - NOVO DESIGN"),
    ("paleta-perfeita.html", "Paleta Perfeita - Pagina de Vendas"),
]


def novo_id():
    return secrets.token_hex(4)[:7]


def embutir_imagens(texto):
    """Troca src="img/arquivo" por data URI, para o JSON funcionar sem subir as fotos ao WordPress.
    Fotos que já estão no WordPress (https://...) ficam como estão."""
    def troca(m):
        arq = HTML_DIR / m.group(2)
        if not arq.exists():
            raise SystemExit(f"Imagem não encontrada: {arq}")
        tipo = "image/webp" if arq.suffix.lower() == ".webp" else (mimetypes.guess_type(arq.name)[0] or "image/png")
        dados = base64.b64encode(arq.read_bytes()).decode("ascii")
        return f'{m.group(1)}="data:{tipo};base64,{dados}"'
    return re.sub(r'(src)="(img/[^"]+)"', troca, texto)


def gerar(arquivo_html, titulo):
    html = (HTML_DIR / arquivo_html).read_text(encoding="utf-8")
    # Todos os CSS locais que o HTML usa (<link rel="stylesheet" href="x.css">), na mesma ordem
    folhas = re.findall(r'<link rel="stylesheet" href="(?!https?:)([^"]+\.css)"', html)
    css = "\n".join((HTML_DIR / f).read_text(encoding="utf-8") for f in folhas)
    js = (HTML_DIR / "script.js").read_text(encoding="utf-8")

    m = re.search(r"<!-- JB-PAGE:START.*?-->(.*)<!-- JB-PAGE:END -->", html, re.S)
    if not m:
        raise SystemExit(f"Não achei os marcadores JB-PAGE:START / JB-PAGE:END em {arquivo_html}")
    corpo = embutir_imagens(m.group(1).strip())

    # Fontes do <head> do index.html
    fontes = "".join(re.findall(r'<link[^>]+(?:fonts\.googleapis|fonts\.gstatic)[^>]*>', html))
    extra_css = (
        ".elementor-widget-html:has(.jb-page),"
        ".elementor-widget-html:has(.jb-page) .elementor-widget-container{margin:0;padding:0}"
        "body:has(.jb-page){margin:0}"
    )
    widget_html = f"{fontes}\n<style>\n{css}\n{extra_css}\n</style>\n{corpo}\n<script>\n{js}\n</script>"

    zero = {"unit": "px", "top": "0", "right": "0", "bottom": "0", "left": "0", "isLinked": True}
    doc = {
        "content": [{
            "id": novo_id(),
            "settings": {
                "content_width": "full",
                "padding": zero, "padding_tablet": zero, "padding_mobile": zero,
                "margin": zero,
                "flex_gap": {"unit": "px", "size": 0, "sizes": [], "column": "0", "row": "0"},
            },
            "elements": [{
                "id": novo_id(),
                "settings": {"html": widget_html},
                "elements": [],
                "isInner": False,
                "widgetType": "html",
                "elType": "widget",
            }],
            "isInner": False,
            "elType": "container",
        }],
        "page_settings": [],
        "version": "0.4",
        "title": titulo,
        "type": "page",
    }
    SAIDA.mkdir(exist_ok=True)
    destino = SAIDA / f"{titulo}.json"
    destino.write_text(json.dumps(doc, ensure_ascii=False, indent=1), encoding="utf-8")
    print(f"OK  {destino.relative_to(RAIZ)}  ({destino.stat().st_size // 1024} KB)")


def main():
    for arquivo_html, titulo in PAGINAS:
        gerar(arquivo_html, titulo)


if __name__ == "__main__":
    main()
