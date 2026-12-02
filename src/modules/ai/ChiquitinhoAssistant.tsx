import { useEffect, useRef, useState } from 'react';
import {
  AlertTriangle,
  Download,
  FileText,
  Image as ImageIcon,
  Paperclip,
  Send,
  ShieldCheck,
  Trash2,
  X,
} from 'lucide-react';
import { BottomSheet } from '@/components/ui/BottomSheet';
import { media } from '@/lib/media';
import type { ChatMessage } from '@contracts/ai-contracts';
import { useDemoAuth } from '@/app/demo-auth';
import { AUDIT_ACTIONS, recordAudit } from '@/modules/security/audit';
import { CHIQUITINHO_AGENT, DEMO_NOTICE, QUICK_SUGGESTIONS } from './agent';
import { downloadAnalysisPdf } from './analysis-pdf';
import { createDemoAnalysis, createDocumentDemoAnalysis, formatDemoMessage } from './demo';
import {
  listTemporaryDocuments,
  purgeExpiredDocuments,
  saveTemporaryDocument,
} from './temporary-repository';
import {
  createDocumentMetadata,
  formatExpiry,
  formatFileSize,
  UPLOAD_ACCEPT_ATTRIBUTE,
  UPLOAD_RETENTION_DAYS,
  validateUploadCandidate,
  type DocumentMetadata,
} from './uploads';

interface ChiquitinhoAssistantProps {
  open: boolean;
  onOpen: () => void;
  onClose: () => void;
}

interface ChatEntry extends ChatMessage {
  attachments?: DocumentMetadata[];
}

interface PendingDocument {
  file: File;
  metadata: DocumentMetadata;
}

export function ChiquitinhoAssistant({ open, onOpen, onClose }: ChiquitinhoAssistantProps) {
  const { session } = useDemoAuth();
  const [messages, setMessages] = useState<ChatEntry[]>([]);
  const [input, setInput] = useState('');
  const [pending, setPending] = useState<PendingDocument[]>([]);
  const [uploadErrors, setUploadErrors] = useState<string[]>([]);
  const [uploading, setUploading] = useState(false);
  const [dragActive, setDragActive] = useState(false);
  const [repositoryCount, setRepositoryCount] = useState(0);
  const [pdfNotice, setPdfNotice] = useState<string | null>(null);
  const counter = useRef(0);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const auditActor = session
    ? { name: session.user.name, email: session.user.email, role: session.user.role }
    : { name: 'Visitante não identificado', email: 'anonimo@local', role: 'VISITANTE' as const };

  useEffect(() => {
    let cancelled = false;
    async function loadRepository() {
      try {
        await purgeExpiredDocuments();
        const documents = await listTemporaryDocuments();
        if (!cancelled) setRepositoryCount(documents.length);
      } catch {
        if (!cancelled) setRepositoryCount(0);
      }
    }
    void loadRepository();
    return () => {
      cancelled = true;
    };
  }, []);

  function addFiles(files: FileList | File[] | null) {
    const list = files ? Array.from(files) : [];
    if (list.length === 0) return;

    const errors: string[] = [];
    const accepted: PendingDocument[] = [];
    for (const file of list) {
      const validation = validateUploadCandidate({ name: file.name, size: file.size, type: file.type });
      if (!validation.ok) {
        errors.push(`${file.name || 'Arquivo'}: ${validation.message}`);
        continue;
      }
      const duplicate =
        pending.some(
          (item) => item.metadata.name === file.name && item.metadata.size === file.size,
        ) ||
        accepted.some(
          (item) => item.metadata.name === file.name && item.metadata.size === file.size,
        );
      if (duplicate) {
        errors.push(`${file.name}: este arquivo já está na lista.`);
        continue;
      }
      accepted.push({ file, metadata: createDocumentMetadata(file, validation) });
    }

    if (accepted.length > 0) setPending((current) => [...current, ...accepted]);
    setUploadErrors(errors);
  }

  function removePending(id: string) {
    setPending((current) => current.filter((item) => item.metadata.id !== id));
    setUploadErrors([]);
  }

  async function submit(prompt: string) {
    const text = prompt.trim();
    if ((!text && pending.length === 0) || uploading) return;

    setUploading(true);
    setUploadErrors([]);

    try {
      if (pending.length > 0) {
        for (const item of pending) {
          await saveTemporaryDocument(item.file, item.metadata);
        }
        const repository = await listTemporaryDocuments();
        setRepositoryCount(repository.length);
        for (const item of pending) {
          void recordAudit({
            action: AUDIT_ACTIONS.DOCUMENT_UPLOAD,
            actor: auditActor,
            summary: `Documento anexado ao repositório temporário local: ${item.metadata.name}.`,
            resource: '/app/atendimento/chiquitinho',
            reason: 'Anexo de documento para análise demonstrativa no atendimento Chiquitinho.',
            metadata: {
              documentId: item.metadata.id,
              kind: item.metadata.kind,
              mime: item.metadata.mime,
              sizeBytes: item.metadata.size,
              expiresAt: item.metadata.expiresAt,
            },
          }).catch(() => undefined);
        }
      }
    } catch {
      setUploadErrors([
        'Não foi possível gravar os documentos no repositório temporário local. Verifique o espaço do navegador e tente novamente.',
      ]);
      setUploading(false);
      return;
    }

    counter.current += 1;
    const now = new Date().toISOString();
    const attachments = pending.map((item) => item.metadata);
    const analysis = attachments.length
      ? createDocumentDemoAnalysis(attachments.map((document) => ({ name: document.name, kind: document.kind })))
      : createDemoAnalysis(text);
    const userMessage: ChatEntry = {
      id: `user-${counter.current}-${now}`,
      role: 'user',
      text: text || 'Analise os documentos anexados.',
      state: 'LISTENING',
      sources: [],
      demo: false,
      createdAt: now,
      ...(attachments.length > 0 ? { attachments } : {}),
    };
    const assistantMessage: ChatEntry = {
      id: `assistant-${counter.current}-${now}`,
      role: 'assistant',
      text: formatDemoMessage(analysis),
      state: 'SUGGESTING',
      sources: analysis.evidence_references,
      demo: true,
      createdAt: now,
    };

    setMessages((previous) => [...previous, userMessage, assistantMessage]);
    setInput('');
    setPending([]);
    setPdfNotice(null);
    setUploading(false);
  }

  async function exportPdf() {
    if (messages.length === 0) return;
    setPdfNotice(null);
    try {
      await downloadAnalysisPdf({
        title: 'Análise do atendimento Chiquitinho',
        generatedAt: new Date().toISOString(),
        messages: messages.map((message) => ({
          role: message.role,
          text: message.text,
          createdAt: message.createdAt,
          ...(message.attachments ? { attachments: message.attachments } : {}),
        })),
      });
      setPdfNotice('PDF demonstrativo gerado com carimbo “Produzido por culturali.org”.');
      void recordAudit({
        action: AUDIT_ACTIONS.ANALYSIS_EXPORT,
        actor: auditActor,
        summary: 'PDF demonstrativo da análise do atendimento Chiquitinho exportado.',
        resource: '/app/atendimento/chiquitinho',
        metadata: {
          messageCount: messages.length,
          hasAttachments: messages.some((message) => (message.attachments?.length ?? 0) > 0),
        },
      }).catch(() => undefined);
    } catch {
      setPdfNotice('Não foi possível gerar o PDF neste navegador.');
    }
  }

  const conversation = (
    <div className="flex flex-col h-full min-h-0 gap-md">
      <div className="flex items-center gap-sm border-b border-ivory/10 pb-md">
        <span className="relative shrink-0">
          <img
            src={media.chiquitinho}
            alt="Avatar do Chiquitinho"
            className="h-11 w-11 rounded-full object-cover border border-cyan/40 shadow-lg"
          />
          <span
            className="absolute bottom-0 right-0 h-3 w-3 rounded-full border-2 border-midnight bg-gold-light"
            aria-hidden="true"
          />
        </span>
        <div className="min-w-0">
          <p className="font-label text-label-md text-ivory">{CHIQUITINHO_AGENT.name}</p>
          <p className="text-[11px] text-secondary-text truncate">Atendimento cultural · demonstração local</p>
        </div>
        <span className="ml-auto shrink-0 rounded-pill border border-gold/30 bg-gold/10 px-2 py-1 text-[10px] font-semibold text-gold-light">
          DEMO
        </span>
      </div>

      <div className="flex-1 min-h-0 overflow-y-auto no-scrollbar flex flex-col gap-sm" aria-live="polite">
        {messages.length === 0 ? (
          <div className="flex flex-col gap-sm">
            <p className="font-body text-label-sm text-ivory/90 text-pretty">
              Olá! Sou o atendimento cultural do Culturali. Posso orientar sua dúvida, receber documentos para
              análise demonstrativa e gerar um PDF de registro. Ainda não há modelo de IA conectado.
            </p>
            <ul className="flex flex-wrap gap-xs">
              {QUICK_SUGGESTIONS.map((suggestion) => (
                <li key={suggestion}>
                  <button
                    type="button"
                    onClick={() => void submit(suggestion)}
                    className="rounded-pill border border-cyan/30 bg-cyan/10 px-sm py-1 text-[11px] text-ivory tap"
                  >
                    {suggestion}
                  </button>
                </li>
              ))}
            </ul>
            <p className="rounded-md border border-gold/20 bg-gold/[0.06] px-sm py-1 text-[10px] text-gold-light">
              Anexe JPG, PNG ou PDF de até 10 MB. Os documentos ficam em repositório temporário local por 10 dias.
            </p>
          </div>
        ) : (
          messages.map((message) => (
            <div
              key={message.id}
              className={`max-w-[90%] rounded-card border px-sm py-sm text-sm whitespace-pre-line ${
                message.role === 'user'
                  ? 'self-end bg-cyan/10 border-cyan/30 text-ivory'
                  : 'self-start bg-dark-blue-surface/80 border-ivory/10 text-ivory/90'
              }`}
            >
              {message.text}
              {message.attachments && message.attachments.length > 0 ? (
                <ul className="mt-xs flex flex-col gap-1 border-t border-ivory/10 pt-xs">
                  {message.attachments.map((document) => (
                    <li key={document.id} className="flex items-center gap-xs text-[10px] text-secondary-text">
                      {document.kind === 'pdf' ? (
                        <FileText size={12} className="shrink-0" aria-hidden="true" />
                      ) : (
                        <ImageIcon size={12} className="shrink-0" aria-hidden="true" />
                      )}
                      <span className="min-w-0 flex-1 truncate" title={document.name}>
                        {document.name}
                      </span>
                      <span className="shrink-0">{formatFileSize(document.size)}</span>
                    </li>
                  ))}
                  <li className="text-[9px] text-gold-light/80">
                    Repositório temporário até {formatExpiry(message.attachments[0].expiresAt)}
                  </li>
                </ul>
              ) : null}
              {message.role === 'assistant' ? (
                <div className="mt-sm flex flex-col gap-xs border-t border-ivory/10 pt-xs">
                  <p className="flex items-start gap-xs text-[10px] text-gold-light">
                    <AlertTriangle size={12} className="mt-0.5 shrink-0" aria-hidden="true" />
                    Análise preliminar automatizada — decisão humana necessária.
                  </p>
                  {message.sources.map((source) => (
                    <p key={source.id} className="text-[10px] text-secondary-text">
                      Fonte: {source.label}
                    </p>
                  ))}
                </div>
              ) : null}
            </div>
          ))
        )}
      </div>

      <form
        onSubmit={(event) => {
          event.preventDefault();
          void submit(input);
        }}
        className="border-t border-ivory/10 pt-md flex flex-col gap-xs"
      >
        <div className="rounded-md border border-ivory/10 bg-dark-blue-surface/60 p-sm flex flex-col gap-xs">
          <div className="flex items-center gap-xs">
            <ShieldCheck size={13} className="text-gold-light" aria-hidden="true" />
            <p className="font-label text-[10px] font-semibold text-ivory">Documentos para análise</p>
            <span className="ml-auto text-[9px] text-muted">
              {repositoryCount > 0 ? `${repositoryCount} no repositório` : 'repositório vazio'}
            </span>
          </div>

          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            onDragEnter={(event) => {
              event.preventDefault();
              setDragActive(true);
            }}
            onDragOver={(event) => {
              event.preventDefault();
              setDragActive(true);
            }}
            onDragLeave={() => setDragActive(false)}
            onDrop={(event) => {
              event.preventDefault();
              setDragActive(false);
              addFiles(event.dataTransfer.files);
            }}
            className={`flex w-full items-center gap-sm rounded-sm border border-dashed px-sm py-2 text-left transition ${
              dragActive
                ? 'border-gold/70 bg-gold/10'
                : 'border-ivory/20 bg-midnight/40 hover:border-gold/40'
            }`}
            title="Anexar JPG, PNG ou PDF de até 10 MB"
          >
            <Paperclip size={14} className="shrink-0 text-gold-light" aria-hidden="true" />
            <span className="min-w-0 flex-1">
              <span className="block text-[10px] font-semibold text-ivory">Arraste ou clique para anexar</span>
              <span className="block text-[9px] text-muted">JPG, PNG ou PDF · máximo de 10 MB por arquivo</span>
            </span>
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept={UPLOAD_ACCEPT_ATTRIBUTE}
            multiple
            className="sr-only"
            aria-label="Selecionar documentos JPG, PNG ou PDF"
            onChange={(event) => {
              addFiles(event.target.files);
              event.target.value = '';
            }}
          />

          <p className="text-[9px] leading-snug text-muted">
            Repositório temporário local por {UPLOAD_RETENTION_DAYS} dias. Os arquivos não são enviados a servidor,
            BFF ou WordPress.
          </p>

          {pending.length > 0 ? (
            <ul className="flex flex-col gap-1">
              {pending.map((item) => (
                <li
                  key={item.metadata.id}
                  className="flex items-center gap-xs rounded-sm border border-ivory/10 bg-midnight/50 px-xs py-1"
                >
                  {item.metadata.kind === 'pdf' ? (
                    <FileText size={12} className="shrink-0 text-gold-light" aria-hidden="true" />
                  ) : (
                    <ImageIcon size={12} className="shrink-0 text-cyan" aria-hidden="true" />
                  )}
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-[10px] text-ivory" title={item.metadata.name}>
                      {item.metadata.name}
                    </span>
                    <span className="block text-[9px] text-muted">
                      {formatFileSize(item.metadata.size)} · expira em {formatExpiry(item.metadata.expiresAt)}
                    </span>
                  </span>
                  <button
                    type="button"
                    onClick={() => removePending(item.metadata.id)}
                    aria-label={`Remover ${item.metadata.name}`}
                    className="rounded p-1 text-muted hover:bg-red-500/15 hover:text-red-300"
                  >
                    <Trash2 size={11} aria-hidden="true" />
                  </button>
                </li>
              ))}
            </ul>
          ) : null}

          {uploadErrors.length > 0 ? (
            <div role="alert" className="flex flex-col gap-1 rounded-sm border border-red-400/30 bg-red-500/10 p-xs">
              <div className="flex items-center justify-between gap-xs">
                <p className="flex items-center gap-xs text-[10px] font-semibold text-red-200">
                  <AlertTriangle size={12} aria-hidden="true" /> Anexo não aceito
                </p>
                <button
                  type="button"
                  onClick={() => setUploadErrors([])}
                  aria-label="Fechar avisos de anexo"
                  className="rounded p-0.5 text-red-200/70 hover:text-red-100"
                >
                  <X size={11} aria-hidden="true" />
                </button>
              </div>
              {uploadErrors.map((error) => (
                <p key={error} className="text-[9px] leading-snug text-red-100/90">
                  {error}
                </p>
              ))}
            </div>
          ) : null}
        </div>

        <div className="flex gap-xs">
          <input
            value={input}
            onChange={(event) => setInput(event.target.value)}
            aria-label="Mensagem para o atendimento Chiquitinho"
            placeholder="Escreva sua pergunta..."
            className="flex-1 min-w-0 rounded-input bg-deep-navy/80 border border-ivory/15 px-sm py-sm text-sm text-ivory placeholder:text-secondary-text focus:outline-none focus:ring-2 focus:ring-cyan/50"
          />
          <button
            type="submit"
            aria-label="Enviar mensagem"
            disabled={uploading}
            className="rounded-input cyan-gradient px-sm text-midnight tap inline-flex items-center justify-center disabled:cursor-wait disabled:opacity-60"
          >
            <Send size={16} aria-hidden="true" />
          </button>
        </div>

        <div className="flex items-start justify-between gap-sm">
          <p className="text-[10px] text-secondary-text">{DEMO_NOTICE}</p>
          <button
            type="button"
            onClick={() => void exportPdf()}
            disabled={messages.length === 0}
            className="tap inline-flex shrink-0 items-center gap-1 rounded-pill border border-gold/30 bg-gold/10 px-xs py-0.5 text-[9px] font-semibold text-gold-light transition hover:bg-gold/20 disabled:cursor-not-allowed disabled:opacity-40"
            title="Exportar PDF demonstrativo com carimbo culturali.org"
          >
            <Download size={10} aria-hidden="true" /> PDF
          </button>
        </div>
        {pdfNotice ? <p className="text-[9px] text-gold-light/90">{pdfNotice}</p> : null}
      </form>
    </div>
  );

  return (
    <>
      <button
        type="button"
        onClick={open ? onClose : onOpen}
        className="xl:hidden fixed bottom-24 right-4 z-40 rounded-full border border-cyan/40 bg-midnight p-1 shadow-xl tap"
        aria-label={open ? 'Fechar atendimento do Chiquitinho' : 'Abrir atendimento do Chiquitinho'}
        aria-expanded={open}
      >
        <img
          src={media.chiquitinho}
          alt=""
          className="h-11 w-11 rounded-full object-cover"
        />
      </button>

      {!open ? (
        <button
          type="button"
          onClick={onOpen}
          className="hidden xl:inline-flex fixed bottom-4 right-4 z-40 items-center gap-sm rounded-pill border border-cyan/35 bg-midnight/95 py-1 pl-1 pr-md text-ivory shadow-xl tap"
          aria-label="Abrir atendimento do Chiquitinho"
        >
          <img
            src={media.chiquitinho}
            alt=""
            className="h-9 w-9 rounded-full object-cover border border-cyan/40"
          />
          <span className="text-[11px] font-semibold">Atendimento</span>
          <span className="h-2 w-2 rounded-full bg-gold-light" aria-hidden="true" />
        </button>
      ) : null}

      <div
        role="dialog"
        aria-label="Atendimento do Chiquitinho"
        className={`hidden ${open ? 'xl:flex' : ''} fixed bottom-4 right-4 z-40 w-[380px] h-[min(620px,calc(100vh-6rem))] glass-strong rounded-modal overflow-hidden p-md flex-col`}
      >
        {conversation}
      </div>

      <div className="xl:hidden">
        <BottomSheet open={open} title="Atendimento Chiquitinho" onClose={onClose}>
          <div className="h-[70vh]">{conversation}</div>
        </BottomSheet>
      </div>
    </>
  );
}
