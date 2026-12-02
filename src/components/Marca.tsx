import { cx } from '../lib/format'

/** Símbolo do Centro Liderar (montanhas em traço), o mesmo do backoffice e dos demais sistemas. */
export function SimboloLiderar({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 40 28" className={className} fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinejoin="round" strokeLinecap="round" aria-hidden>
      <path d="M2 26 14 6l7 11 5-7 12 16Z" />
      <path d="M14 6l-4 20M14 6l6 20M26 10l-2 16" />
    </svg>
  )
}

/**
 * Marca padrão dos menus laterais e telas de entrada: símbolo do Centro Liderar,
 * nome da casa e, abaixo, o sistema (Diamante Business).
 */
export function Marca({ claro, sub = 'Diamante Business', compacta }: { claro?: boolean; sub?: string; compacta?: boolean }) {
  return (
    <div className={cx('flex items-center gap-2.5', compacta && 'justify-center')} translate="no">
      <SimboloLiderar className={cx('h-6 w-[2.125rem] shrink-0', claro ? 'text-white' : 'text-brand-700')} />
      {!compacta && (
        <div className="min-w-0 leading-tight">
          <p className={cx('truncate text-sm font-semibold', claro ? 'text-white' : 'text-ink')}>Centro Liderar</p>
          <p className={cx('truncate text-xs', claro ? 'text-sidebar-muted' : 'text-ink-muted')}>{sub}</p>
        </div>
      )}
    </div>
  )
}
