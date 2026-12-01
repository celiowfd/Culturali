"""Gera o relatório de auditoria de segurança do CULTURALI Palco & Fomento.

Uso (a partir da raiz do repositório):
  docs\\security-audit\\.venv\\Scripts\\python.exe docs\\security-audit\\gerar_relatorio.py

Dependências isoladas em docs/security-audit/.venv:
  reportlab, matplotlib, pypdf, pypdfium2
"""

from __future__ import annotations

from html import escape
from io import BytesIO
from pathlib import Path
import textwrap

import matplotlib

matplotlib.use("Agg")
import matplotlib.pyplot as plt
from pypdf import PdfReader
import pypdfium2 as pdfium
from reportlab.lib import colors
from reportlab.lib.enums import TA_CENTER, TA_LEFT
from reportlab.lib.pagesizes import A4
from reportlab.lib.styles import ParagraphStyle, getSampleStyleSheet
from reportlab.lib.units import cm
from reportlab.lib.utils import simpleSplit
from reportlab.platypus import (
    BaseDocTemplate,
    Frame,
    Image,
    NextPageTemplate,
    PageBreak,
    PageTemplate,
    Paragraph,
    Spacer,
    Table,
    TableStyle,
    XPreformatted,
)

ROOT = Path(__file__).resolve().parents[2]
OUT_DIR = ROOT / "docs" / "security-audit"
OUT_PDF = OUT_DIR / "relatorio-auditoria-seguranca.pdf"
CHART_DIR = OUT_DIR / "graficos"
VERIFY_DIR = OUT_DIR / "verificacao"
AUDIT_DATE = "27/11/2026"
PROJECT = "CULTURALI - Palco & Fomento"

NAVY = colors.HexColor("#0E1B2B")
NAVY_DARK = colors.HexColor("#051321")
GOLD = colors.HexColor("#C9A65B")
CYAN = colors.HexColor("#33D8EE")
INK = colors.HexColor("#1F2937")
MUTED = colors.HexColor("#64748B")
LIGHT = colors.HexColor("#F8FAFC")
BORDER = colors.HexColor("#CBD5E1")

CRIT = "#B91C1C"
ALTA = "#EA580C"
MEDIA = "#D97706"
BAIXA = "#2563EB"
INFO = "#64748B"
FORTE = "#059669"

PAGE_W, PAGE_H = A4
MARGIN = 2 * cm
CONTENT_W = PAGE_W - 2 * MARGIN

SEV_HEX = {"Crítica": CRIT, "Alta": ALTA, "Média": MEDIA, "Baixa": BAIXA, "Informativa": INFO}
SEV_ORDER = ["Crítica", "Alta", "Média", "Baixa", "Informativa"]


FINDINGS = [
    {
        "id": "F-01",
        "category": "Chaves expostas (hardcode)",
        "severity": "Média",
        "files": [
            (
                ".env.example",
                "2",
                "DATABASE_URL=postgresql://culturali:SENHA_REDACIONADA@localhost:5432/culturali",
            ),
            (
                "docs/decisions/ADR-0003-persistencia-postgresql.md",
                "15",
                "- Credenciais de dev: usuário `culturali`, senha `SENHA_REDACIONADA`, db `culturali` "
                "(NÃO são credenciais de produção; não commitar; usar `.env`).",
            ),
            (
                "docs/engineering/initial-assessment.md",
                "320",
                "... credenciais de dev (`culturali`/`SENHA_REDACIONADA`); não expor publicamente",
            ),
        ],
        "why": (
            "A senha real do container de desenvolvimento está versionada em três arquivos rastreados. "
            "O próprio ADR afirma 'não commitar; usar .env', mas o valor está no exemplo e na documentação. "
            "O histórico (`git log -STERMO_REDACIONADO`) mostra que foi introduzida no commit aa684bb; "
            "o valor exato está redacionado neste relatório."
        ),
        "condition": (
            "Hoje o valor é de desenvolvimento local e nenhum código o consome. Torna-se explorável se o "
            "repositório for clonado com acesso ao host, se a senha for reutilizada em outro ambiente ou "
            "se um arquivo `.env` for criado copiando o exemplo sem troca de credencial."
        ),
        "impact": (
            "Acesso direto ao banco local com usuário `culturali`; vazamento de padrão de credencial "
            "fraca e risco de reutilização em produção."
        ),
        "fix": (
            "Substituir por placeholder sem valor real, rotacionar a senha do container, exigir `.env` "
            "fora do repositório e adicionar secret scanning no CI."
        ),
        "issue": 1,
    },
    {
        "id": "F-02",
        "category": "Chaves expostas (hardcode)",
        "severity": "Baixa",
        "files": [
            (".env.example", "5", "# VITE_FIREBASE_API_KEY="),
            (".env.example", "8", "# FIREBASE_SERVICE_ACCOUNT_JSON="),
        ],
        "why": (
            "O exemplo orienta a configurar a chave do cliente com prefixo `VITE_`. Vite incorpora toda "
            "variável `VITE_*` no bundle público. Hoje a linha está comentada e vazia; não há chave real."
        ),
        "condition": (
            "Explorável apenas se a configuração Firebase for ativada e se um valor sensível for colocado "
            "em `VITE_*`. A API key Web do Firebase é pública por projeto, mas o service account nunca "
            "deve seguir esse caminho."
        ),
        "impact": (
            "Exposição de configuração no JavaScript entregue ao navegador e, no caso de service account, "
            "comprometimento administrativo do projeto Firebase."
        ),
        "fix": (
            "Manter `FIREBASE_SERVICE_ACCOUNT_JSON` apenas no BFF/servidor; documentar explicitamente que "
            "`VITE_*` é público; validar na inicialização do BFF que nenhum service account foi exposto."
        ),
        "issue": 1,
    },
    {
        "id": "F-03",
        "category": "Permissão definida no navegador",
        "severity": "Média",
        "files": [
            (
                "contracts/authorization-contracts.ts",
                "4-17",
                'export type Role = "VISITANTE" | "AGENTE" | "GESTOR" | "CURADOR" | "EDITOR" | '
                '"ADMIN" | "SUPER_ADMIN";\n'
                "export interface AuthContext { userId: string; firebaseUid: string; role: Role; "
                "organizationId?: string; territoryId?: string; }",
            ),
            (
                "src/app/App.tsx",
                "15-25",
                "<Routes>\n"
                "  <Route element={<AppShell />}>\n"
                '    <Route path="/" element={<DashboardPage />} />\n'
                '    <Route path="/agenda" element={<AgendaPage />} />\n'
                '    <Route path="/inscricoes" element={<ApplicationsPage />} />\n'
                "  </Route>\n"
                "</Routes>",
            ),
            (
                "src/app/providers/WorkspaceProvider.tsx",
                "190-304",
                "const addEvent = useCallback((input: EventInput) => { ... }, [notify]);\n"
                "const updateEvent = useCallback((id: string, input: EventInput) => { ... }, [notify]);\n"
                "const removeEvent = useCallback((id: string) => { ... }, [notify]);",
            ),
        ],
        "why": (
            "Os papéis existem apenas como tipos. Não há função de decisão, guarda de rota, middleware "
            "nem backend. Todas as rotas e todas as mutações (criar/editar/excluir evento, mover "
            "candidatura, salvar edital, adicionar vídeo) são executáveis por qualquer visitante da SPA."
        ),
        "condition": (
            "No estado atual o dano é limitado ao estado em memória da própria sessão. O risco torna-se "
            "alto no momento em que essas ações passarem a chamar um BFF sem autorização no servidor."
        ),
        "impact": (
            "Ausência de autorização executável; qualquer usuário da interface realiza ações consideradas "
            "privilegiadas, e um backend futuro não teria uma política para aplicar."
        ),
        "fix": (
            "Implementar autenticação real e RBAC/ABAC no servidor antes de qualquer persistência; "
            "proteger rotas sensíveis por papel e por posse do recurso; nunca confiar apenas no frontend."
        ),
        "issue": 2,
    },
    {
        "id": "F-04",
        "category": "Inputs sem tratamento (XSS)",
        "severity": "Informativa",
        "files": [
            (
                "index.html",
                "1-21",
                '<html lang="pt-BR" class="dark">\n'
                '  <head>\n'
                '    <meta charset="UTF-8" />\n'
                '    <meta name="viewport" content="width=device-width, initial-scale=1.0" />\n'
                '    <meta name="theme-color" content="#051321" />\n'
                "  </head>",
            ),
            (
                "vite.config.ts",
                "5-18",
                "export default defineConfig({\n"
                "  plugins: [react()],\n"
                "  server: { port: 5173, watch: { ignored: [...] } },\n"
                "});",
            ),
            (
                "package.json",
                "16-38",
                '"dependencies": { "react": "^18.3.1", "zod": "^4.6.7", ... };\n'
                "// nenhuma dependência de sanitização (dompurify, sanitize-html, rehype-sanitize)",
            ),
        ],
        "why": (
            "Não há meta CSP, headers de resposta com CSP e biblioteca de sanitização. Isso é uma lacuna "
            "de defesa em profundidade, não um XSS explorável no estado atual."
        ),
        "condition": (
            "Não explorável hoje: a busca por `innerHTML`, `dangerouslySetInnerHTML`, `eval`, "
            "`new Function`, `document.write`, `v-html` e `insertAdjacentHTML` em `src/` não encontrou "
            "sinks."
        ),
        "impact": (
            "Se conteúdo rico, markdown ou HTML de terceiros for introduzido, não haverá barreira de "
            "sanitização nem CSP para reduzir o impacto."
        ),
        "fix": (
            "Adicionar CSP rigorosa (sem `unsafe-inline` salvo nonce/hash), definir header no servidor de "
            "produção e escolher uma biblioteca de sanitização antes de aceitar HTML/markdown."
        ),
        "issue": 3,
    },
    {
        "id": "F-05",
        "category": "Inputs sem tratamento (XSS)",
        "severity": "Baixa",
        "files": [
            (
                "docs/design/prototype-dashboard-ios.html",
                "10, 24, 425, 443, 446-466",
                '<script src="https://cdn.tailwindcss.com"></script>\n'
                '<script src="https://unpkg.com/lucide@latest"></script>\n'
                '<div ... onclick="closeSheet()"></div>\n'
                "<script> ... function openSheet() { ... } </script>",
            ),
            (
                "docs/design/palco-jornada-cultural.html",
                "8, 20, 214-217",
                '<script src="https://cdn.tailwindcss.com"></script>\n'
                '<script src="https://unpkg.com/lucide@latest"></script>',
            ),
            (
                "docs/design/stitch/stitch_palco_fomento_platform/*/code.html",
                "5, 109-110",
                '<script src="https://cdn.tailwindcss.com?plugins=forms,container-queries"></script>\n'
                '<script src="https://unpkg.com/lucide@latest"></script>\n'
                "<script>document.addEventListener('DOMContentLoaded', ...)</script>",
            ),
        ],
        "why": (
            "Os protótipos carregam scripts de CDNs sem `integrity`/`crossorigin` e usam handlers inline. "
            "Há 8 arquivos HTML afetados (2 em docs/design e 6 em docs/design/stitch)."
        ),
        "condition": (
            "Não fazem parte do bundle `dist/`. São exploráveis somente se esses arquivos forem "
            "publicados como páginas ou servidos por um servidor estático."
        ),
        "impact": (
            "Superfície de supply-chain e de execução de script externo em páginas de documentação "
            "caso sejam expostas."
        ),
        "fix": (
            "Marcar os protótipos como `noindex`/não publicáveis, fixar versões com SRI ou vendorizar os "
            "assets; substituir handlers inline por `addEventListener`."
        ),
        "issue": 3,
    },
]

NA_CATEGORIES = [
    (
        "Banco sem tranca (isolamento de inquilino/dono)",
        "Não se aplica como falha de código: não há ORM, query, BFF, schema ou conexão da app com o "
        "PostgreSQL. O container `culturali-postgres` existe apenas em dev (ADR-0003:13-18; "
        "src/services/index.ts:1-2). Não há RLS, middleware de tenant ou filtro por user_id a "
        "auditar porque nenhuma consulta é executada pela aplicação.",
    ),
    (
        "IDOR",
        "Não se aplica: não existe nenhum handler de rota backend. As seis rotas em src/app/App.tsx:17-22 "
        "são componentes React, e os IDs em WorkspaceProvider.tsx:193-304 operam somente sobre arrays em "
        "memória da sessão, sem persistência e sem objeto remoto a ser buscado por ID.",
    ),
]


STRENGTHS = [
    (
        "Nenhum sink de XSS no app",
        "Busca em src/: nenhuma ocorrência de innerHTML, dangerouslySetInnerHTML, outerHTML, "
        "insertAdjacentHTML, document.write, eval, new Function ou v-html. As únicas ocorrências de "
        "dangerouslySetInnerHTML estão no bundle de terceiros React em dist/assets/index-GDUMvLl3.js.",
    ),
    (
        "URL do usuário tratada como texto e validada por whitelist",
        "src/modules/portfolio/schemas.ts:4-28 usa new URL, whitelist de hosts youtu.be / youtube.com / "
        "m.youtube.com e regex ^[\\w-]{11}$; PortfolioPage.tsx:175-176 coleta a URL e :195 a exibe como "
        "texto em <p>, nunca em href/src.",
    ),
    (
        "Nenhuma credencial real no bundle de produção",
        "Busca pelo padrão de credencial de dev (redacionado), `DATABASE_URL`, `AIza...`, `ghp_` e `sk-` em dist/ não "
        "encontrou correspondências. dist/index.html:16-17 referencia apenas o bundle local.",
    ),
    (
        "Arquivos .env protegidos pelo versionamento",
        ".gitignore:9-12 ignora `.env` e `.env.*` com exceção de `.env.example`. Não existe arquivo "
        "`.env` real no repositório.",
    ),
    (
        "Isenção explícita do estado operacional",
        "README.md:13-18 e docs/decisions/ADR-0002-autenticacao-firebase.md:3,26-28 registram que a app "
        "está em fase de fundação, Firebase está pendente e a identidade é mock demonstrativo; "
        "WorkspaceProvider.tsx:181-188 confirma que tudo vive em useState.",
    ),
    (
        "Validação de entrada com Zod nos formulários",
        "src/modules/agenda/schemas.ts:4-11, applications/schemas.ts:3-6 e portfolio/schemas.ts:30-43 "
        "definem limites e formatos antes de qualquer mutação local.",
    ),
]

RECOMMENDATIONS = [
    ("P1", "Remover a credencial de dev versionada de `.env.example`, ADR-0003 e initial-assessment; rotacionar a senha do container; adicionar secret scanning ao repositório. Mitigação parcial aplicada em 27/11/2026 no working tree; rotação e CI permanecem pendentes."),
    ("P1", "Antes de conectar qualquer BFF/banco, implementar autenticação e autorização no servidor: validar ID Token, derivar identidade e aplicar RBAC/ABAC em toda rota sensível."),
    ("P1", "Definir o mecanismo de isolamento (RLS ou filtro por tenant/user_id no BFF) e exigir posse do recurso em leitura, escrita, exportação e relatórios."),
    ("P2", "Não usar `VITE_*` para segredos; manter service account apenas no servidor e falhar na inicialização se defaults inseguros forem detectados."),
    ("P2", "Adicionar CSP e headers de segurança no servidor de produção; registrar política de sanitização antes de introduzir markdown/HTML rico."),
    ("P3", "Fixar versões e SRI dos CDNs dos protótipos ou vendorizar os assets; impedir publicação acidental de `docs/design/`."),
    ("P3", "Remover dependências não usadas (por exemplo @tanstack/react-query) para reduzir superfície; documentar o estado real no initial-assessment."),
]


def issue_text(number: int) -> str:
    issues = {
        1: """Título: [Segurança] Credencial de banco versionada e padrão de segredo no exemplo de ambiente

Labels sugeridas: `security`, `severidade/media`

Descrição do problema
A senha de desenvolvimento (valor redacionado neste relatório) estava presente em arquivos rastreados no HEAD auditado, inclusive no próprio ADR que orienta "não commitar; usar .env". O exemplo também abre espaço para uma chave Firebase com prefixo `VITE_`, que é incorporada ao bundle público se preenchida.

Por que é explorável
Qualquer pessoa com acesso ao repositório obtém a credencial do container local. Se o valor for reutilizado em outro ambiente ou copiado para um `.env` real sem rotação, o acesso ao banco deixa de ser restrito ao desenvolvedor.

Evidência
- `.env.example:2` -> `DATABASE_URL=postgresql://culturali:SENHA_REDACIONADA@localhost:5432/culturali`
- `docs/decisions/ADR-0003-persistencia-postgresql.md:15` -> "- Credenciais de dev: usuário `culturali`, senha `SENHA_REDACIONADA`, db `culturali` (NÃO são credenciais de produção; não commitar; usar `.env`)."
- `docs/engineering/initial-assessment.md:320` -> "... credenciais de dev (`culturali`/`SENHA_REDACIONADA`); não expor publicamente"
- `.env.example:5` -> `# VITE_FIREBASE_API_KEY=`
- `.env.example:8` -> `# FIREBASE_SERVICE_ACCOUNT_JSON=`
- `git log -STERMO_REDACIONADO` -> introdução no commit `aa684bb` (valor redacionado)

Impacto
Vazamento de credencial de dev e reforço de um default fraco; risco de exposição de configuração ou service account no bundle caso `VITE_*` seja usado para segredo.

Sugestão de correção
Substituir a URL por placeholder sem senha, rotacionar a senha do container, manter `.env` fora do repositório e documentar que variáveis `VITE_*` são públicas. Adicionar secret scanning no CI e validação de startup que rejeite defaults conhecidos.

Critérios de aceite
- [ ] Nenhuma ocorrência do valor da credencial de dev em arquivos rastreados (termo redacionado neste relatório).
- [ ] Senha do container rotacionada e `.env` real fora do Git.
- [ ] `.env.example` usa apenas placeholders sem valores reais.
- [ ] Documentação de Firebase deixa claro que service account nunca vai para `VITE_*`.
- [ ] Pipeline de CI falha na presença de padrões de segredo conhecidos.""",
        2: """Título: [Segurança] Ausência de autorização executável para ações privilegiadas

Labels sugeridas: `security`, `severidade/media`

Descrição do problema
Papéis estão declarados apenas como tipos TypeScript. Não há função de decisão, guarda de rota, middleware ou backend. Rotas e mutações de eventos, candidaturas, editais e portfólio estão disponíveis para qualquer visitante da SPA.

Por que é explorável
O frontend não esconde operações por papel e não existe servidor que valide privilégio. No estado atual o dano fica no estado em memória da sessão; quando um BFF for introduzido, as mesmas ações passariam a ser escritas reais sem verificação.

Evidência
- `contracts/authorization-contracts.ts:4-17` -> `export type Role = ...`; `AuthContext { userId; firebaseUid; role; organizationId?; territoryId? }`; `AccessDecision`
- `src/app/App.tsx:15-25` -> todas as rotas registradas sem `ProtectedRoute`
- `src/app/providers/WorkspaceProvider.tsx:190-304` -> `addEvent`, `updateEvent`, `removeEvent`, `moveApplication`, `addVideo` etc. sem checagem de papel
- `docs/decisions/ADR-0002-autenticacao-firebase.md:16` -> "RBAC + ABAC no backend, nunca apenas no frontend" (decisão ainda não implementada)

Impacto
Qualquer usuário executa ações privilegiadas na interface e não existe política de autorização reutilizável no backend.

Sugestão de correção
Implementar autenticação com validação de ID Token no BFF, derivar identidade interna, aplicar RBAC/ABAC em toda rota sensível e verificar posse do recurso por `organizationId`/tenant/`userId` antes de qualquer leitura ou escrita.

Critérios de aceite
- [ ] Toda rota sensível do BFF valida sessão e papel antes da operação.
- [ ] Nenhuma ação de escrita depende apenas de escondimento de UI.
- [ ] Testes automatizados cobrem negação por papel e por posse de recurso.
- [ ] Contrato de autorização é implementado por código executável, não apenas por tipos.""",
        3: """Título: [Segurança] Endurecimento ausente: CSP, sanitização e CDNs sem integridade

Labels sugeridas: `security`, `severidade/baixa`

Descrição do problema
Não há Content-Security-Policy, biblioteca de sanitização nem SRI nos scripts externos dos protótipos HTML. Não existe XSS explorável hoje, mas há falta de defesa em profundidade para conteúdo futuro.

Por que é explorável
Os protótipos em `docs/design/` carregam scripts de CDN sem `integrity`/`crossorigin` e usam handlers inline. Se esses arquivos forem publicados, um CDN comprometido ou redirecionado poderia executar código no navegador. A app principal não inclui esses arquivos no bundle.

Evidência
- `index.html:1-21` -> nenhum `meta http-equiv="Content-Security-Policy"`
- `vite.config.ts:5-18` -> nenhum header de resposta configurado
- `package.json:16-38` -> nenhuma dependência de sanitização
- `docs/design/prototype-dashboard-ios.html:10,24` -> `<script src="https://cdn.tailwindcss.com"></script>` e `<script src="https://unpkg.com/lucide@latest"></script>`
- `docs/design/prototype-dashboard-ios.html:425,443` -> `onclick="closeSheet()"`
- `docs/design/stitch/.../code.html:5,109-110` -> mesmos CDNs sem SRI em 6 arquivos

Impacto
Superfície de supply-chain em páginas de documentação e ausência de barreira contra XSS caso HTML/markdown de terceiros seja introduzido na aplicação.

Sugestão de correção
Adicionar CSP no servidor de produção, evitar `unsafe-inline`, definir política de sanitização antes de aceitar conteúdo rico e fixar CDNs com SRI ou vendorizar os assets dos protótipos.

Critérios de aceite
- [ ] Resposta HTTP da aplicação contém CSP e headers de segurança básicos.
- [ ] Nenhum script externo sem versão fixa e SRI em documentação publicável.
- [ ] Handlers inline dos protótipos substituídos por `addEventListener`.
- [ ] Biblioteca de sanitização escolhida e aplicada antes do primeiro campo de markdown/HTML.""",
    }
    return issues[number]


def wrap_issue(text: str, width: int = 104) -> str:
    out: list[str] = []
    for line in text.splitlines():
        if not line.strip():
            out.append("")
            continue
        indent = len(line) - len(line.lstrip(" "))
        wrapped = textwrap.wrap(
            line,
            width=width,
            initial_indent=" " * indent,
            subsequent_indent=" " * (indent + 2),
            break_long_words=True,
            break_on_hyphens=False,
        )
        out.extend(wrapped or [""])
    return "\n".join(out)


def make_donut() -> BytesIO:
    values = [
        sum(1 for f in FINDINGS if f["severity"] == sev) for sev in SEV_ORDER
    ]
    palette = [CRIT, ALTA, MEDIA, BAIXA, INFO]
    fig, ax = plt.subplots(figsize=(6.2, 3.5), dpi=190)
    wedges, _ = ax.pie(
        values,
        colors=palette,
        startangle=90,
        counterclock=False,
        wedgeprops={"width": 0.42, "edgecolor": "white", "linewidth": 1.2},
    )
    ax.text(0, 0, f"{sum(values)}\nachados", ha="center", va="center", fontsize=12, fontweight="bold", color="#0E1B2B")
    labels = [f"{sev}: {value}" for sev, value in zip(SEV_ORDER, values)]
    ax.legend(wedges, labels, loc="center left", bbox_to_anchor=(0.98, 0.5), frameon=False, fontsize=9)
    ax.set_aspect("equal")
    fig.subplots_adjust(left=0.02, right=0.62, top=0.95, bottom=0.05)
    buf = BytesIO()
    fig.savefig(buf, format="png", dpi=190, facecolor="white")
    plt.close(fig)
    buf.seek(0)
    return buf


def make_bar() -> BytesIO:
    cats = [
        "Banco sem tranca",
        "Permissao no navegador",
        "IDOR",
        "Chaves expostas",
        "Inputs sem tratamento",
    ]
    vals = [0, 1, 0, 2, 2]
    bar_colors = ["#0E1B2B", "#C9A65B", "#0E1B2B", "#C9A65B", "#33D8EE"]
    fig, ax = plt.subplots(figsize=(8.4, 3.2), dpi=190)
    ypos = range(len(cats))
    ax.barh(list(ypos), vals, color=bar_colors, height=0.58)
    ax.set_yticks(list(ypos))
    ax.set_yticklabels(cats, fontsize=9)
    ax.invert_yaxis()
    ax.set_xlim(0, max(vals) + 0.8)
    ax.set_xticks(range(0, max(vals) + 1))
    ax.grid(axis="x", color="#E2E8F0", linewidth=0.8)
    ax.set_axisbelow(True)
    for spine in ax.spines.values():
        spine.set_visible(False)
    for i, v in enumerate(vals):
        ax.text(v + 0.08, i, str(v), va="center", fontsize=9, color="#0E1B2B")
    fig.subplots_adjust(left=0.31, right=0.96, top=0.93, bottom=0.12)
    buf = BytesIO()
    fig.savefig(buf, format="png", dpi=190, facecolor="white")
    plt.close(fig)
    buf.seek(0)
    return buf


styles = getSampleStyleSheet()
S = {
    "title": ParagraphStyle("title", parent=styles["Heading1"], fontName="Helvetica-Bold", fontSize=17, leading=21, textColor=NAVY, spaceAfter=8),
    "h2": ParagraphStyle("h2", parent=styles["Heading2"], fontName="Helvetica-Bold", fontSize=12.5, leading=16, textColor=NAVY, spaceBefore=10, spaceAfter=5),
    "h3": ParagraphStyle("h3", parent=styles["Heading3"], fontName="Helvetica-Bold", fontSize=10.5, leading=14, textColor=NAVY, spaceBefore=7, spaceAfter=3),
    "body": ParagraphStyle("body", parent=styles["BodyText"], fontName="Helvetica", fontSize=9.2, leading=13.2, textColor=INK, spaceAfter=5, alignment=TA_LEFT),
    "small": ParagraphStyle("small", parent=styles["BodyText"], fontName="Helvetica", fontSize=8.1, leading=11, textColor=MUTED, spaceAfter=3),
    "cell": ParagraphStyle("cell", parent=styles["BodyText"], fontName="Helvetica", fontSize=8.1, leading=10.8, textColor=INK, spaceAfter=0),
    "cellhead": ParagraphStyle("cellhead", parent=styles["BodyText"], fontName="Helvetica-Bold", fontSize=8.3, leading=10.5, textColor=colors.white, spaceAfter=0),
    "code": ParagraphStyle("code", parent=styles["BodyText"], fontName="Courier", fontSize=7.2, leading=9.2, textColor=INK, backColor=colors.HexColor("#F1F5F9"), borderPadding=4, spaceAfter=4),
    "chip": ParagraphStyle("chip", parent=styles["BodyText"], fontName="Helvetica-Bold", fontSize=7.4, leading=9, textColor=colors.white, alignment=TA_CENTER, spaceAfter=0),
    "issue": ParagraphStyle("issue", parent=styles["BodyText"], fontName="Courier", fontSize=7.0, leading=8.7, textColor=INK, spaceAfter=0),
    "bullet": ParagraphStyle("bullet", parent=styles["BodyText"], fontName="Helvetica", fontSize=9, leading=12.5, textColor=INK, leftIndent=12, bulletIndent=2, spaceAfter=3),
}


def p(text: str, style: str = "body") -> Paragraph:
    return Paragraph(text, S[style])


def code_para(text: str) -> Paragraph:
    return Paragraph(escape(text).replace("\n", "<br/>"), S["code"])


def chip(severity: str) -> Table:
    t = Table([[Paragraph(severity.upper(), S["chip"])]], colWidths=[2.05 * cm], rowHeights=[0.52 * cm])
    t.setStyle(TableStyle([
        ("BACKGROUND", (0, 0), (-1, -1), colors.HexColor(SEV_HEX[severity])),
        ("VALIGN", (0, 0), (-1, -1), "MIDDLE"),
        ("LEFTPADDING", (0, 0), (-1, -1), 2),
        ("RIGHTPADDING", (0, 0), (-1, -1), 2),
        ("TOPPADDING", (0, 0), (-1, -1), 1),
        ("BOTTOMPADDING", (0, 0), (-1, -1), 1),
    ]))
    return t


def std_table(data, widths, header=True):
    t = Table(data, colWidths=widths, repeatRows=1 if header else 0, hAlign="LEFT")
    style = [
        ("GRID", (0, 0), (-1, -1), 0.4, BORDER),
        ("VALIGN", (0, 0), (-1, -1), "TOP"),
        ("LEFTPADDING", (0, 0), (-1, -1), 5),
        ("RIGHTPADDING", (0, 0), (-1, -1), 5),
        ("TOPPADDING", (0, 0), (-1, -1), 4),
        ("BOTTOMPADDING", (0, 0), (-1, -1), 4),
        ("ROWBACKGROUNDS", (0, 1), (-1, -1), [colors.white, colors.HexColor("#F8FAFC")]),
    ]
    if header:
        style.extend([
            ("BACKGROUND", (0, 0), (-1, 0), NAVY),
            ("TEXTCOLOR", (0, 0), (-1, 0), colors.white),
        ])
    t.setStyle(TableStyle(style))
    return t


def draw_cover(c, doc):
    c.saveState()
    c.setFillColor(NAVY_DARK)
    c.rect(0, 0, PAGE_W, PAGE_H, fill=1, stroke=0)
    c.setFillColor(GOLD)
    c.rect(0, PAGE_H - 0.45 * cm, PAGE_W, 0.45 * cm, fill=1, stroke=0)
    c.rect(MARGIN, PAGE_H - 5.4 * cm, 4.6 * cm, 0.12 * cm, fill=1, stroke=0)

    c.setFillColor(CYAN)
    c.setFont("Helvetica-Bold", 9)
    c.drawString(MARGIN, PAGE_H - 3.3 * cm, "AUDITORIA DE SEGURANÇA - CÓDIGO E CONFIGURAÇÃO")

    c.setFillColor(colors.white)
    c.setFont("Helvetica-Bold", 23)
    y = PAGE_H - 6.4 * cm
    for line in simpleSplit("Relatório de Auditoria de Segurança", "Helvetica-Bold", 23, CONTENT_W):
        c.drawString(MARGIN, y, line)
        y -= 1.0 * cm

    c.setFillColor(GOLD)
    c.setFont("Helvetica-Bold", 14)
    c.drawString(MARGIN, y - 0.2 * cm, PROJECT)

    c.setFillColor(colors.HexColor("#CBD5E1"))
    c.setFont("Helvetica", 10)
    meta_y = y - 2.0 * cm
    c.drawString(MARGIN, meta_y, f"Data: {AUDIT_DATE}")
    c.drawString(MARGIN, meta_y - 0.65 * cm, "Escopo: E:\\GITHUB\\Culturali (frontend SPA, contratos, docs e configuração)")
    c.drawString(MARGIN, meta_y - 1.30 * cm, "Branch: main | HEAD auditado: 2f730b7 | push: não autorizado")

    note = (
        "Nota metodológica: a stack detectada é React 18 + TypeScript + Vite + Tailwind, sem backend, "
        "sem ORM e sem auth implementada. As cinco categorias solicitadas foram mapeadas para os "
        "equivalentes locais: RLS/tenant e IDOR são inexistentes por ausência de API; permissão no "
        "navegador virou ausência de autorização executável; chaves expostas cobrem arquivos de ambiente, "
        "docs, histórico Git e bundle; XSS cobre sinks, URLs controladas pelo usuário, CSP e protótipos HTML."
    )
    c.setFillColor(colors.HexColor("#E2E8F0"))
    c.setFont("Helvetica", 8.6)
    ny = meta_y - 2.7 * cm
    for line in simpleSplit(note, "Helvetica", 8.6, CONTENT_W):
        c.drawString(MARGIN, ny, line)
        ny -= 0.48 * cm

    c.setStrokeColor(colors.HexColor("#334155"))
    c.line(MARGIN, 2.0 * cm, PAGE_W - MARGIN, 2.0 * cm)
    c.setFillColor(MUTED)
    c.setFont("Helvetica", 8)
    c.drawString(MARGIN, 1.4 * cm, "Documento gerado por docs/security-audit/gerar_relatorio.py")
    c.drawRightString(PAGE_W - MARGIN, 1.4 * cm, "pt-BR")
    c.restoreState()


def draw_body(c, doc):
    c.saveState()
    c.setFillColor(LIGHT)
    c.rect(0, PAGE_H - 1.05 * cm, PAGE_W, 1.05 * cm, fill=1, stroke=0)
    c.setFillColor(NAVY)
    c.setFont("Helvetica-Bold", 7.8)
    c.drawString(MARGIN, PAGE_H - 0.68 * cm, "Relatório de Auditoria de Segurança - CULTURALI Palco & Fomento")
    c.setFont("Helvetica", 7.8)
    c.drawRightString(PAGE_W - MARGIN, PAGE_H - 0.68 * cm, f"pt-BR | {AUDIT_DATE}")

    c.setStrokeColor(BORDER)
    c.line(MARGIN, 1.25 * cm, PAGE_W - MARGIN, 1.25 * cm)
    c.setFillColor(MUTED)
    c.setFont("Helvetica", 7.8)
    c.drawString(MARGIN, 0.82 * cm, "Escopo: repositório E:\\GITHUB\\Culturali")
    c.drawRightString(PAGE_W - MARGIN, 0.82 * cm, f"Página {doc.page}")
    c.restoreState()


def build_story() -> list:
    story = [Spacer(1, 1), NextPageTemplate("Body"), PageBreak()]

    story.append(p("1. Escopo e metodologia", "title"))
    story.append(p(
        "Auditoria estática do repositório <b>E:\\GITHUB\\Culturali</b>, branch <b>main</b>, HEAD "
        "<b>2f730b7</b>, realizada em <b>26/11/2026</b> e reemitida em <b>27/11/2026</b> com o valor da "
        "credencial de desenvolvimento redacionado e o registro das mitigações aplicadas no working tree. "
        "Foram inspecionados código-fonte, contratos, documentação, configuração do Vite, histórico Git e "
        "bundle gerado em <b>dist/</b>. Nenhuma alteração funcional foi feita na aplicação como parte da "
        "auditoria; apenas este diretório de relatório foi criado."
    ))
    mapping = [
        [p("Categoria solicitada", "cellhead"), p("Equivalente na stack detectada", "cellhead"), p("Resultado", "cellhead")],
        [p("1. Banco sem tranca", "cell"), p("RLS / tenant / filtro por user_id em BFF", "cell"), p("Não se aplica: sem banco conectado ou query", "cell")],
        [p("2. Permissão no navegador", "cell"), p("Gate de papel no frontend x validação no servidor", "cell"), p("Sem gates e sem servidor; F-03", "cell")],
        [p("3. IDOR", "cell"), p("Handlers por ID com verificacao de posse", "cell"), p("Nao se aplica: zero handlers backend", "cell")],
        [p("4. Chaves expostas", "cell"), p("Env, docs, Git, bundle e defaults inseguros", "cell"), p("F-01 e F-02", "cell")],
        [p("5. Inputs sem tratamento", "cell"), p("Sinks XSS, URL do usuario, CSP, HTML de prototipo", "cell"), p("F-04 e F-05", "cell")],
    ]
    story.append(std_table(mapping, [4.3 * cm, 6.2 * cm, 6.5 * cm]))
    story.append(Spacer(1, 6))
    story.append(p(
        "<b>Regra de evidência:</b> apenas achados confirmados no código real foram classificados. "
        "Categorias sem superfície executável foram marcadas como não aplicáveis. Condições de "
        "explorabilidade estão explicitadas para não transformar plano arquitetural em falha atual."
    ))

    story.append(p("2. Resumo executivo", "title"))
    counts = {sev: sum(1 for f in FINDINGS if f["severity"] == sev) for sev in SEV_ORDER}
    summary = [[p("Severidade", "cellhead"), p("Quantidade", "cellhead")]]
    for sev in SEV_ORDER:
        summary.append([
            Paragraph(f'<font color="{SEV_HEX[sev]}"><b>{sev}</b></font>', S["cell"]),
            p(str(counts[sev]), "cell"),
        ])
    summary.append([p("<b>Total</b>", "cell"), p(f"<b>{len(FINDINGS)}</b>", "cell")])
    story.append(std_table(summary, [5.0 * cm, 3.0 * cm]))

    CHART_DIR.mkdir(parents=True, exist_ok=True)
    donut = make_donut()
    donut_path = CHART_DIR / "rosca-severidade.png"
    donut_path.write_bytes(donut.getvalue())
    story.append(Spacer(1, 8))
    story.append(Image(str(donut_path), width=10.6 * cm, height=6.0 * cm, hAlign="CENTER"))
    story.append(p("Figura 1 - Distribuição dos achados por severidade.", "small"))

    bar = make_bar()
    bar_path = CHART_DIR / "barras-categoria.png"
    bar_path.write_bytes(bar.getvalue())
    story.append(Spacer(1, 4))
    story.append(Image(str(bar_path), width=15.6 * cm, height=5.9 * cm, hAlign="CENTER"))
    story.append(p("Figura 2 - Achados por categoria da auditoria.", "small"))
    story.append(p(
        "<b>Leitura:</b> não há achados críticos ou altos. Os dois riscos médios são a credencial de "
        "desenvolvimento versionada (F-01) e a ausência de autorização executável (F-03). As categorias "
        "banco sem tranca e IDOR não possuem superfície auditável neste repositório."
    ))

    story.append(PageBreak())
    story.append(p("3. Pontos fortes e pontos fracos", "title"))
    story.append(p("3.1 Pontos fortes (com evidência)", "h2"))
    for title, evidence in STRENGTHS:
        story.append(Paragraph(f"<b>{escape(title)}.</b> {escape(evidence)}", S["bullet"], bulletText="-"))
    story.append(p("3.2 Pontos fracos (riscos centrais)", "h2"))
    for text in [
        "Credencial real de desenvolvimento versionada em três arquivos rastreados (F-01).",
        "Nenhuma autorização executável: papéis são apenas tipos e todas as ações estão na SPA (F-03).",
        "Ausência de CSP e de política de sanitização antes de conteúdo rico (F-04).",
        "Protótipos HTML com CDNs sem SRI e handlers inline caso publicados (F-05).",
    ]:
        story.append(Paragraph(escape(text), S["bullet"], bulletText="-"))

    story.append(p("4. Achados detalhados por categoria", "title"))
    for idx, cat in enumerate([
        "Banco sem tranca (isolamento de inquilino/dono)",
        "Permissão definida no navegador",
        "IDOR",
        "Chaves expostas (hardcode)",
        "Inputs sem tratamento (XSS)",
    ], start=1):
        story.append(p(f"4.{idx} {cat}", "h2"))
        na = next((n for n in NA_CATEGORIES if n[0] == cat), None)
        if na:
            story.append(p(f"<b>NÃO SE APLICA.</b> {escape(na[1])}"))
            continue
        cat_findings = [f for f in FINDINGS if f["category"] == cat]
        rows = [[p("Severidade", "cellhead"), p("Arquivo:linha", "cellhead"), p("Descrição", "cellhead")]]
        for f in cat_findings:
            files_br = "<br/>".join(f"{escape(path)}:{escape(line)}" for path, line, _ in f["files"])
            rows.append([
                chip(f["severity"]),
                p(files_br, "cell"),
                p(f"<b>{f['id']}</b> - {escape(f['why'])}", "cell"),
            ])
        story.append(std_table(rows, [2.2 * cm, 5.1 * cm, 9.7 * cm]))

        for f in cat_findings:
            story.append(p(f"{f['id']} - detalhamento", "h3"))
            story.append(p(f"<b>Condicao de explorabilidade:</b> {escape(f['condition'])}", "small"))
            story.append(p(f"<b>Impacto:</b> {escape(f['impact'])}", "small"))
            for path, line, snippet in f["files"]:
                story.append(p(f"<b>{escape(path)}:{escape(line)}</b>", "small"))
                story.append(code_para(snippet))
            story.append(p(f"<b>Correção sugerida:</b> {escape(f['fix'])}", "small"))

    story.append(PageBreak())
    story.append(p("5. Recomendações priorizadas", "title"))
    rec_rows = [[p("Prioridade", "cellhead"), p("Ação", "cellhead")]]
    for prio, action in RECOMMENDATIONS:
        rec_rows.append([p(f"<b>{prio}</b>", "cell"), p(escape(action), "cell")])
    story.append(std_table(rec_rows, [2.4 * cm, 14.6 * cm]))
    story.append(Spacer(1, 8))
    story.append(p(
        "Sequencia sugerida: P1 antes de qualquer integracao com Firebase ou PostgreSQL; P2 antes da "
        "primeira versão com conteúdo rico ou credenciais reais; P3 como endurecimento e higiene."
    ))

    story.append(p("6. Issues para o GitHub", "title"))
    story.append(p(
        "Issues prontas para copiar e colar. Achados relacionados foram agrupados para evitar spam: "
        "Issue 1 reune F-01/F-02, Issue 2 cobre F-03 e Issue 3 reune F-04/F-05."
    ))
    for number in (1, 2, 3):
        story.append(p(f"--- ISSUE {number} ---", "h3"))
        story.append(XPreformatted(wrap_issue(issue_text(number)), S["issue"]))
        story.append(p(f"--- FIM ISSUE {number} ---", "h3"))
        if number != 3:
            story.append(Spacer(1, 10))

    return story


def main() -> None:
    OUT_DIR.mkdir(parents=True, exist_ok=True)
    VERIFY_DIR.mkdir(parents=True, exist_ok=True)
    doc = BaseDocTemplate(
        str(OUT_PDF),
        pagesize=A4,
        leftMargin=MARGIN,
        rightMargin=MARGIN,
        topMargin=1.55 * cm,
        bottomMargin=1.55 * cm,
        title="Relatório de Auditoria de Segurança - CULTURALI Palco & Fomento",
        author="Auditoria estatica autonoma",
        subject="Auditoria de seguranca em pt-BR",
    )
    cover_frame = Frame(MARGIN, MARGIN, CONTENT_W, PAGE_H - 2 * MARGIN, id="cover", leftPadding=0, rightPadding=0, topPadding=0, bottomPadding=0)
    body_frame = Frame(MARGIN, 1.45 * cm, CONTENT_W, PAGE_H - 3.0 * cm, id="body", leftPadding=0, rightPadding=0, topPadding=0, bottomPadding=0)
    doc.addPageTemplates([
        PageTemplate(id="Cover", frames=[cover_frame], onPage=draw_cover),
        PageTemplate(id="Body", frames=[body_frame], onPage=draw_body),
    ])
    doc.build(build_story())

    reader = PdfReader(str(OUT_PDF))
    pages = len(reader.pages)
    pdf = pdfium.PdfDocument(str(OUT_PDF))
    for i in range(len(pdf)):
        bitmap = pdf[i].render(scale=1.4)
        bitmap.to_pil().save(VERIFY_DIR / f"pagina-{i + 1:02d}.png")
    print(f"PDF: {OUT_PDF}")
    print(f"Páginas: {pages}")
    print(f"Graficos: {CHART_DIR}")
    print(f"Rasterizacao: {VERIFY_DIR}")


if __name__ == "__main__":
    main()
