# WP-00 — Avaliação de WordPress como CMS público

**Data:** 27/11/2026  
**Status:** Avaliação aberta; instalação e ativação bloqueadas

## 1. Artefato localizado

**Nenhum.** As buscas em `E:\GITHUB\Culturali`, `E:\GITHUB`, `Downloads` e `Desktop` não encontraram `culturali-tema-wordpress-v1.zip` nem `culturali-wordpress-theme.zip`. O README dentro do hotsite cita esse segundo nome, mas o arquivo não está presente.

## 2. O que foi verificado

- Hotsite `culturali-hotsite-marca-v2.zip`: 12 entradas, sem PHP e sem `functions.php`.
- Repositório: React + Vite + Tailwind, nenhum diretório `wordpress/`, nenhuma configuração de PHP, nenhum `wp-config.php`.
- ADR-0005 define Culturali Studio nativo; ADR-0007 define BFF pendente; ADR-0013 define a fronteira de dados.

## 3. Avaliação arquitetural

WordPress pode ser avaliado como **CMS editorial do Website público**, com banco próprio de páginas, posts, mídia e revisões. Ele não deve:

- substituir o Culturali Studio de domínio sem ADR específico;
- acessar PostgreSQL do Culturali diretamente;
- duplicar usuários, papéis ou autenticação (Firebase/Google permanece a arquitetura-alvo);
- alterar inscrições, curadoria, evidências ou pagamentos;
- ser executado dentro do bundle React.

A integração correta, se aprovada, é:

```
WordPress (conteúdo) → API autorizada → BFF Culturali → domínio
```

## 4. Checklist — quando o tema for fornecido

1. Extrair em diretório temporário seguro; não sobrescrever o repositório.
2. Verificar `style.css` (cabeçalho, versão, licença), `functions.php`, templates, partials e assets.
3. Conferir `wp_enqueue_style`/`wp_enqueue_script`, escaping (`esc_html`, `esc_url`, `esc_attr`), nonces e capacidades.
4. Verificar suporte a Gutenberg, padrões/blocos e compatibilidade com Elementor se desejado.
5. Validar traduções/text domain e acessibilidade de header/footer.
6. Testar em WordPress real: ativação, upload, edição, preview, publicação e revisões.
7. Decidir coexistência com o Studio ou substituição, com ADR e aprovação humana.

## 5. Riscos

- Tema com PHP legado ou sem escaping pode introduzir XSS.
- Duplicação de identidade entre WordPress e Firebase cria divergência de usuários.
- Dependência de Elementor pode aumentar custo de licença e manutenção.
- SEO não pode ser declarado sem renderização e política aprovada; o protótipo segue `noindex`.

## 6. Veredito parcial

**BLOQUEADO por ausência do artefato.** Não há evidência para aprovar tema, instalar WordPress ou declarar edição visual completa. O Culturali Studio continua como decisão vigente (ADR-0005).
