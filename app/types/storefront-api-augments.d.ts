/**
 * Type augmentation for Storefront API 2025-10 nested cart lines support.
 *
 * Some Hydrogen type bundles may not include `parent` on CartLineInput.
 * This module extends CartLineInput to support nested cart lines consistently.
 */

declare module '@shopify/hydrogen-react/storefront-api-types' {
  /**
   * Input for specifying the parent of a cart line (nested cart lines).
   * Use either lineId (existing parent) or merchandiseId (parent variant in same request).
   */
  export interface CartLineParentInput {
    /** The cart line ID of an existing parent line */
    lineId?: string;
    /** The variant ID of the parent product (use when adding parent and child together) */
    merchandiseId?: string;
  }

  // Augment the existing CartLineInput interface
  export interface CartLineInput {
    /**
     * Parent relationship for nested cart lines.
     * When set, this line becomes a child of the specified parent.
     * Children are automatically removed when the parent is removed.
     */
    parent?: CartLineParentInput;
  }
}

export {};
