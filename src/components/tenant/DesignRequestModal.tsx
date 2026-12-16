import React, { useState, useRef } from 'react';
import { DesignRequestType, FlyerCategory, Tenant } from '../../types';
import { addDesignRequest } from '../../utils/designRequestsStorage';
import { X, FileText, Sparkles, Send, ArrowRight, ArrowLeft, Upload, CheckCircle2 } from 'lucide-react';

interface DesignRequestModalProps {
  tenant: Tenant;
  initialType?: DesignRequestType;
  onClose: () => void;
  onSuccess: () => void;
}

const PRESET_MODELS = {
  cardapio: [
    { id: 'cardapio_modelo_1', name: 'Modelo 1 — Moderno Escuro', preview: '/cardapio/01.jpeg' },
    { id: 'cardapio_modelo_2', name: 'Modelo 2 — Clássico / Clean', preview: '/images/adega_hero_banner_1793972462239.jpg' },
  ],
  flyer: [
    { id: 'flyer_modelo_1', name: 'Modelo 1 — Promo do Dia', preview: '/cardapio/02.jpeg' },
    { id: 'flyer_modelo_2', name: 'Modelo 2 — Destaque / Evento', preview: '/images/beer_ice_cold_1793972463737.jpg' },
  ],
};

export const DesignRequestModal: React.FC<DesignRequestModalProps> = ({
  tenant,
  initialType = 'cardapio',
  onClose,
  onSuccess,
}) => {
  const type = initialType;
  const models = PRESET_MODELS[type];

  const [step, setStep] = useState<1 | 2 | 3 | 4>(1);
  const [selectedModel, setSelectedModel] = useState<string>(models[0].id);

  // Passo 1 - Cardápio
  const [useDigitalMenu, setUseDigitalMenu] = useState<'sim' | 'nao'>('sim');
  const [columns, setColumns] = useState<'1 coluna' | '2 colunas'>('2 colunas');
  const [pageFormat, setPageFormat] = useState<'Folha única (A4)' | 'Catálogo (várias páginas)' | 'Display de Mesa'>('Folha única (A4)');
  const [bgStyle, setBgStyle] = useState<'Fundo Escuro (Premium)' | 'Fundo Claro (Clean)' | 'Colorido (Cores da Loja)'>('Fundo Escuro (Premium)');

  // Passo 1 - Flyer
  const [flyerCategory, setFlyerCategory] = useState<FlyerCategory>('promocao');
  const [whereToPublish, setWhereToPublish] = useState<string>('Instagram Stories / Reels e WhatsApp');

  // Passo 2 - Textos, Valores & Contato
  const [title, setTitle] = useState<string>(
    type === 'cardapio' ? `Cardápio Oficial - ${tenant.name}` : `Promoção Especial - ${tenant.name}`
  );
  const [subtitle, setSubtitle] = useState<string>(
    type === 'cardapio' ? 'Bebidas, Combos & Porções' : 'Só hoje • Aproveite!'
  );
  const [valuesText, setValuesText] = useState<string>(
    type === 'cardapio' ? 'Manter os preços do Cardápio Digital' : 'Combo Especial por R$ 39,90'
  );
  const [contactInfo, setContactInfo] = useState<string>(
    tenant.ownerPhone || '(11) 99999-9999'
  );

  // Passo 3 - Imagem & Observações
  const [referenceImageUrl, setReferenceImageUrl] = useState<string>('');
  const [imagePreference, setImagePreference] = useState<string>(
    'Usar fotos reais dos produtos / estilo moderno e chamativo'
  );
  const [description, setDescription] = useState<string>(
    type === 'cardapio'
      ? 'Incluir logo da loja, QR Code do cardápio digital e WhatsApp para pedidos.'
      : 'Destacar entrega rápida, aceitar PIX e colocar nosso WhatsApp.'
  );
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setReferenceImageUrl(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const buildSummaryLines = () => {
    const modelName = models.find((m) => m.id === selectedModel)?.name || selectedModel;
    if (type === 'cardapio') {
      return [
        `• Modelo Escolhido: ${modelName}`,
        `• Usar tudo do Cardápio Digital: ${useDigitalMenu === 'sim' ? 'SIM (puxar do sistema)' : 'NÃO (itens descritos)'}`,
        `• Colunas: ${columns} | Formato: ${pageFormat}`,
        `• Fundo & Cores: ${bgStyle}`,
        `• Subtítulo: ${subtitle}`,
        `• Valores/Preços: ${valuesText}`,
        `• Contato na arte: ${contactInfo}`,
        `• Preferência de Imagem: ${imagePreference}`,
        `• Observações: ${description}`,
      ];
    }
    return [
      `• Modelo Escolhido: ${modelName}`,
      `• Tipo: ${flyerCategory.toUpperCase()} | Onde divulgar: ${whereToPublish}`,
      `• Subtítulo: ${subtitle}`,
      `• Valores/Preços: ${valuesText}`,
      `• Contato na arte: ${contactInfo}`,
      `• Preferência de Imagem: ${imagePreference}`,
      `• Descrição/Detalhes: ${description}`,
    ];
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    addDesignRequest({
      tenantId: tenant.id,
      tenantName: tenant.name,
      tenantSlug: tenant.slug,
      ownerPhone: tenant.ownerPhone,
      type,
      flyerCategory: type === 'flyer' ? flyerCategory : undefined,
      templateId: selectedModel,
      title: title.trim() || `${type === 'cardapio' ? 'Cardápio' : 'Flyer'} - ${tenant.name}`,
      description: buildSummaryLines().join('\n'),
      referenceImageUrl: referenceImageUrl || undefined,
    });
    onSuccess();
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
      <div className="w-full max-w-xl bg-white dark:bg-neutral-900 rounded-2xl border border-slate-200 dark:border-neutral-800 shadow-2xl overflow-hidden max-h-[92vh] flex flex-col">
        <div className="flex items-center justify-between px-5 py-4 border-b border-slate-200 dark:border-neutral-800">
          <div>
            <h3 className="text-sm font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
              {type === 'cardapio' ? <FileText className="w-4 h-4 text-blue-600" /> : <Sparkles className="w-4 h-4 text-amber-500" />}
              {type === 'cardapio' ? 'Solicitar Cardápio Impresso' : 'Solicitar Flyer / Promoção'}
            </h3>
            <p className="text-[11px] text-slate-500">Passo {step} de 4 — Opções pré-preenchidas para facilitar</p>
          </div>
          <button onClick={onClose} className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-neutral-800 cursor-pointer">
            <X className="w-4 h-4 text-slate-500" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-4 overflow-y-auto">
          {step === 1 && (
            <div className="space-y-4">
              <div>
                <label className="block text-[11px] font-bold text-slate-600 dark:text-neutral-400 mb-2">
                  Escolha um Modelo de Referência (visualização)
                </label>
                <div className="grid grid-cols-2 gap-3">
                  {models.map((m) => (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => setSelectedModel(m.id)}
                      className={`rounded-xl border overflow-hidden text-left transition-all cursor-pointer ${
                        selectedModel === m.id
                          ? 'border-blue-600 ring-2 ring-blue-500/30'
                          : 'border-slate-200 dark:border-neutral-700'
                      }`}
                    >
                      <img src={m.preview} alt={m.name} className="w-full h-28 object-cover" />
                      <div className="p-2 text-[11px] font-bold text-slate-800 dark:text-neutral-200 truncate">
                        {m.name}
                      </div>
                    </button>
                  ))}
                </div>
              </div>

              {type === 'cardapio' ? (
                <>
                  <div>
                    <label className="block text-[11px] font-bold text-slate-600 dark:text-neutral-400 mb-1.5">
                      Quer incluir tudo que já está no seu Cardápio Digital?
                    </label>
                    <div className="grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        onClick={() => setUseDigitalMenu('sim')}
                        className={`py-2 px-3 rounded-xl text-xs font-bold border cursor-pointer ${
                          useDigitalMenu === 'sim'
                            ? 'bg-emerald-600 text-white border-emerald-600'
                            : 'bg-slate-50 dark:bg-neutral-800 text-slate-700 dark:text-neutral-300 border-slate-200 dark:border-neutral-700'
                        }`}
                      >
                        Sim, usar tudo do Digital
                      </button>
                      <button
                        type="button"
                        onClick={() => setUseDigitalMenu('nao')}
                        className={`py-2 px-3 rounded-xl text-xs font-bold border cursor-pointer ${
                          useDigitalMenu === 'nao'
                            ? 'bg-slate-800 text-white border-slate-800'
                            : 'bg-slate-50 dark:bg-neutral-800 text-slate-700 dark:text-neutral-300 border-slate-200 dark:border-neutral-700'
                        }`}
                      >
                        Não, vou descrever
                      </button>
                    </div>
                  </div>
                  <div className="grid grid-cols-3 gap-2">
                    <div>
                      <label className="block text-[11px] font-bold text-slate-600 dark:text-neutral-400 mb-1">Colunas</label>
                      <select value={columns} onChange={(e) => setColumns(e.target.value as typeof columns)} className="w-full px-2.5 py-2 rounded-xl border border-slate-200 dark:border-neutral-700 bg-slate-50 dark:bg-neutral-800 text-xs">
                        <option value="1 coluna">1 Coluna</option>
                        <option value="2 colunas">2 Colunas</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-[11px] font-bold text-slate-600 dark:text-neutral-400 mb-1">Formato</label>
                      <select value={pageFormat} onChange={(e) => setPageFormat(e.target.value as typeof pageFormat)} className="w-full px-2.5 py-2 rounded-xl border border-slate-200 dark:border-neutral-700 bg-slate-50 dark:bg-neutral-800 text-xs">
                        <option value="Folha única (A4)">Folha única (A4)</option>
                        <option value="Catálogo (várias páginas)">Catálogo (várias pág.)</option>
                        <option value="Display de Mesa">Display de Mesa</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-[11px] font-bold text-slate-600 dark:text-neutral-400 mb-1">Fundo/Cores</label>
                      <select value={bgStyle} onChange={(e) => setBgStyle(e.target.value as typeof bgStyle)} className="w-full px-2.5 py-2 rounded-xl border border-slate-200 dark:border-neutral-700 bg-slate-50 dark:bg-neutral-800 text-xs">
                        <option value="Fundo Escuro (Premium)">Escuro</option>
                        <option value="Fundo Claro (Clean)">Claro</option>
                        <option value="Colorido (Cores da Loja)">Cores da Loja</option>
                      </select>
                    </div>
                  </div>
                </>
              ) : (
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] font-bold text-slate-600 dark:text-neutral-400 mb-1">Tipo do Flyer</label>
                    <select value={flyerCategory} onChange={(e) => setFlyerCategory(e.target.value as FlyerCategory)} className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-neutral-700 bg-slate-50 dark:bg-neutral-800 text-xs">
                      <option value="promocao">Promoção</option>
                      <option value="inauguracao">Inauguração</option>
                      <option value="patrocinio">Patrocínio / Divulgação</option>
                      <option value="outro">Outro</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-slate-600 dark:text-neutral-400 mb-1">Onde vai divulgar?</label>
                    <input value={whereToPublish} onChange={(e) => setWhereToPublish(e.target.value)} className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-neutral-700 bg-slate-50 dark:bg-neutral-800 text-xs" />
                  </div>
                </div>
              )}
            </div>
          )}

          {step === 2 && (
            <div className="space-y-3">
              <div>
                <label className="block text-[11px] font-bold text-slate-600 dark:text-neutral-400 mb-1">Título Principal</label>
                <input value={title} onChange={(e) => setTitle(e.target.value)} className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-neutral-700 bg-slate-50 dark:bg-neutral-800 text-xs" />
              </div>
              <div>
                <label className="block text-[11px] font-bold text-slate-600 dark:text-neutral-400 mb-1">Subtítulo / Chamada</label>
                <input value={subtitle} onChange={(e) => setSubtitle(e.target.value)} className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-neutral-700 bg-slate-50 dark:bg-neutral-800 text-xs" />
              </div>
              <div>
                <label className="block text-[11px] font-bold text-slate-600 dark:text-neutral-400 mb-1">Valores / Preços (para aparecer na arte)</label>
                <input value={valuesText} onChange={(e) => setValuesText(e.target.value)} className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-neutral-700 bg-slate-50 dark:bg-neutral-800 text-xs" />
              </div>
              <div>
                <label className="block text-[11px] font-bold text-slate-600 dark:text-neutral-400 mb-1">Telefone / WhatsApp na arte</label>
                <input value={contactInfo} onChange={(e) => setContactInfo(e.target.value)} className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-neutral-700 bg-slate-50 dark:bg-neutral-800 text-xs" />
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="space-y-3">
              <div>
                <label className="block text-[11px] font-bold text-slate-600 dark:text-neutral-400 mb-1">
                  Anexar Imagem de Referência ou Foto do Produto (Opcional)
                </label>
                <input ref={fileInputRef} type="file" accept="image/*" onChange={handleImageUpload} className="hidden" />
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="w-full py-3 px-4 rounded-xl border-2 border-dashed border-slate-300 dark:border-neutral-700 hover:border-blue-500 text-xs font-bold text-slate-600 dark:text-neutral-300 flex items-center justify-center gap-2 cursor-pointer"
                >
                  <Upload className="w-4 h-4" />
                  {referenceImageUrl ? 'Trocar imagem anexada' : 'Clique para anexar uma imagem'}
                </button>
                {referenceImageUrl && (
                  <img src={referenceImageUrl} alt="Anexo" className="mt-2 h-24 rounded-xl object-cover border border-slate-200" />
                )}
              </div>
              <div>
                <label className="block text-[11px] font-bold text-slate-600 dark:text-neutral-400 mb-1">Preferência de Imagem / Estilo</label>
                <input value={imagePreference} onChange={(e) => setImagePreference(e.target.value)} className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-neutral-700 bg-slate-50 dark:bg-neutral-800 text-xs" />
              </div>
              <div>
                <label className="block text-[11px] font-bold text-slate-600 dark:text-neutral-400 mb-1">Observações e Detalhes Extras</label>
                <textarea rows={3} value={description} onChange={(e) => setDescription(e.target.value)} className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-neutral-700 bg-slate-50 dark:bg-neutral-800 text-xs" />
              </div>
            </div>
          )}

          {step === 4 && (
            <div className="space-y-3">
              <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-neutral-800/60 border border-slate-200 dark:border-neutral-700 space-y-1.5">
                <div className="text-xs font-extrabold text-slate-900 dark:text-white flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-500" /> Resumo da Solicitação
                </div>
                <p className="text-xs font-bold text-blue-600 dark:text-blue-400">{title}</p>
                <p className="text-[11px] text-slate-600 dark:text-neutral-300 whitespace-pre-line leading-relaxed">
                  {buildSummaryLines().join('\n')}
                </p>
                {referenceImageUrl && (
                  <img src={referenceImageUrl} alt="Anexo" className="mt-2 h-20 rounded-lg object-cover border border-slate-200" />
                )}
              </div>
            </div>
          )}

          <div className="flex items-center justify-between gap-2 pt-2">
            {step > 1 ? (
              <button
                type="button"
                onClick={() => setStep((step - 1) as 1 | 2 | 3)}
                className="px-4 py-2.5 rounded-xl text-xs font-bold bg-slate-100 dark:bg-neutral-800 text-slate-700 dark:text-neutral-300 flex items-center gap-1.5 cursor-pointer"
              >
                <ArrowLeft className="w-3.5 h-3.5" /> Voltar
              </button>
            ) : (
              <div />
            )}

            {step < 4 ? (
              <button
                type="button"
                onClick={() => setStep((step + 1) as 2 | 3 | 4)}
                className="px-4 py-2.5 rounded-xl text-xs font-bold bg-blue-600 hover:bg-blue-700 text-white flex items-center gap-1.5 cursor-pointer"
              >
                Próximo <ArrowRight className="w-3.5 h-3.5" />
              </button>
            ) : (
              <button
                type="submit"
                className="px-5 py-2.5 rounded-xl text-xs font-bold bg-emerald-600 hover:bg-emerald-700 text-white flex items-center gap-1.5 cursor-pointer"
              >
                <Send className="w-3.5 h-3.5" /> Enviar Solicitação
              </button>
            )}
          </div>
        </form>
      </div>
    </div>
  );
};
