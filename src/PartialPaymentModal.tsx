import { useState } from 'react';
import { X } from 'lucide-react';

const brl = (v: number) => (v || 0).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });

interface Props {
  tx: any;
  loading: boolean;
  onClose: () => void;
  onPay: (value: number) => void;
  onClear: () => void;
}

export function PartialPaymentModal({ tx, loading, onClose, onPay, onClear }: Props) {
  const [value, setValue] = useState('');

  const total = Number(tx.amount) || 0;
  const alreadyPaid = Number(tx.paid_amount) || 0;
  const remaining = Math.round((total - alreadyPaid) * 100) / 100;

  const parsed = parseFloat(value.replace(',', '.'));
  const valid = !isNaN(parsed) && parsed > 0;
  const tooMuch = valid && parsed > remaining + 0.001;
  const newRemaining = valid && !tooMuch ? Math.round((remaining - parsed) * 100) / 100 : null;

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (valid && !tooMuch) onPay(Math.round(parsed * 100) / 100);
  };

  return (
    <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4 z-50 animate-in fade-in duration-200">
      <form onSubmit={submit} className="bg-white dark:bg-slate-800 rounded-3xl p-6 w-full max-w-sm shadow-2xl border border-slate-200 dark:border-slate-700 animate-in zoom-in-95 duration-200">
        <div className="flex justify-between items-start mb-4 gap-3">
          <div className="min-w-0">
            <h2 className="text-lg font-bold text-slate-900 dark:text-white">Pagamento parcial</h2>
            <p className="text-sm text-slate-500 mt-0.5 truncate">{tx.description}</p>
          </div>
          <button type="button" onClick={onClose} className="p-2 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-700 rounded-full transition"><X className="w-5 h-5" /></button>
        </div>

        <div className="grid grid-cols-3 gap-2 mb-4 text-center">
          <div className="bg-slate-50 dark:bg-slate-900/50 rounded-xl p-2.5">
            <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Total</p>
            <p className="text-sm font-bold text-slate-700 dark:text-slate-200 tabular-nums">{brl(total)}</p>
          </div>
          <div className="bg-emerald-50 dark:bg-emerald-900/20 rounded-xl p-2.5">
            <p className="text-[10px] font-bold uppercase tracking-wider text-emerald-600/70">Já pago</p>
            <p className="text-sm font-bold text-emerald-600 dark:text-emerald-400 tabular-nums">{brl(alreadyPaid)}</p>
          </div>
          <div className="bg-rose-50 dark:bg-rose-900/20 rounded-xl p-2.5">
            <p className="text-[10px] font-bold uppercase tracking-wider text-rose-500/70">Falta</p>
            <p className="text-sm font-bold text-rose-500 tabular-nums">{brl(remaining)}</p>
          </div>
        </div>

        <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1.5">Valor pago agora</label>
        <input
          autoFocus
          type="text"
          inputMode="decimal"
          placeholder="Ex.: 200,00"
          value={value}
          onChange={e => setValue(e.target.value)}
          className="w-full border border-slate-200 dark:border-slate-700 rounded-xl p-3 bg-slate-50 dark:bg-slate-900/50 text-base font-bold focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none transition-all"
        />
        {tooMuch && <p className="text-xs text-rose-500 font-semibold mt-1.5">O valor é maior que o que falta pagar ({brl(remaining)}).</p>}
        {newRemaining !== null && (
          <p className="text-xs text-slate-500 font-medium mt-1.5">
            {newRemaining > 0 ? `Depois deste pagamento ainda faltam ${brl(newRemaining)}.` : 'Com este valor a conta fica totalmente paga.'}
          </p>
        )}

        <div className="flex gap-2 mt-5">
          <button
            type="submit"
            disabled={!valid || tooMuch || loading}
            className="flex-1 bg-gradient-to-r from-emerald-500 to-emerald-700 hover:from-emerald-600 hover:to-emerald-800 text-white font-bold py-3 rounded-xl shadow-lg shadow-emerald-500/30 transition-all active:scale-95 disabled:opacity-50"
          >
            Registrar pagamento
          </button>
          <button
            type="button"
            onClick={() => onPay(remaining)}
            disabled={loading}
            className="px-4 bg-slate-100 dark:bg-slate-700 text-slate-700 dark:text-slate-200 font-semibold text-sm py-3 rounded-xl hover:bg-slate-200 dark:hover:bg-slate-600 transition disabled:opacity-50"
          >
            Pagar o restante
          </button>
        </div>

        {alreadyPaid > 0 && (
          <button type="button" onClick={onClear} disabled={loading} className="w-full mt-3 text-xs font-semibold text-slate-500 hover:text-rose-500 transition disabled:opacity-50">
            Zerar pagamentos desta conta
          </button>
        )}
      </form>
    </div>
  );
}
