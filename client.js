window.__ModuleLoader__.load({
  id: 'dsh-plugin-usage-balance',
  factory(require) {
    const React = require('react');
    const h = React.createElement;

    const NAMESPACE = 'usage-balance';
    /** How often the chip re-reads the platform balance while a Session is open. */
    const BALANCE_TTL_MS = 60000;
    /** Minimum gap between reads started by mounts and re-renders. */
    const BALANCE_MIN_GAP_MS = 12000;

    /** Stable no-op projection hook, so the chip keeps one hook order without the host hook. */
    const noProjection = () => undefined;

    const EN = {
      'chip.label': 'Token usage and account balance',
      'chip.tokens': 'Tokens',
      'chip.balance': 'Balance',
      'chip.context': 'Context',
      'dialog.title': 'Usage and balance',
      'dialog.close': 'Close',
      'section.context': 'Context',
      'context.empty': 'No request has reported usage yet.',
      'context.pressure': 'Latest request prompt',
      'context.note': 'Occupancy is a token-meter estimate; it is not a bill.',
      'section.session': 'This session',
      'session.uncachedInput': 'Uncached input',
      'session.cacheRead': 'Cache read',
      'session.cacheWrite': 'Cache write',
      'session.output': 'Output',
      'session.total': 'Total',
      'session.note': 'Cumulative tokens from the harness token meter; a provider bill may differ.',
      'section.balance': 'Account balance',
      'balance.credit': 'Credit',
      'balance.bonus': 'Bonus',
      'balance.loading': 'Reading balance…',
      'balance.refreshing': 'Refreshing…',
      'balance.signedOut': 'Not signed in.',
      'balance.unavailable': 'Account data is unavailable in this profile.',
      'balance.failed': 'Could not read the balance.',
      'balance.stale': 'Could not refresh; showing the last successful read.',
      'balance.empty': 'No wallets on this account.',
      'balance.updated': 'Updated',
      'balance.refresh': 'Refresh',
    };

    const ZH = {
      'chip.label': 'Token 用量与账户余额',
      'chip.tokens': 'Token',
      'chip.balance': '余额',
      'chip.context': '上下文',
      'dialog.title': '用量与余额',
      'dialog.close': '关闭',
      'section.context': '上下文',
      'context.empty': '还没有请求上报用量。',
      'context.pressure': '最近请求提示',
      'context.note': '占用比例由 token 计量器估算，不代表账单。',
      'section.session': '本次会话',
      'session.uncachedInput': '未缓存输入',
      'session.cacheRead': '缓存读取',
      'session.cacheWrite': '缓存写入',
      'session.output': '输出',
      'session.total': '合计',
      'session.note': '累计 Token 来自 Harness token 计量器，与供应商账单可能有差异。',
      'section.balance': '账户余额',
      'balance.credit': '充值余额',
      'balance.bonus': '赠送余额',
      'balance.loading': '正在读取余额…',
      'balance.refreshing': '刷新中…',
      'balance.signedOut': '尚未登录。',
      'balance.unavailable': '当前配置无法读取账户数据。',
      'balance.failed': '余额读取失败。',
      'balance.stale': '刷新失败，显示上次读取的结果。',
      'balance.empty': '该账户没有钱包记录。',
      'balance.updated': '更新于',
      'balance.refresh': '刷新',
    };

    const STYLE = [
      '.ub-root, .ub-root * { box-sizing: border-box; }',
      '.ub-root { display: inline-flex; align-items: center; flex: none; }',
      '.ub-chip {',
      '  display: inline-flex; align-items: center; gap: 8px;',
      '  height: 28px; padding: 0 10px; border-radius: var(--dsw-radius-sm, 8px);',
      '  border: 1px solid var(--dsw-alias-border-l1);',
      '  background: var(--dsw-alias-bg-layer-1);',
      '  color: var(--dsw-alias-label-tertiary);',
      '  font: inherit; font-size: var(--dsh-content-font-size-secondary, 12px); line-height: 1.3;',
      '  white-space: nowrap; cursor: pointer; font-variant-numeric: tabular-nums;',
      '}',
      '@media (hover: hover) {',
      '  .ub-chip:hover { background: var(--dsw-alias-interactive-bg-hover); color: var(--dsw-alias-label-secondary); }',
      '}',
      '.ub-chip:focus-visible { outline: 2px solid var(--dsw-alias-brand-primary); outline-offset: 1px; }',
      '.ub-chip-cell { display: inline-flex; align-items: baseline; gap: 5px; }',
      '.ub-chip-label { color: var(--dsw-alias-label-tertiary); }',
      '.ub-chip-value { color: var(--dsw-alias-label-primary); font-weight: 500; }',
      '.ub-sep { width: 1px; height: 10px; background: var(--dsw-alias-border-l3); }',
      '@container (max-width: 639px) { .ub-chip-label { display: none; } }',
      '@container (max-width: 469px) { .ub-chip-balance, .ub-sep { display: none; } }',
      '@media (max-width: 720px) { .ub-chip-label { display: none; } }',
      '@media (max-width: 520px) { .ub-chip-balance, .ub-sep { display: none; } }',
      '.ub-dialog {',
      '  width: min(440px, calc(100vw - 32px));',
      '  max-height: calc(100vh - 48px); max-height: calc(100dvh - 48px);',
      '  padding: 0; border: 0; border-radius: var(--dsw-radius-lg, 16px);',
      '  background: var(--dsw-specific-menu, var(--dsw-alias-bg-overlay));',
      '  backdrop-filter: var(--dsw-menu-backdrop-filter);',
      '  --dsw-elevation-stroke-color: var(--dsw-alias-border-l1);',
      '  box-shadow: var(--dsw-elevation-prominent);',
      '  color: var(--dsw-alias-label-primary);',
      '}',
      '.ub-dialog::backdrop { background: var(--dsw-alias-bg-mask-1); }',
      '.ub-dialog[open] { display: flex; flex-direction: column; }',
      '.ub-dialog-head { display: flex; align-items: center; justify-content: space-between; gap: 12px; padding: 16px 18px 10px; }',
      '.ub-dialog-title { margin: 0; font-size: 14px; font-weight: 600; }',
      '.ub-close {',
      '  display: inline-flex; align-items: center; justify-content: center;',
      '  width: 24px; height: 24px; padding: 0; border-radius: var(--dsw-radius-sm, 8px);',
      '  border: 0; background: transparent;',
      '  color: var(--dsw-alias-label-secondary); cursor: pointer; font: inherit;',
      '}',
      '@media (hover: hover) {',
      '  .ub-close:hover { background: var(--dsw-alias-interactive-bg-hover); color: var(--dsw-alias-label-primary); }',
      '}',
      '.ub-close:focus-visible { outline: 2px solid var(--dsw-alias-brand-primary); outline-offset: 1px; }',
      '.ub-dialog-body { flex: 1 1 auto; min-height: 0; overflow: auto; padding: 0 18px; }',
      '.ub-section { padding: 12px 0; border-top: 1px solid var(--dsw-alias-border-l1); }',
      '.ub-section:first-child { border-top: none; padding-top: 4px; }',
      '.ub-section-title { margin: 0 0 8px; font-size: 11px; font-weight: 600; letter-spacing: 0.04em; text-transform: uppercase; color: var(--dsw-alias-label-secondary); }',
      '.ub-row { display: flex; align-items: baseline; justify-content: space-between; gap: 12px; padding: 3px 0; font-size: 12px; }',
      '.ub-label { color: var(--dsw-alias-label-secondary); }',
      '.ub-value { font-variant-numeric: tabular-nums; }',
      '.ub-value-strong { font-variant-numeric: tabular-nums; font-weight: 500; }',
      '.ub-bar-label { display: flex; align-items: baseline; justify-content: space-between; gap: 12px; font-size: 12px; font-variant-numeric: tabular-nums; }',
      '.ub-bar { height: 6px; margin: 8px 0 6px; border-radius: 999px; background: var(--dsw-alias-interactive-bg-hover); overflow: hidden; }',
      '.ub-bar-fill { height: 100%; border-radius: 999px; background: var(--dsw-alias-label-tertiary); }',
      '.ub-bar-fill-warn { background: var(--dsw-alias-state-warn-primary); }',
      '.ub-note { margin: 8px 0 0; font-size: 11px; line-height: 1.5; color: var(--dsw-alias-label-secondary); }',
      '.ub-note-warn { color: var(--dsw-alias-state-warn-primary); }',
      '.ub-empty { margin: 0; font-size: 12px; color: var(--dsw-alias-label-secondary); }',
      '.ub-dialog-foot { flex: none; display: flex; align-items: center; gap: 10px; padding: 12px 18px 16px; border-top: 1px solid var(--dsw-alias-border-l1); }',
      '.ub-foot-meta { font-size: 11px; color: var(--dsw-alias-label-secondary); font-variant-numeric: tabular-nums; }',
      '.ub-spacer { flex: 1 1 auto; }',
      '.ub-button {',
      '  height: 26px; padding: 0 10px; border-radius: var(--dsw-radius-sm, 8px);',
      '  border: 1px solid var(--dsw-alias-border-l1);',
      '  background: var(--dsw-alias-bg-layer-1); color: var(--dsw-alias-label-primary);',
      '  font: inherit; font-size: 12px; line-height: 1.2; cursor: pointer;',
      '}',
      '@media (hover: hover) {',
      '  .ub-button:hover { background: var(--dsw-alias-interactive-bg-hover); }',
      '}',
      '.ub-button:disabled { opacity: 0.55; cursor: default; }',
      '.ub-button:focus-visible { outline: 2px solid var(--dsw-alias-brand-primary); outline-offset: 1px; }',
    ].join('\n');

    /**
     * Format a token count compactly.
     * @param value - token count.
     * @returns grouped short text, or an em dash when absent.
     */
    function formatCount(value) {
      if (typeof value !== 'number' || !Number.isFinite(value)) return '—';
      if (value < 1000) return String(Math.round(value));
      if (value < 1000000) {
        const scaled = value / 1000;
        if (scaled < 9.95) return scaled.toFixed(1) + 'k';
        const rounded = Math.round(scaled);
        // 999,950 and up round to a thousand thousands; promote them to the M suffix.
        return rounded < 1000 ? String(rounded) + 'k' : (value / 1000000).toFixed(2) + 'M';
      }
      return (value / 1000000).toFixed(2) + 'M';
    }

    /**
     * Truncate a positive amount to cents without binary rounding drift.
     * @param value - positive decimal amount.
     * @returns a two-decimal string.
     */
    function truncateCents(value) {
      const fixed = value.toFixed(6);
      const parts = fixed.split('.');
      return parts[0] + '.' + (parts[1] + '00').slice(0, 2);
    }

    /**
     * Group the integer part of a decimal string.
     * @param text - two-decimal amount string.
     * @returns the amount with grouped digits.
     */
    function groupDigits(text) {
      const parts = text.split('.');
      // Pin the grouping locale: a Chinese or German browser must not move the thousands separator.
      return Number(parts[0]).toLocaleString('en-US') + '.' + parts[1];
    }

    /**
     * Format a wallet amount with the platform's two-decimal display rules.
     * @param amount - decimal balance string from the account service.
     * @param currency - wallet currency code.
     * @returns currency text.
     */
    function formatAmount(amount, currency) {
      const symbol = currency === 'CNY' ? '¥' : '$';
      const value = typeof amount === 'string' ? Number(amount) : amount;
      if (typeof value !== 'number' || !Number.isFinite(value)) return symbol + String(amount);
      if (value === 0) return symbol + '0.00';
      const magnitude = Math.abs(value);
      const negative = value < 0;
      if (magnitude < 0.01) return (negative ? '-' : '') + '<' + symbol + '0.01';
      // Truncate to cents in both directions, so a negative wallet reads like a positive one.
      const body = symbol + groupDigits(truncateCents(magnitude));
      return negative ? '-' + body : body;
    }

    /**
     * Build the shared balance reader. One plugin-lifetime store keeps the last
     * successful read across Session switches and transient failures.
     * @param ctx - client plugin context.
     * @param locale - client locale service.
     * @returns snapshot access, subscription, and a gap-guarded read.
     */
    function createBalanceStore(ctx, locale) {
      let state = { status: 'idle', wallets: [], bonusWallets: [], at: 0, stale: false };
      let lastTry = 0;
      const listeners = new Set();
      let inflight = null;

      const publish = (next) => {
        state = next;
        for (const listener of listeners) listener();
      };

      const read = () => {
        lastTry = Date.now();
        let account;
        let remote;
        let metadata;
        try {
          account = ctx.get('accountUi');
          const namespaced = ctx.get('remote.account');
          const fallback = ctx.get('remote');
          remote = namespaced !== undefined && namespaced !== null
            ? namespaced
            : fallback !== undefined && fallback !== null ? fallback.account : undefined;
          if (account === undefined || account === null || remote === undefined || remote === null
            || typeof remote.getBalance !== 'function') {
            publish({ status: 'unavailable', wallets: [], bonusWallets: [], at: 0, stale: false });
            return;
          }
          metadata = account.clientMetadata(locale.getSnapshot().active);
        } catch (error) {
          publish({ status: 'unavailable', wallets: [], bonusWallets: [], at: 0, stale: false });
          return;
        }
        publish({ status: 'loading', wallets: state.wallets, bonusWallets: state.bonusWallets, at: state.at, stale: state.stale });
        const failed = () => {
          if (state.wallets.length > 0) {
            publish({ status: 'failed', wallets: state.wallets, bonusWallets: state.bonusWallets, at: state.at, stale: true });
            return;
          }
          publish({ status: 'failed', wallets: [], bonusWallets: [], at: 0, stale: false });
        };
        inflight = Promise.resolve()
          .then(() => remote.getBalance(metadata))
          .then((result) => {
            if (result === null || result === undefined || result.ok !== true) {
              failed();
              return;
            }
            const value = result.value;
            if (value === null || value === undefined) {
              publish({ status: 'signed-out', wallets: [], bonusWallets: [], at: 0, stale: false });
              return;
            }
            if (value.status !== 'ready') {
              failed();
              return;
            }
            publish({
              status: 'ready',
              wallets: Array.isArray(value.value) ? value.value : [],
              bonusWallets: Array.isArray(value.bonusWallets) ? value.bonusWallets : [],
              at: Date.now(),
              stale: false,
            });
          })
          .catch(() => {
            failed();
          })
          .then(() => {
            inflight = null;
          });
      };

      const load = (force) => {
        if (inflight !== null) return;
        if (force !== true && lastTry > 0 && Date.now() - lastTry < BALANCE_MIN_GAP_MS) return;
        read();
      };

      return {
        get: () => state,
        subscribe(listener) {
          listeners.add(listener);
          return () => {
            listeners.delete(listener);
          };
        },
        load,
      };
    }

    /**
     * Create the header chip component.
     * @param t - namespace translate function.
     * @param ctx - client plugin context.
     * @param store - balance store.
     * @returns the chip React component.
     */
    function createChip(t, ctx, store) {
      return function UsageBalanceChip(props) {
        const hostProjection = props === undefined || props === null ? undefined : props.useProjection;
        const useProjection = typeof hostProjection === 'function' ? hostProjection : noProjection;
        const rawUsage = useProjection('tokenUsage');
        const rawPressure = useProjection('contextPressure');
        const usage = rawUsage === null ? undefined : rawUsage;
        const pressure = rawPressure === null ? undefined : rawPressure;

        const [balance, setBalance] = React.useState(store.get);
        const dialogRef = React.useRef(null);
        // One stylesheet element per mount instead of a fresh <style> on every render.
        const styleNode = React.useMemo(() => h('style', null, STYLE), []);

        React.useEffect(() => store.subscribe(() => {
          setBalance(store.get());
        }), []);

        React.useEffect(() => {
          store.load();
          const timer = window.setInterval(() => {
            if (document.visibilityState === 'visible') store.load();
          }, BALANCE_TTL_MS);
          return () => window.clearInterval(timer);
        }, []);

        React.useEffect(() => {
          const account = ctx.get('accountUi');
          if (account === undefined || account === null) return undefined;
          return ctx.on('account-ui/change', () => {
            store.load(true);
          });
        }, []);

        // Sum only when every counter reported a number; a partial report would show a fake total.
        const counters = usage === undefined
          ? undefined
          : [usage.uncachedInputTokens, usage.cacheReadTokens, usage.cacheWriteTokens, usage.outputTokens];
        const counted = counters !== undefined
          && counters.every((value) => typeof value === 'number' && Number.isFinite(value));
        const total = counted ? counters[0] + counters[1] + counters[2] + counters[3] : undefined;
        const usedContext = pressure !== undefined && typeof pressure.projectedTokens === 'number'
          ? pressure.projectedTokens
          : pressure !== undefined && typeof pressure.pressureTokens === 'number'
            ? pressure.pressureTokens
            : undefined;
        const contextWindow = pressure !== undefined && typeof pressure.contextWindow === 'number'
          ? pressure.contextWindow
          : undefined;
        const ratio = usedContext !== undefined && contextWindow !== undefined && contextWindow > 0
          ? Math.min(1, usedContext / contextWindow)
          : undefined;
        const contextLabel = ratio !== undefined
          ? '~' + Math.round(ratio * 100) + '%'
          : usedContext === undefined ? '—' : '~' + formatCount(usedContext);

        const tokensLabel = total === undefined ? '—' : formatCount(total);
        const balanceLabel = balance.wallets.length === 0
          ? '—'
          : balance.wallets
            .map((wallet) => formatAmount(wallet.balance, wallet.currency))
            .join(' + ');

        const open = () => {
          store.load();
          const node = dialogRef.current;
          if (node === null) return;
          if (typeof node.showModal === 'function') {
            if (node.open !== true) node.showModal();
            return;
          }
          node.setAttribute('open', '');
        };
        const close = () => {
          const node = dialogRef.current;
          if (node !== null && typeof node.close === 'function' && node.open === true) node.close();
        };

        const row = (label, value, strong) => h('div', { className: 'ub-row' },
          h('span', { className: 'ub-label' }, label),
          h('span', { className: strong === true ? 'ub-value-strong' : 'ub-value' }, value),
        );

        const contextBody = usedContext === undefined
          ? h('p', { className: 'ub-empty' }, t('context.empty'))
          : h('div', null,
            h('div', { className: 'ub-bar-label' },
              h('span', null, contextLabel),
              h('span', { className: 'ub-label' },
                contextWindow === undefined
                  ? ''
                  : '~' + formatCount(usedContext) + ' / ' + formatCount(contextWindow)),
            ),
            ratio === undefined ? null : h('div', { className: 'ub-bar' },
              h('div', {
                className: ratio >= 0.85 ? 'ub-bar-fill ub-bar-fill-warn' : 'ub-bar-fill',
                style: { width: (ratio > 0 ? Math.max(2, Math.round(ratio * 100)) : 0) + '%' },
              }),
            ),
            pressure !== undefined && typeof pressure.pressureTokens === 'number'
              ? row(t('context.pressure'), '~' + formatCount(pressure.pressureTokens))
              : null,
          );

        const sessionBody = usage === undefined
          ? h('p', { className: 'ub-empty' }, '—')
          : h('div', null,
            row(t('session.uncachedInput'), formatCount(usage.uncachedInputTokens)),
            row(t('session.cacheRead'), formatCount(usage.cacheReadTokens)),
            row(t('session.cacheWrite'), formatCount(usage.cacheWriteTokens)),
            row(t('session.output'), formatCount(usage.outputTokens)),
            row(t('session.total'), formatCount(total), true),
          );

        const walletRows = [];
        for (const wallet of balance.wallets) {
          walletRows.push(row(t('balance.credit') + ' · ' + wallet.currency,
            formatAmount(wallet.balance, wallet.currency), true));
        }
        for (const wallet of balance.bonusWallets) {
          walletRows.push(row(t('balance.bonus') + ' · ' + wallet.currency,
            formatAmount(wallet.balance, wallet.currency)));
        }
        let balanceBody;
        if (walletRows.length > 0) {
          balanceBody = h('div', null,
            balance.stale === true ? h('p', { className: 'ub-note ub-note-warn' }, t('balance.stale')) : null,
            h('div', null, ...walletRows),
          );
        } else if (balance.status === 'signed-out') {
          balanceBody = h('p', { className: 'ub-empty' }, t('balance.signedOut'));
        } else if (balance.status === 'unavailable') {
          balanceBody = h('p', { className: 'ub-empty' }, t('balance.unavailable'));
        } else if (balance.status === 'failed') {
          balanceBody = h('p', { className: 'ub-empty' }, t('balance.failed'));
        } else if (balance.status === 'ready') {
          balanceBody = h('p', { className: 'ub-empty' }, t('balance.empty'));
        } else {
          balanceBody = h('p', { className: 'ub-empty' }, t('balance.loading'));
        }

        const refreshed = balance.status === 'ready' && balance.at > 0
          ? t('balance.updated') + ' ' + new Date(balance.at).toLocaleTimeString()
          : '';
        const chipTitle = t('chip.tokens') + ' ' + tokensLabel
          + ' · ' + t('chip.balance') + ' ' + balanceLabel
          + ' · ' + t('chip.context') + ' ' + contextLabel;

        return h('div', { className: 'ub-root' },
          styleNode,
          h('button', {
            type: 'button',
            className: 'ub-chip',
            onClick: open,
            'aria-label': t('chip.label') + ': ' + chipTitle,
            title: chipTitle,
          },
            h('span', { className: 'ub-chip-cell ub-chip-tokens' },
              h('span', { className: 'ub-chip-label' }, t('chip.tokens')),
              h('span', { className: 'ub-chip-value' }, tokensLabel),
            ),
            h('span', { className: 'ub-sep', 'aria-hidden': true }),
            h('span', { className: 'ub-chip-cell ub-chip-balance' },
              h('span', { className: 'ub-chip-label' }, t('chip.balance')),
              h('span', { className: 'ub-chip-value' }, balanceLabel),
            ),
          ),
          h('dialog', {
            ref: dialogRef,
            className: 'ub-dialog',
            'aria-labelledby': 'ub-dialog-title',
            onClick: (event) => {
              if (event.target === dialogRef.current) close();
            },
          },
            h('div', { className: 'ub-dialog-head' },
              h('h2', { className: 'ub-dialog-title', id: 'ub-dialog-title' }, t('dialog.title')),
              h('button', {
                type: 'button',
                className: 'ub-close',
                onClick: close,
                'aria-label': t('dialog.close'),
              },
                h('svg', {
                  viewBox: '0 0 16 16', width: 14, height: 14, fill: 'none',
                  stroke: 'currentColor', strokeWidth: 1.5, strokeLinecap: 'round', 'aria-hidden': true,
                }, h('path', { d: 'M4 4l8 8M12 4l-8 8' })),
              ),
            ),
            h('div', { className: 'ub-dialog-body' },
              h('section', { className: 'ub-section' },
                h('h3', { className: 'ub-section-title' }, t('section.context')),
                contextBody,
                h('p', { className: 'ub-note' }, t('context.note')),
              ),
              h('section', { className: 'ub-section' },
                h('h3', { className: 'ub-section-title' }, t('section.session')),
                sessionBody,
                h('p', { className: 'ub-note' }, t('session.note')),
              ),
              h('section', { className: 'ub-section' },
                h('h3', { className: 'ub-section-title' }, t('section.balance')),
                balanceBody,
              ),
            ),
            h('div', { className: 'ub-dialog-foot' },
              h('span', { className: 'ub-foot-meta' }, refreshed),
              h('span', { className: 'ub-spacer' }),
              h('button', {
                type: 'button',
                className: 'ub-button',
                disabled: balance.status === 'loading',
                onClick: () => {
                  store.load(true);
                },
              }, balance.status === 'loading' ? t('balance.refreshing') : t('balance.refresh')),
            ),
          ),
        );
      };
    }

    return {
      inject: ['slots', 'locale'],
      apply(ctx) {
        ctx.effect(() => ctx.locale.register(NAMESPACE, 'en', EN), 'usage-balance: english dictionary');
        ctx.effect(() => ctx.locale.register(NAMESPACE, 'zh', ZH), 'usage-balance: chinese dictionary');

        const t = ctx.locale.bind(NAMESPACE);
        const store = createBalanceStore(ctx, ctx.locale);
        const Chip = createChip(t, ctx, store);

        ctx.effect(() => ctx.slots.inject('conversation.session.header.utilities', () => ctx.slots.register({
          name: 'conversation.session.header.utilities',
          id: 'usage-balance',
          order: 0,
          label: () => t('chip.label'),
        }, Chip)), 'usage-balance: header chip');
      },
    };
  },
});
