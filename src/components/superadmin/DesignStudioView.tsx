import React from 'react';
import { DesignRequest, DesignRequestType, DesignRequestStatus } from '../../types';
import {
  FileText,
  Sparkles,
  CheckCircle2,
  Clock,
  MessageCircle,
  PlayCircle,
  Upload,
  Trash2,
} from 'lucide-react';

interface DesignStudioViewProps {
  mode: DesignRequestType; // 'cardapio' | 'flyer'
  requests: DesignRequest[];
  onUpdateStatus: (id: string, status: DesignRequestStatus) => void;
  onAttachFinalArt: (id: string, finalArtUrl: string) => void;
  onDeleteRequest: (id: string) => void;
}

export const DesignStudioView: React.FC<DesignStudioViewProps> = ({
  mode,
  requests,
  onUpdateStatus,
  onAttachFinalArt,
  onDeleteRequest,
}) => {
  const filteredRequests = requests.filter((r) => r.type === mode);

  const handleUploadFinalArt = (id: string, e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        onAttachFinalArt(id, reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  return (
    <div className="space-y-4">
      <div className="bg-white dark:bg-neutral-900 p-5 rounded-2xl border border-slate-200 dark:border-neutral-800">
        <h2 className="text-lg font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
          {mode === 'cardapio' ? (
            <FileText className="w-5 h-5 text-blue-600" />
          ) : (
            <Sparkles className="w-5 h-5 text-amber-500" />
          )}
          {mode === 'cardapio'
            ? `Solicitações de Cardápios Impressos (${filteredRequests.length})`
            : `Solicitações de Flyers & Promoções (${filteredRequests.length})`}
        </h2>
        <p className="text-xs text-slate-500 dark:text-neutral-400 mt-0.5">
          Pedidos enviados pelos lojistas para criação no Adobe Express.
        </p>
      </div>

      <div className="bg-white dark:bg-neutral-900 p-5 rounded-2xl border border-slate-200 dark:border-neutral-800">
        {filteredRequests.length === 0 ? (
          <div className="py-10 text-center space-y-2">
            <Clock className="w-8 h-8 text-slate-400 mx-auto" />
            <p className="text-xs font-semibold text-slate-500 dark:text-neutral-400">
              Nenhuma solicitação de {mode === 'cardapio' ? 'cardápio impresso' : 'flyer'} recebida ainda.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {filteredRequests.map((req) => (
              <div
                key={req.id}
                className="p-4 rounded-xl border border-slate-200 dark:border-neutral-800 bg-slate-50 dark:bg-neutral-800/40 space-y-2.5"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-sm font-extrabold text-slate-900 dark:text-white">
                    {req.tenantName}
                  </span>
                  <span
                    className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full ${
                      req.status === 'concluido'
                        ? 'bg-emerald-100 text-emerald-700'
                        : req.status === 'em_producao'
                          ? 'bg-amber-100 text-amber-700'
                          : 'bg-blue-100 text-blue-700'
                    }`}
                  >
                    {req.status === 'concluido'
                      ? 'Concluído'
                      : req.status === 'em_producao'
                        ? 'Em Produção'
                        : 'Pendente'}
                  </span>
                </div>

                {req.flyerCategory && (
                  <div className="text-[11px] font-bold uppercase text-amber-600 dark:text-amber-400">
                    Tipo: {req.flyerCategory}
                  </div>
                )}

                <p className="text-xs font-bold text-slate-800 dark:text-neutral-200">
                  {req.title}
                </p>
                <p className="text-xs text-slate-600 dark:text-neutral-400 whitespace-pre-line">
                  {req.description}
                </p>

                {req.referenceImageUrl && (
                  <div className="pt-1">
                    <a href={req.referenceImageUrl} download={`anexo_${req.tenantSlug}.png`} className="inline-block">
                      <img
                        src={req.referenceImageUrl}
                        alt="Anexo do cliente"
                        className="h-24 rounded-xl object-cover border border-slate-200 dark:border-neutral-700"
                      />
                    </a>
                  </div>
                )}

                <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-slate-200 dark:border-neutral-700/60">
                  <label className="px-2.5 py-1.5 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-[11px] font-bold flex items-center gap-1 cursor-pointer">
                    <Upload className="w-3.5 h-3.5" />
                    {req.finalArtUrl ? 'Reenviar Arte' : 'Anexar Arte Final & Enviar'}
                    <input
                      type="file"
                      accept="image/*,video/mp4,video/webm"
                      onChange={(e) => handleUploadFinalArt(req.id, e)}
                      className="hidden"
                    />
                  </label>
                  {req.status === 'pendente' && (
                    <button
                      onClick={() => onUpdateStatus(req.id, 'em_producao')}
                      className="px-2.5 py-1.5 bg-amber-500 hover:bg-amber-600 text-white rounded-lg text-[11px] font-bold flex items-center gap-1 cursor-pointer"
                    >
                      <PlayCircle className="w-3.5 h-3.5" /> Em Produção
                    </button>
                  )}
                  {req.status !== 'concluido' && (
                    <button
                      onClick={() => onUpdateStatus(req.id, 'concluido')}
                      className="px-2.5 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-[11px] font-bold flex items-center gap-1 cursor-pointer"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" /> Concluir
                    </button>
                  )}
                  {req.ownerPhone && (
                    <a
                      href={`https://wa.me/55${req.ownerPhone.replace(/\D/g, '')}`}
                      target="_blank"
                      rel="noreferrer"
                      className="px-2.5 py-1.5 bg-slate-200 dark:bg-neutral-700 hover:bg-slate-300 text-slate-800 dark:text-white rounded-lg text-[11px] font-bold flex items-center gap-1"
                    >
                      <MessageCircle className="w-3.5 h-3.5" /> WhatsApp
                    </a>
                  )}
                  <button
                    onClick={() => onDeleteRequest(req.id)}
                    title="Excluir solicitação"
                    className="ml-auto p-1.5 bg-red-500/10 hover:bg-red-500/20 text-red-600 rounded-lg transition-colors cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
