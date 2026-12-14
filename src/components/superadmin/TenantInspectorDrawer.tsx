import React, { useState, useEffect } from 'react';
import { Tenant, SaaSFeaturePermissions } from '../../types';
import {
  X,
  Store,
  ShieldCheck,
  CreditCard,
  ExternalLink,
  LogIn,
  MessageCircle,
  Calendar,
  Zap,
  Trash2,
  Check,
  ShoppingCart,
  Boxes,
  Truck,
  BarChart3,
  Barcode,
  UtensilsCrossed,
  ChefHat,
  Copy,
  Send,
  Save,
} from 'lucide-react';

interface TenantInspectorDrawerProps {
  tenant: Tenant | null;
  themeMode: 'light' | 'dark';
  subInfo: {
    expDate: Date;
    diffDays: number;
    isExpired: boolean;
    isExpiringSoon: boolean;
    isMonthlyAuto: boolean;
    planPrice: number;
  } | null;
  onClose: () => void;
  onUpdateTenant: (id: string, data: Partial<Tenant>) => void;
  onImpersonate: (id: string) => void;
  onOpenStorefront: (id: string) => void;
  onLiberarPlano: (tenant: Tenant) => void;
  onSendWhatsAppCobrança: (tenant: Tenant) => void;
  onToggleBillingType: (tenant: Tenant) => void;
  onOpenOnboarding: (tenant: Tenant) => void;
  onDeleteTenant: (tenant: Tenant) => void;
  isFeatureAllowed: (feature: keyof SaaSFeaturePermissions, tenant?: Tenant) => boolean;
}

const PERMISSION_ITEMS: {
  key: keyof SaaSFeaturePermissions;
  label: string;
  desc: string;
  icon: React.ElementType;
}[] = [
  { key: 'enableStorefront', label: 'Cardápio & Vitrine', desc: 'Catálogo online e pedidos web', icon: Store },
  { key: 'enablePDVBalcao', label: 'PDV Balcão', desc: 'Frente de caixa ágil', icon: ShoppingCart },
  { key: 'enableDiningTables', label: 'Mesas & Salão', desc: 'Comandas e atendimento em mesa', icon: UtensilsCrossed },
  { key: 'enableKitchenKDS', label: 'Cozinha (KDS)', desc: 'Fila de preparo em tempo real', icon: ChefHat },
  { key: 'enableStockControl', label: 'Controle de Estoque', desc: 'Entradas, saídas e alertas', icon: Boxes },
  { key: 'enableDeliveryRadius', label: 'Delivery por Raio', desc: 'Taxa dinâmica por KM', icon: Truck },
  { key: 'enableFinancialMetrics', label: 'Financeiro & Caixa', desc: 'Relatórios e lucro real', icon: BarChart3 },
  { key: 'enableBarcodeScanner', label: 'Leitor Código Barras', desc: 'Bipe rápido USB / Bluetooth', icon: Barcode },
];

export const TenantInspectorDrawer: React.FC<TenantInspectorDrawerProps> = ({
  tenant,
  themeMode,
  subInfo,
  onClose,
  onUpdateTenant,
  onImpersonate,
  onOpenStorefront,
  onLiberarPlano,
  onSendWhatsAppCobrança,
  onToggleBillingType,
  onDeleteTenant,
  isFeatureAllowed,
}) => {
  const [activeTab, setActiveTab] = useState<'resumo' | 'permissoes' | 'assinatura'>('resumo');
  const [copiedKey, setCopiedKey] = useState<'cardapio' | 'painel' | null>(null);
  const [savedFeedback, setSavedFeedback] = useState(false);

  // Campos editáveis rápidos
  const [nameEdit, setNameEdit] = useState('');
  const [ownerNameEdit, setOwnerNameEdit] = useState('');
  const [ownerPhoneEdit, setOwnerPhoneEdit] = useState('');
  const [passwordEdit, setPasswordEdit] = useState('');

  useEffect(() => {
    if (tenant) {
      setNameEdit(tenant.name || '');
      setOwnerNameEdit(tenant.ownerName || '');
      setOwnerPhoneEdit(tenant.ownerPhone || '');
      setPasswordEdit(tenant.password || '123456');
      setSavedFeedback(false);
    }
  }, [tenant]);

  if (!tenant) return null;

  const isLight = themeMode === 'light';
  const baseUrl =
    typeof window !== 'undefined' &&
    (window.location.origin.includes('web.app') || window.location.origin.includes('firebaseapp.com'))
      ? window.location.origin
      : 'https://nuvi-saas.web.app';
  const cardapioUrl = `${baseUrl}/${tenant.slug}/cardapio`;
  const painelUrl = `${baseUrl}/${tenant.slug}/admin`;
  const loginDisplay = ownerPhoneEdit || tenant.ownerPhone || tenant.slug;
  const passwordDisplay = passwordEdit || tenant.password || '123456';

  const handleCopy = (text: string, type: 'cardapio' | 'painel') => {
    navigator.clipboard?.writeText(text);
    setCopiedKey(type);
    setTimeout(() => setCopiedKey(null), 1800);
  };

  const handleSaveQuickInfo = (e: React.FormEvent) => {
    e.preventDefault();
    onUpdateTenant(tenant.id, {
      name: nameEdit.trim() || tenant.name,
      ownerName: ownerNameEdit.trim(),
      ownerPhone: ownerPhoneEdit.trim(),
      password: passwordEdit.trim() || '123456',
    });
    setSavedFeedback(true);
    setTimeout(() => setSavedFeedback(false), 2000);
  };

  const handleTogglePermission = (key: keyof SaaSFeaturePermissions) => {
    const currentAllowed = isFeatureAllowed(key, tenant);
    const updatedCustom: Partial<SaaSFeaturePermissions> = {
      ...(tenant.customPermissions || {}),
      [key]: !currentAllowed,
    };
    onUpdateTenant(tenant.id, { customPermissions: updatedCustom });
  };

  const sendAccessWhatsAppUrl = `https://wa.me/55${(ownerPhoneEdit || tenant.ownerPhone || '').replace(
    /\D/g,
    ''
  )}?text=${encodeURIComponent(
    `Olá *${ownerNameEdit || tenant.ownerName || 'Lojista'}*! Seguem os dados oficiais de acesso da sua loja *${
      nameEdit || tenant.name
    }* no NUVI:\n\n🛍️ *Cardápio / Vitrine:*\n${cardapioUrl}\n\n🔐 *Painel Administrativo (PDV):*\n${painelUrl}\n📱 *Login:* ${loginDisplay}\n🔑 *Senha:* ${passwordDisplay}`
  )}`;

  return (
    <div className="fixed inset-0 z-[9990] flex justify-end">
      {/* Backdrop */}
      <div
        onClick={onClose}
        className="fixed inset-0 bg-black/50 backdrop-blur-[2px] transition-opacity"
      />

      {/* Gaveta Lateral */}
      <div
        className={`relative z-10 w-full max-w-md h-full flex flex-col border-l shadow-2xl overflow-hidden animate-in slide-in-from-right duration-200 ${
          isLight
            ? 'bg-white border-slate-200 text-slate-900'
            : 'bg-[#0B0F14] border-[#1C2631] text-white'
        }`}
      >
        {/* Cabeçalho Compacto */}
        <div
          className={`px-4 py-3 border-b flex items-center justify-between gap-3 ${
            isLight ? 'bg-slate-50/80 border-slate-200' : 'bg-[#11161B] border-[#1C2631]'
          }`}
        >
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <span className="font-mono text-[10px] font-bold px-2 py-0.5 rounded bg-sky-500/15 text-sky-500 border border-sky-500/30 uppercase">
                /{tenant.slug}
              </span>
              {subInfo && (
                <span
                  className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                    subInfo.isExpired
                      ? 'bg-rose-500/15 text-rose-500 border border-rose-500/30'
                      : 'bg-emerald-500/15 text-emerald-500 border border-emerald-500/30'
                  }`}
                >
                  {subInfo.isExpired ? 'Vencida' : `${subInfo.diffDays}d restantes`}
                </span>
              )}
            </div>
            <h3 className="text-sm font-extrabold truncate mt-1">{tenant.name}</h3>
          </div>

          <button
            type="button"
            onClick={onClose}
            className={`p-1.5 rounded-xl border transition-colors cursor-pointer shrink-0 ${
              isLight
                ? 'bg-white hover:bg-slate-100 border-slate-200 text-slate-500'
                : 'bg-[#161D24] hover:bg-[#1E2730] border-[#263240] text-slate-400'
            }`}
            title="Fechar gaveta"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Abas da Gaveta */}
        <div
          className={`px-4 pt-1.5 border-b flex items-center gap-1 text-xs font-bold ${
            isLight ? 'bg-slate-50/40 border-slate-200' : 'bg-[#0E1319] border-[#1C2631]'
          }`}
        >
          {[
            { id: 'resumo', label: 'Acesso & Dados', icon: Store },
            { id: 'permissoes', label: 'Permissões', icon: ShieldCheck },
            { id: 'assinatura', label: 'Assinatura & Ações', icon: CreditCard },
          ].map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id as any)}
                className={`px-3 py-2 border-b-2 flex items-center gap-1.5 transition-all cursor-pointer ${
                  active
                    ? 'border-sky-500 text-sky-500'
                    : isLight
                    ? 'border-transparent text-slate-500 hover:text-slate-800'
                    : 'border-transparent text-slate-400 hover:text-white'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* Conteúdo Rolável */}
        <div className="flex-1 overflow-y-auto p-3.5 space-y-3 text-xs">
          {activeTab === 'resumo' && (
            <>
              {/* LINKS OFICIAIS DE ACESSO DA LOJA */}
              <div
                className={`p-3 rounded-2xl border space-y-2.5 ${
                  isLight ? 'bg-sky-50/50 border-sky-200' : 'bg-[#11161B] border-[#1C2631]'
                }`}
              >
                <span className="text-[10px] font-black uppercase tracking-wider text-sky-500 block">
                  Links Oficiais de Acesso
                </span>

                {/* Cardápio */}
                <div
                  className={`p-2.5 rounded-xl border space-y-1.5 ${
                    isLight ? 'bg-white border-slate-200' : 'bg-[#0B0F14] border-[#1C2631]'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-[11px]">Vitrine & Cardápio</span>
                    <span className="text-[9px] font-bold px-1.5 py-0.5 rounded bg-emerald-500/15 text-emerald-500">
                      Pública
                    </span>
                  </div>
                  <p className="font-mono text-[11px] text-sky-500 truncate">{cardapioUrl}</p>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => handleCopy(cardapioUrl, 'cardapio')}
                      className={`flex-1 py-1.5 rounded-lg font-bold text-[11px] flex items-center justify-center gap-1 cursor-pointer transition-colors ${
                        isLight
                          ? 'bg-sky-50 hover:bg-sky-100 text-sky-700'
                          : 'bg-sky-950/40 hover:bg-sky-900/50 text-sky-400'
                      }`}
                    >
                      <Copy className="w-3 h-3" />
                      <span>{copiedKey === 'cardapio' ? 'Copiado!' : 'Copiar Link'}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => onOpenStorefront(tenant.id)}
                      className={`p-1.5 rounded-lg border cursor-pointer ${
                        isLight ? 'border-slate-200 hover:bg-slate-50' : 'border-[#263240] hover:bg-[#161D24]'
                      }`}
                      title="Abrir Cardápio"
                    >
                      <ExternalLink className="w-3.5 h-3.5 text-sky-500" />
                    </button>
                  </div>
                </div>

                {/* Painel */}
                <div
                  className={`p-2.5 rounded-xl border space-y-1.5 ${
                    isLight ? 'bg-white border-slate-200' : 'bg-[#0B0F14] border-[#1C2631]'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-[11px]">Painel do Lojista (PDV)</span>
                    <span className="text-[9px] font-bold px-1.5 py-0.5 rounded bg-amber-500/15 text-amber-500">
                      Restrito
                    </span>
                  </div>
                  <p className="font-mono text-[11px] text-amber-500 truncate">{painelUrl}</p>
                  <div
                    className={`p-2 rounded-lg text-[11px] font-mono space-y-0.5 ${
                      isLight ? 'bg-slate-50 text-slate-700' : 'bg-[#11161B] text-slate-300'
                    }`}
                  >
                    <div>Login: <strong>{loginDisplay}</strong></div>
                    <div>Senha: <strong>{passwordDisplay}</strong></div>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => handleCopy(painelUrl, 'painel')}
                      className={`flex-1 py-1.5 rounded-lg font-bold text-[11px] flex items-center justify-center gap-1 cursor-pointer transition-colors ${
                        isLight
                          ? 'bg-amber-50 hover:bg-amber-100 text-amber-700'
                          : 'bg-amber-950/30 hover:bg-amber-900/40 text-amber-400'
                      }`}
                    >
                      <Copy className="w-3 h-3" />
                      <span>{copiedKey === 'painel' ? 'Copiado!' : 'Copiar Painel'}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => onImpersonate(tenant.id)}
                      className="px-2.5 py-1.5 rounded-lg bg-sky-600 hover:bg-sky-500 text-white font-bold text-[11px] flex items-center gap-1 cursor-pointer"
                      title="Entrar no Painel do Lojista"
                    >
                      <LogIn className="w-3 h-3" />
                      <span>Entrar</span>
                    </button>
                  </div>
                </div>

                {/* Enviar Dados no WhatsApp */}
                <a
                  href={sendAccessWhatsAppUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-[11px] flex items-center justify-center gap-1.5 shadow-xs transition-all cursor-pointer"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>Enviar Dados de Acesso no WhatsApp do Lojista</span>
                </a>
              </div>

              {/* EDIÇÃO RÁPIDA DE DADOS ESSENCIAIS */}
              <form
                onSubmit={handleSaveQuickInfo}
                className={`p-3 rounded-2xl border space-y-2.5 ${
                  isLight ? 'bg-slate-50/80 border-slate-200' : 'bg-[#11161B] border-[#1C2631]'
                }`}
              >
                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">
                  Edição Rápida do Comerciante
                </span>

                <div className="grid grid-cols-1 gap-2">
                  <div>
                    <label className="text-[10px] font-semibold text-slate-400 block mb-0.5">
                      Nome do Estabelecimento
                    </label>
                    <input
                      type="text"
                      value={nameEdit}
                      onChange={(e) => setNameEdit(e.target.value)}
                      className={`w-full px-2.5 py-1.5 rounded-lg border text-xs outline-none ${
                        isLight
                          ? 'bg-white border-slate-300 text-slate-900 focus:border-sky-500'
                          : 'bg-[#0B0F14] border-[#263240] text-white focus:border-sky-500'
                      }`}
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="text-[10px] font-semibold text-slate-400 block mb-0.5">
                        Responsável
                      </label>
                      <input
                        type="text"
                        value={ownerNameEdit}
                        onChange={(e) => setOwnerNameEdit(e.target.value)}
                        className={`w-full px-2.5 py-1.5 rounded-lg border text-xs outline-none ${
                          isLight
                            ? 'bg-white border-slate-300 text-slate-900 focus:border-sky-500'
                            : 'bg-[#0B0F14] border-[#263240] text-white focus:border-sky-500'
                        }`}
                      />
                    </div>
                    <div>
                      <label className="text-[10px] font-semibold text-slate-400 block mb-0.5">
                        WhatsApp / Login
                      </label>
                      <input
                        type="text"
                        value={ownerPhoneEdit}
                        onChange={(e) => setOwnerPhoneEdit(e.target.value)}
                        className={`w-full px-2.5 py-1.5 rounded-lg border text-xs font-mono outline-none ${
                          isLight
                            ? 'bg-white border-slate-300 text-slate-900 focus:border-sky-500'
                            : 'bg-[#0B0F14] border-[#263240] text-white focus:border-sky-500'
                        }`}
                      />
                    </div>
                  </div>

                  <div>
                    <label className="text-[10px] font-semibold text-slate-400 block mb-0.5">
                      Senha de Acesso
                    </label>
                    <input
                      type="text"
                      value={passwordEdit}
                      onChange={(e) => setPasswordEdit(e.target.value)}
                      className={`w-full px-2.5 py-1.5 rounded-lg border text-xs font-mono outline-none ${
                        isLight
                          ? 'bg-white border-slate-300 text-slate-900 focus:border-sky-500'
                          : 'bg-[#0B0F14] border-[#263240] text-white focus:border-sky-500'
                      }`}
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  className="w-full py-2 rounded-xl bg-sky-600 hover:bg-sky-500 text-white font-bold text-xs flex items-center justify-center gap-1.5 cursor-pointer transition-all"
                >
                  {savedFeedback ? <Check className="w-3.5 h-3.5" /> : <Save className="w-3.5 h-3.5" />}
                  <span>{savedFeedback ? 'Alterações Salvas!' : 'Salvar Dados'}</span>
                </button>
              </form>
            </>
          )}

          {activeTab === 'permissoes' && (
            <div className="space-y-2.5">
              <div
                className={`p-2.5 rounded-xl border text-[11px] ${
                  isLight
                    ? 'bg-sky-50 border-sky-200 text-sky-800'
                    : 'bg-sky-950/30 border-sky-800/40 text-sky-300'
                }`}
              >
                Ligue ou desligue módulos <strong>exclusivamente para {tenant.name}</strong>, mesmo que o plano atual não inclua.
              </div>

              <div className="space-y-1.5">
                {PERMISSION_ITEMS.map((item) => {
                  const Icon = item.icon;
                  const enabled = isFeatureAllowed(item.key, tenant);
                  return (
                    <div
                      key={item.key}
                      className={`p-2.5 rounded-xl border flex items-center justify-between gap-2 transition-colors ${
                        enabled
                          ? isLight
                            ? 'bg-emerald-50/50 border-emerald-200'
                            : 'bg-emerald-500/10 border-emerald-500/30'
                          : isLight
                          ? 'bg-slate-50 border-slate-200'
                          : 'bg-[#11161B] border-[#1C2631]'
                      }`}
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <div
                          className={`p-1.5 rounded-lg shrink-0 ${
                            enabled ? 'bg-emerald-500/15 text-emerald-500' : 'bg-slate-500/10 text-slate-400'
                          }`}
                        >
                          <Icon className="w-3.5 h-3.5" />
                        </div>
                        <div className="min-w-0">
                          <p className="font-bold truncate">{item.label}</p>
                          <p className="text-[10px] text-slate-400 truncate">{item.desc}</p>
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={() => handleTogglePermission(item.key)}
                        className={`relative w-10 h-5 rounded-full transition-colors cursor-pointer shrink-0 ${
                          enabled ? 'bg-emerald-500' : 'bg-slate-300 dark:bg-neutral-700'
                        }`}
                      >
                        <span
                          className={`absolute top-0.5 left-0.5 w-4 h-4 rounded-full bg-white transition-transform shadow-xs ${
                            enabled ? 'translate-x-5' : 'translate-x-0'
                          }`}
                        />
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {activeTab === 'assinatura' && (
            <div className="space-y-2.5">
              {subInfo && (
                <div
                  className={`p-3 rounded-xl border flex items-center justify-between ${
                    isLight ? 'bg-slate-50 border-slate-200' : 'bg-[#11161B] border-[#1C2631]'
                  }`}
                >
                  <div>
                    <span className="text-[10px] text-slate-400 uppercase font-bold block">Valor do Plano</span>
                    <span className="text-sm font-black text-emerald-500">
                      R$ {subInfo.planPrice.toFixed(2).replace('.', ',')}/mês
                    </span>
                  </div>
                  <div className="text-right">
                    <span className="text-[10px] text-slate-400 uppercase font-bold block">Vencimento</span>
                    <span className="font-mono font-bold">
                      {!isNaN(subInfo.expDate.getTime())
                        ? subInfo.expDate.toLocaleDateString('pt-BR')
                        : 'A definir'}
                    </span>
                  </div>
                </div>
              )}

              <button
                type="button"
                onClick={() => onLiberarPlano(tenant)}
                className="w-full p-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold flex items-center justify-center gap-2 cursor-pointer transition-all shadow-xs"
              >
                <Zap className="w-4 h-4" />
                <span>Renovar / Liberar +30 Dias</span>
              </button>

              <button
                type="button"
                onClick={() => onSendWhatsAppCobrança(tenant)}
                className={`w-full p-2.5 rounded-xl border font-bold flex items-center justify-center gap-2 cursor-pointer transition-all ${
                  isLight
                    ? 'bg-white hover:bg-emerald-50 border-emerald-300 text-emerald-700'
                    : 'bg-[#11161B] hover:bg-emerald-950/30 border-emerald-500/30 text-emerald-400'
                }`}
              >
                <MessageCircle className="w-4 h-4" />
                <span>Enviar Cobrança PIX no WhatsApp</span>
              </button>

              <button
                type="button"
                onClick={() => onToggleBillingType(tenant)}
                className={`w-full p-2.5 rounded-xl border font-bold flex items-center justify-center gap-2 cursor-pointer transition-all ${
                  isLight
                    ? 'bg-slate-50 hover:bg-slate-100 border-slate-200 text-slate-700'
                    : 'bg-[#11161B] hover:bg-[#161D24] border-[#1C2631] text-slate-200'
                }`}
              >
                <Calendar className="w-4 h-4 text-sky-500" />
                <span>
                  Alternar Cobrança ({subInfo?.isMonthlyAuto ? 'Mensal' : 'Pré-pago'})
                </span>
              </button>

              <div className="pt-2 border-t border-slate-200 dark:border-[#1C2631]">
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onDeleteTenant(tenant);
                  }}
                  className="w-full p-2.5 rounded-xl border border-rose-500/30 bg-rose-500/10 hover:bg-rose-500/20 text-rose-500 font-bold flex items-center justify-center gap-2 cursor-pointer transition-all"
                >
                  <Trash2 className="w-4 h-4" />
                  <span>Excluir Estabelecimento</span>
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Rodapé */}
        <div
          className={`px-4 py-2 border-t flex items-center justify-between text-[11px] ${
            isLight ? 'bg-slate-50 border-slate-200 text-slate-500' : 'bg-[#11161B] border-[#1C2631] text-slate-400'
          }`}
        >
          <span className="flex items-center gap-1 text-emerald-500 font-semibold">
            <Check className="w-3.5 h-3.5" /> Sincronizado com Firebase
          </span>
          <button
            type="button"
            onClick={onClose}
            className="font-bold hover:underline cursor-pointer"
          >
            Fechar
          </button>
        </div>
      </div>
    </div>
  );
};
