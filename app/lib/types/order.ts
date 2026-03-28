export type FulfillmentMethod = 'pickup' | 'delivery';
export type TimeSlotId =
  | '09_10'
  | '09_12'
  | '10_11'
  | '10_15'
  | '11_12'
  | '12_13'
  | '13_14'
  | '14_15'
  | '14_18'
  | '15_16'
  | '16_17'
  | '17_18';
export type TimeSlot = TimeSlotId | null;

export interface TimeSlotConfig {
  id: TimeSlotId;
  label: string;
  start: string;
  end: string;
}

export interface FulfillmentConfig {
  label: string;
  timeSlots: TimeSlotConfig[];
}
export type AvailabilityReason =
  | 'blackout'
  | 'cutoff_passed'
  | 'weekday'
  | 'out_of_stock'
  | 'invalid_date'
  | 'system_error'
  | 'seasonal_only'
  | 'not_seasonal_date';

export interface OrderSelection {
  method: FulfillmentMethod | null;
  date: string | null;
  slot: TimeSlot;
}

export interface OrderCookie {
  m: FulfillmentMethod | null;
  d: string | null;
  s: TimeSlot;
}

export interface ProductAvailability {
  available: boolean;
  reason?: AvailabilityReason;
  nextAvailableDate?: string;
  selectedDate?: string;
}

export interface ProductMetafields {
  blackoutDates: string[] | null;
}

export interface ProductWithAvailability {
  availability: ProductAvailability;
  metafields: ProductMetafields;
  tags: string[];
}

export interface CartValidationError {
  type:
    | 'date_invalid'
    | 'cutoff_passed'
    | 'slot_missing'
    | 'no_selection'
    | 'method_missing'
    | 'incomplete_selection'
    | 'anchor_missing';
  message: string;
  suggestedAction:
    | 'change_date'
    | 'select_slot'
    | 'open_selector'
    | 'select_method';
}

export interface CartConflictLine {
  lineId: string;
  title: string;
  quantity: number;
  reason?: AvailabilityReason;
  variantTitle: string;
  selectedOptions: Array<{name: string; value: string}>;
  productTitle: string;
}

export interface ValidationResult {
  isValid: boolean;
  error?: string;
  field?: string;
}

export interface AggregateResult {
  isValid: boolean;
  errors: string[];
  fieldErrors: Record<string, string>;
  warnings: string[];
}

export interface CutoffWindow {
  daysBefore: number;
  hour: number;
  minute: number;
}

export interface OrderLogicConfig {
  timeZone: string;
  fulfillment: {
    delivery: FulfillmentConfig;
    pickup: FulfillmentConfig;
  };
  cutoffs: {
    standard: CutoffWindow;
    fresh: CutoffWindow;
  };
  freshRoastDays: number[];
  /** Maximum months ahead that orders can be placed */
  maxOrderAheadMonths: number;
}
