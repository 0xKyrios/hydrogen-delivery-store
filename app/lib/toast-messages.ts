import {toast} from 'sonner';
import {CART_WARNING_MESSAGES} from '~/lib/constants/cartMessages';

const TOAST_DURATIONS = {
  success: 3000,
  info: 4000,
  warning: 5000,
  error: 8000,
} as const;

type ToastLevel = keyof typeof TOAST_DURATIONS;

type ToastMessage = {
  message: string;
  description?: string;
  type: ToastLevel;
  duration?: number;
};

const invokeToast = ({message, description, type, duration}: ToastMessage) => {
  const timeout = duration ?? TOAST_DURATIONS[type];

  switch (type) {
    case 'success':
      return toast.success(message, {description, duration: timeout});
    case 'info':
      return toast.info(message, {description, duration: timeout});
    case 'warning':
      return toast.warning(message, {description, duration: timeout});
    default:
      return toast.error(message, {description, duration: timeout});
  }
};

const formatQuantity = (quantity: number) =>
  quantity > 1 ? `${quantity} items` : '1 item';

export const TOAST_MESSAGES = {
  CART: {
    ADD_SUCCESS: (quantity: number): ToastMessage => ({
      message: 'Added to order',
      description: formatQuantity(quantity),
      type: 'success',
    }),
    ADD_SUCCESS_WITH_NAME: (productName: string): ToastMessage => ({
      message: 'Added to order',
      description: productName,
      type: 'success',
    }),
    ADD_ERROR: {
      message: 'Failed to add to order. Please try again.',
      type: 'error',
    },
    REMOVE_SUCCESS: {
      message: 'Removed from order.',
      type: 'success',
    },
    REMOVE_ERROR: {
      message: 'Unable to remove item. Refresh and try again.',
      type: 'error',
    },
    UPDATE_ERROR: {
      message: 'Failed to update order. Please try again.',
      type: 'error',
    },
    OUT_OF_STOCK: (): ToastMessage => ({
      message: CART_WARNING_MESSAGES.SOLD_OUT,
      type: 'warning',
    }),
    DELIVERY_FULL: (): ToastMessage => ({
      message: CART_WARNING_MESSAGES.DELIVERY_FULL,
      type: 'warning',
    }),
    QUANTITY_ADJUSTED: (message?: string): ToastMessage => ({
      message: message ?? 'Quantity adjusted. We added the available quantity.',
      type: 'warning',
    }),
    DISCOUNT_NOT_APPLICABLE: (codes: string): ToastMessage => ({
      message: `Discount code "${codes}" is not applicable to your current order`,
      type: 'error',
    }),
    DISCOUNT_APPLIED: {
      message: 'Discount applied',
      type: 'success',
    },
  },
  ORDER: {
    INCOMPLETE_SELECTION: {
      message: 'Choose delivery method, date, and time',
      type: 'warning',
    },
    SELECTION_EXPIRED: {
      message: 'Delivery date is no longer available',
      description: 'Please choose another date.',
      type: 'warning',
    },
    SELECTION_SAVED: {
      message: 'Delivery preferences saved',
      type: 'success',
    },
    SELECTION_ERROR: {
      message: 'Failed to save selection. Please try again.',
      type: 'error',
    },
    VALIDATION_ERROR: {
      message: 'Review your delivery details',
      description: 'Update the highlighted fields before continuing.',
      type: 'warning',
    },
  },
  SYSTEM: {
    NETWORK_ERROR: {
      message: 'Connection error. Please check your connection.',
      type: 'error',
    },
    GENERIC_ERROR: {
      message: 'Something went wrong. Please try again.',
      type: 'error',
    },
  },
} as const;

export const toastCart = {
  addSuccess: (quantity: number) =>
    invokeToast(TOAST_MESSAGES.CART.ADD_SUCCESS(quantity)),
  addSuccessWithName: (productName: string) =>
    invokeToast(TOAST_MESSAGES.CART.ADD_SUCCESS_WITH_NAME(productName)),
  addError: () => invokeToast(TOAST_MESSAGES.CART.ADD_ERROR),
  removeSuccess: () => invokeToast(TOAST_MESSAGES.CART.REMOVE_SUCCESS),
  removeError: () => invokeToast(TOAST_MESSAGES.CART.REMOVE_ERROR),
  updateError: () => invokeToast(TOAST_MESSAGES.CART.UPDATE_ERROR),
  outOfStock: () => invokeToast(TOAST_MESSAGES.CART.OUT_OF_STOCK()),
  deliveryFull: () => invokeToast(TOAST_MESSAGES.CART.DELIVERY_FULL()),
  quantityAdjusted: (message?: string) =>
    invokeToast(TOAST_MESSAGES.CART.QUANTITY_ADJUSTED(message)),
  discountNotApplicable: (codes: string) =>
    invokeToast(TOAST_MESSAGES.CART.DISCOUNT_NOT_APPLICABLE(codes)),
  discountApplied: () => invokeToast(TOAST_MESSAGES.CART.DISCOUNT_APPLIED),
};

export const toastOrder = {
  incompleteSelection: () =>
    invokeToast(TOAST_MESSAGES.ORDER.INCOMPLETE_SELECTION),
  selectionExpired: () => invokeToast(TOAST_MESSAGES.ORDER.SELECTION_EXPIRED),
  selectionSaved: () => invokeToast(TOAST_MESSAGES.ORDER.SELECTION_SAVED),
  selectionError: () => invokeToast(TOAST_MESSAGES.ORDER.SELECTION_ERROR),
  validationError: () => invokeToast(TOAST_MESSAGES.ORDER.VALIDATION_ERROR),
};

export const toastSystem = {
  networkError: () => invokeToast(TOAST_MESSAGES.SYSTEM.NETWORK_ERROR),
  genericError: () => invokeToast(TOAST_MESSAGES.SYSTEM.GENERIC_ERROR),
};

export type {ToastMessage, ToastLevel};
export {TOAST_DURATIONS};
