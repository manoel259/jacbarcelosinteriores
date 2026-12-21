# Site – Jacqueline Barcelos Interiores (página inicial)

## Pastas
| Pasta | O que tem |
|---|---|
| `pagina-html/` | As páginas em HTML + CSS + JS (para editar no VS Code): `index.html` (página inicial) e `paleta-perfeita.html` (página de vendas do curso) |
| `elementor/` | Um `.json` por página, pronto para importar no Elementor |
| `ferramentas/gerar_elementor.py` | Gera o JSON de novo depois que você editar o HTML |

## Links (iguais aos do site)
- Todos os botões de orçamento (8 no total, incluindo o botão flutuante do WhatsApp) →
  `https://wa.me/558185718305?text=Vim%20pelo%20site%20e%20quero%20fazer%20um%20or%C3%A7amento`
- O menu usa âncoras internas: `#sobre`, `#projetos`, `#processo`, `#faq`.
- As fotos da galeria vêm do próprio site (`jacbarcelosinteriores.com.br/wp-content/uploads/...`).
- A foto do topo e a logo ficam em `pagina-html/img/` e são embutidas no JSON pelo gerador
  (não precisa subir no WordPress). Para trocar: substitua o arquivo com o mesmo nome e gere o JSON de novo.

## Página de vendas – Paleta Perfeita
- Arquivos: `pagina-html/paleta-perfeita.html` + `paleta-perfeita.css` (usa também `style.css` e `script.js`).
- JSON: `elementor/Paleta Perfeita - Pagina de Vendas.json`.
- No WordPress, crie uma página com o endereço (slug) **paleta-perfeita** → `https://jacbarcelosinteriores.com.br/paleta-perfeita`,
  importe o JSON nela e use o layout **Elementor Canvas**.
- Todos os botões de compra levam ao checkout da Kiwify: `https://pay.kiwify.com.br/tOJSdUs`.
- Preço na página: de R$ 297,00 por R$ 47,00 (procure "297" e "47" no HTML para mudar).
- A página inicial tem o link para o curso no menu, numa seção própria (antes da chamada final) e no rodapé.

## Editar no VS Code
1. Abra a pasta no VS Code.
2. Textos em `pagina-html/index.html`; cores e fontes no topo de `pagina-html/style.css`.
3. Para ver: extensão **Live Server** → botão direito em `index.html` → *Open with Live Server*.
4. Depois de editar, gere o JSON de novo no terminal do VS Code (dentro da pasta do repositório):
   ```
   python ferramentas/gerar_elementor.py
   ```

## Importar no WordPress / Elementor
1. **Templates › Modelos salvos › Importar modelos** → envie o `.json` da pasta `elementor/`.
2. Abra a página inicial com o Elementor → ícone de pasta → **Meus modelos** → *Inserir*
   (apague as seções antigas antes, ou crie uma página nova para testar).
3. Em **Configurações da página › Layout**, use **Elementor Canvas** (a página já tem menu e rodapé próprios).
