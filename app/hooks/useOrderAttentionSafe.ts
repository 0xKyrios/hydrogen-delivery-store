import {useOrderAttention} from '~/components/OrderAttentionProvider';
import {useContextSafe} from '~/lib/utils/useContextSafe';

const ORDER_ATTENTION_FALLBACK = {
  focusCell: () => {},
  focusFirstInvalidCell: () => {},
  clearAttention: () => {},
  attention: null,
} as const;

export function useOrderAttentionSafe() {
  return useContextSafe(useOrderAttention, ORDER_ATTENTION_FALLBACK);
}
