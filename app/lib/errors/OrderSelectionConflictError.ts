import type {CartConflictLine, OrderSelection} from '~/lib/types/order';

export class OrderSelectionConflictError extends Error {
  conflicts: CartConflictLine[];
  selection: OrderSelection;

  constructor(conflicts: CartConflictLine[], selection: OrderSelection) {
    super('Order selection conflicts detected');
    this.name = 'OrderSelectionConflictError';
    this.conflicts = conflicts;
    this.selection = selection;
  }
}
