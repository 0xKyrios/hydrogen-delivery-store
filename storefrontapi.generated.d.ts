/* eslint-disable eslint-comments/disable-enable-pair */
/* eslint-disable eslint-comments/no-unlimited-disable */
/* eslint-disable */
import type * as StorefrontAPI from '@shopify/hydrogen/storefront-api-types';

export type GetActiveBannersQueryVariables = StorefrontAPI.Exact<{
  [key: string]: never;
}>;

export type GetActiveBannersQuery = {
  metaobjects: {
    nodes: Array<
      Pick<StorefrontAPI.Metaobject, 'id'> & {
        message?: StorefrontAPI.Maybe<
          Pick<StorefrontAPI.MetaobjectField, 'value'>
        >;
        startDate?: StorefrontAPI.Maybe<
          Pick<StorefrontAPI.MetaobjectField, 'value'>
        >;
        endDate?: StorefrontAPI.Maybe<
          Pick<StorefrontAPI.MetaobjectField, 'value'>
        >;
      }
    >;
  };
};

export type BlogCategoryQueryVariables = StorefrontAPI.Exact<{
  language?: StorefrontAPI.InputMaybe<StorefrontAPI.LanguageCode>;
  blogHandle: StorefrontAPI.Scalars['String']['input'];
  first?: StorefrontAPI.InputMaybe<StorefrontAPI.Scalars['Int']['input']>;
  last?: StorefrontAPI.InputMaybe<StorefrontAPI.Scalars['Int']['input']>;
  startCursor?: StorefrontAPI.InputMaybe<
    StorefrontAPI.Scalars['String']['input']
  >;
  endCursor?: StorefrontAPI.InputMaybe<
    StorefrontAPI.Scalars['String']['input']
  >;
}>;

export type BlogCategoryQuery = {
  blog?: StorefrontAPI.Maybe<
    Pick<StorefrontAPI.Blog, 'title' | 'handle'> & {
      seo?: StorefrontAPI.Maybe<
        Pick<StorefrontAPI.Seo, 'title' | 'description'>
      >;
      articles: {
        nodes: Array<
          Pick<
            StorefrontAPI.Article,
            'excerpt' | 'handle' | 'id' | 'publishedAt' | 'title' | 'tags'
          > & {
            image?: StorefrontAPI.Maybe<
              Pick<
                StorefrontAPI.Image,
                'id' | 'altText' | 'url' | 'width' | 'height'
              >
            >;
            blog: Pick<StorefrontAPI.Blog, 'handle'>;
            authorV2?: StorefrontAPI.Maybe<
              Pick<StorefrontAPI.ArticleAuthor, 'name'>
            >;
          }
        >;
        pageInfo: Pick<
          StorefrontAPI.PageInfo,
          'hasPreviousPage' | 'hasNextPage' | 'endCursor' | 'startCursor'
        >;
      };
    }
  >;
};

export type ArticleItemFragment = Pick<
  StorefrontAPI.Article,
  'excerpt' | 'handle' | 'id' | 'publishedAt' | 'title' | 'tags'
> & {
  image?: StorefrontAPI.Maybe<
    Pick<StorefrontAPI.Image, 'id' | 'altText' | 'url' | 'width' | 'height'>
  >;
  blog: Pick<StorefrontAPI.Blog, 'handle'>;
  authorV2?: StorefrontAPI.Maybe<Pick<StorefrontAPI.ArticleAuthor, 'name'>>;
};

export type BlogArticleQueryVariables = StorefrontAPI.Exact<{
  articleHandle: StorefrontAPI.Scalars['String']['input'];
  blogHandle: StorefrontAPI.Scalars['String']['input'];
  country?: StorefrontAPI.InputMaybe<StorefrontAPI.CountryCode>;
  language?: StorefrontAPI.InputMaybe<StorefrontAPI.LanguageCode>;
}>;

export type BlogArticleQuery = {
  blog?: StorefrontAPI.Maybe<
    Pick<StorefrontAPI.Blog, 'handle'> & {
      articleByHandle?: StorefrontAPI.Maybe<
        Pick<
          StorefrontAPI.Article,
          | 'handle'
          | 'title'
          | 'contentHtml'
          | 'excerpt'
          | 'excerptHtml'
          | 'publishedAt'
          | 'tags'
          | 'onlineStoreUrl'
        > & {
          image?: StorefrontAPI.Maybe<
            Pick<
              StorefrontAPI.Image,
              'id' | 'altText' | 'url' | 'width' | 'height'
            >
          >;
          seo?: StorefrontAPI.Maybe<
            Pick<StorefrontAPI.Seo, 'description' | 'title'>
          >;
          blog: Pick<StorefrontAPI.Blog, 'handle'>;
          authorV2?: StorefrontAPI.Maybe<
            Pick<StorefrontAPI.ArticleAuthor, 'name' | 'firstName' | 'lastName'>
          >;
          metafields: Array<
            StorefrontAPI.Maybe<
              Pick<
                StorefrontAPI.Metafield,
                'namespace' | 'key' | 'value' | 'type'
              >
            >
          >;
        }
      >;
    }
  >;
};

export type CartLinesAddMutationVariables = StorefrontAPI.Exact<{
  cartId: StorefrontAPI.Scalars['ID']['input'];
  lines: Array<StorefrontAPI.CartLineInput> | StorefrontAPI.CartLineInput;
  country?: StorefrontAPI.InputMaybe<StorefrontAPI.CountryCode>;
  language?: StorefrontAPI.InputMaybe<StorefrontAPI.LanguageCode>;
}>;

export type CartLinesAddMutation = {
  cartLinesAdd?: StorefrontAPI.Maybe<{
    cart?: StorefrontAPI.Maybe<
      Pick<
        StorefrontAPI.Cart,
        'updatedAt' | 'id' | 'checkoutUrl' | 'totalQuantity' | 'note'
      > & {
        buyerIdentity: Pick<
          StorefrontAPI.CartBuyerIdentity,
          'countryCode' | 'email' | 'phone'
        > & {
          customer?: StorefrontAPI.Maybe<
            Pick<
              StorefrontAPI.Customer,
              'id' | 'email' | 'firstName' | 'lastName' | 'displayName'
            >
          >;
        };
        lines: {
          nodes: Array<
            | (Pick<StorefrontAPI.CartLine, 'id' | 'quantity'> & {
                attributes: Array<
                  Pick<StorefrontAPI.Attribute, 'key' | 'value'>
                >;
                cost: {
                  totalAmount: Pick<
                    StorefrontAPI.MoneyV2,
                    'currencyCode' | 'amount'
                  >;
                  amountPerQuantity: Pick<
                    StorefrontAPI.MoneyV2,
                    'currencyCode' | 'amount'
                  >;
                  compareAtAmountPerQuantity?: StorefrontAPI.Maybe<
                    Pick<StorefrontAPI.MoneyV2, 'currencyCode' | 'amount'>
                  >;
                  subtotalAmount: Pick<
                    StorefrontAPI.MoneyV2,
                    'currencyCode' | 'amount'
                  >;
                };
                discountAllocations: Array<
                  | (Pick<
                      StorefrontAPI.CartAutomaticDiscountAllocation,
                      'title' | 'targetType'
                    > & {
                      discountedAmount: Pick<
                        StorefrontAPI.MoneyV2,
                        'currencyCode' | 'amount'
                      >;
                    })
                  | (Pick<
                      StorefrontAPI.CartCodeDiscountAllocation,
                      'code' | 'targetType'
                    > & {
                      discountedAmount: Pick<
                        StorefrontAPI.MoneyV2,
                        'currencyCode' | 'amount'
                      >;
                    })
                  | (Pick<
                      StorefrontAPI.CartCustomDiscountAllocation,
                      'targetType'
                    > & {
                      discountedAmount: Pick<
                        StorefrontAPI.MoneyV2,
                        'currencyCode' | 'amount'
                      >;
                    })
                >;
                merchandise: Pick<
                  StorefrontAPI.ProductVariant,
                  | 'id'
                  | 'sku'
                  | 'availableForSale'
                  | 'requiresShipping'
                  | 'title'
                  | 'requiresComponents'
                > & {
                  compareAtPrice?: StorefrontAPI.Maybe<
                    Pick<StorefrontAPI.MoneyV2, 'currencyCode' | 'amount'>
                  >;
                  price: Pick<StorefrontAPI.MoneyV2, 'currencyCode' | 'amount'>;
                  image?: StorefrontAPI.Maybe<
                    Pick<
                      StorefrontAPI.Image,
                      'id' | 'url' | 'altText' | 'width' | 'height'
                    >
                  >;
                  product: Pick<
                    StorefrontAPI.Product,
                    'handle' | 'title' | 'id' | 'vendor' | 'tags'
                  > & {
                    metafields: Array<
                      StorefrontAPI.Maybe<
                        Pick<
                          StorefrontAPI.Metafield,
                          'key' | 'value' | 'namespace'
                        >
                      >
                    >;
                  };
                  selectedOptions: Array<
                    Pick<StorefrontAPI.SelectedOption, 'name' | 'value'>
                  >;
                  components: {
                    nodes: Array<
                      Pick<
                        StorefrontAPI.ProductVariantComponent,
                        'quantity'
                      > & {
                        productVariant: Pick<
                          StorefrontAPI.ProductVariant,
                          'id' | 'title'
                        > & {
                          image?: StorefrontAPI.Maybe<
                            Pick<StorefrontAPI.Image, 'url' | 'altText'>
                          >;
                          product: Pick<
                            StorefrontAPI.Product,
                            'handle' | 'title'
                          >;
                        };
                      }
                    >;
                  };
                };
              })
            | (Pick<
                StorefrontAPI.ComponentizableCartLine,
                'id' | 'quantity'
              > & {
                lineComponents: Array<
                  Pick<StorefrontAPI.CartLine, 'id' | 'quantity'> & {
                    merchandise: Pick<
                      StorefrontAPI.ProductVariant,
                      'id' | 'title'
                    > & {
                      image?: StorefrontAPI.Maybe<
                        Pick<StorefrontAPI.Image, 'url' | 'altText'>
                      >;
                      product: Pick<StorefrontAPI.Product, 'title' | 'handle'>;
                    };
                  }
                >;
                attributes: Array<
                  Pick<StorefrontAPI.Attribute, 'key' | 'value'>
                >;
                cost: {
                  totalAmount: Pick<
                    StorefrontAPI.MoneyV2,
                    'currencyCode' | 'amount'
                  >;
                  amountPerQuantity: Pick<
                    StorefrontAPI.MoneyV2,
                    'currencyCode' | 'amount'
                  >;
                  compareAtAmountPerQuantity?: StorefrontAPI.Maybe<
                    Pick<StorefrontAPI.MoneyV2, 'currencyCode' | 'amount'>
                  >;
                  subtotalAmount: Pick<
                    StorefrontAPI.MoneyV2,
                    'currencyCode' | 'amount'
                  >;
                };
                discountAllocations: Array<
                  | (Pick<
                      StorefrontAPI.CartAutomaticDiscountAllocation,
                      'title' | 'targetType'
                    > & {
                      discountedAmount: Pick<
                        StorefrontAPI.MoneyV2,
                        'currencyCode' | 'amount'
                      >;
                    })
                  | (Pick<
                      StorefrontAPI.CartCodeDiscountAllocation,
                      'code' | 'targetType'
                    > & {
                      discountedAmount: Pick<
                        StorefrontAPI.MoneyV2,
                        'currencyCode' | 'amount'
                      >;
                    })
                  | (Pick<
                      StorefrontAPI.CartCustomDiscountAllocation,
                      'targetType'
                    > & {
                      discountedAmount: Pick<
                        StorefrontAPI.MoneyV2,
                        'currencyCode' | 'amount'
                      >;
                    })
                >;
                merchandise: Pick<
                  StorefrontAPI.ProductVariant,
                  | 'id'
                  | 'sku'
                  | 'availableForSale'
                  | 'requiresShipping'
                  | 'title'
                  | 'requiresComponents'
                > & {
                  compareAtPrice?: StorefrontAPI.Maybe<
                    Pick<StorefrontAPI.MoneyV2, 'currencyCode' | 'amount'>
                  >;
                  price: Pick<StorefrontAPI.MoneyV2, 'currencyCode' | 'amount'>;
                  image?: StorefrontAPI.Maybe<
                    Pick<
                      StorefrontAPI.Image,
                      'id' | 'url' | 'altText' | 'width' | 'height'
                    >
                  >;
                  product: Pick<
                    StorefrontAPI.Product,
                    'handle' | 'title' | 'id' | 'vendor' | 'tags'
                  > & {
                    metafields: Array<
                      StorefrontAPI.Maybe<
                        Pick<
                          StorefrontAPI.Metafield,
                          'key' | 'value' | 'namespace'
                        >
                      >
                    >;
                  };
                  selectedOptions: Array<
                    Pick<StorefrontAPI.SelectedOption, 'name' | 'value'>
                  >;
                  components: {
                    nodes: Array<
                      Pick<
                        StorefrontAPI.ProductVariantComponent,
                        'quantity'
                      > & {
                        productVariant: Pick<
                          StorefrontAPI.ProductVariant,
                          'id' | 'title'
                        > & {
                          image?: StorefrontAPI.Maybe<
                            Pick<StorefrontAPI.Image, 'url' | 'altText'>
                          >;
                          product: Pick<
                            StorefrontAPI.Product,
                            'handle' | 'title'
                          >;
                        };
                      }
                    >;
                  };
                };
              })
          >;
        };
        cost: {
          subtotalAmount: Pick<
            StorefrontAPI.MoneyV2,
            'currencyCode' | 'amount'
          >;
          totalAmount: Pick<StorefrontAPI.MoneyV2, 'currencyCode' | 'amount'>;
        };
        deliveryGroups: {
          nodes: Array<{
            selectedDeliveryOption?: StorefrontAPI.Maybe<
              Pick<StorefrontAPI.CartDeliveryOption, 'title'> & {
                estimatedCost: Pick<
                  StorefrontAPI.MoneyV2,
                  'currencyCode' | 'amount'
                >;
              }
            >;
          }>;
        };
        attributes: Array<Pick<StorefrontAPI.Attribute, 'key' | 'value'>>;
        discountCodes: Array<
          Pick<StorefrontAPI.CartDiscountCode, 'code' | 'applicable'>
        >;
        discountAllocations: Array<
          | (Pick<
              StorefrontAPI.CartAutomaticDiscountAllocation,
              'targetType'
            > & {
              discountedAmount: Pick<
                StorefrontAPI.MoneyV2,
                'currencyCode' | 'amount'
              >;
            })
          | (Pick<StorefrontAPI.CartCodeDiscountAllocation, 'targetType'> & {
              discountedAmount: Pick<
                StorefrontAPI.MoneyV2,
                'currencyCode' | 'amount'
              >;
            })
          | (Pick<StorefrontAPI.CartCustomDiscountAllocation, 'targetType'> & {
              discountedAmount: Pick<
                StorefrontAPI.MoneyV2,
                'currencyCode' | 'amount'
              >;
            })
        >;
        appliedGiftCards: Array<
          Pick<StorefrontAPI.AppliedGiftCard, 'id' | 'lastCharacters'> & {
            amountUsed: Pick<StorefrontAPI.MoneyV2, 'currencyCode' | 'amount'>;
            balance: Pick<StorefrontAPI.MoneyV2, 'currencyCode' | 'amount'>;
          }
        >;
      }
    >;
    userErrors: Array<Pick<StorefrontAPI.CartUserError, 'field' | 'message'>>;
    warnings: Array<
      Pick<StorefrontAPI.CartWarning, 'code' | 'message' | 'target'>
    >;
  }>;
};

export type CartCreateMutationVariables = StorefrontAPI.Exact<{
  input: StorefrontAPI.CartInput;
  country?: StorefrontAPI.InputMaybe<StorefrontAPI.CountryCode>;
  language?: StorefrontAPI.InputMaybe<StorefrontAPI.LanguageCode>;
}>;

export type CartCreateMutation = {
  cartCreate?: StorefrontAPI.Maybe<{
    cart?: StorefrontAPI.Maybe<
      Pick<
        StorefrontAPI.Cart,
        'updatedAt' | 'id' | 'checkoutUrl' | 'totalQuantity' | 'note'
      > & {
        buyerIdentity: Pick<
          StorefrontAPI.CartBuyerIdentity,
          'countryCode' | 'email' | 'phone'
        > & {
          customer?: StorefrontAPI.Maybe<
            Pick<
              StorefrontAPI.Customer,
              'id' | 'email' | 'firstName' | 'lastName' | 'displayName'
            >
          >;
        };
        lines: {
          nodes: Array<
            | (Pick<StorefrontAPI.CartLine, 'id' | 'quantity'> & {
                attributes: Array<
                  Pick<StorefrontAPI.Attribute, 'key' | 'value'>
                >;
                cost: {
                  totalAmount: Pick<
                    StorefrontAPI.MoneyV2,
                    'currencyCode' | 'amount'
                  >;
                  amountPerQuantity: Pick<
                    StorefrontAPI.MoneyV2,
                    'currencyCode' | 'amount'
                  >;
                  compareAtAmountPerQuantity?: StorefrontAPI.Maybe<
                    Pick<StorefrontAPI.MoneyV2, 'currencyCode' | 'amount'>
                  >;
                  subtotalAmount: Pick<
                    StorefrontAPI.MoneyV2,
                    'currencyCode' | 'amount'
                  >;
                };
                discountAllocations: Array<
                  | (Pick<
                      StorefrontAPI.CartAutomaticDiscountAllocation,
                      'title' | 'targetType'
                    > & {
                      discountedAmount: Pick<
                        StorefrontAPI.MoneyV2,
                        'currencyCode' | 'amount'
                      >;
                    })
                  | (Pick<
                      StorefrontAPI.CartCodeDiscountAllocation,
                      'code' | 'targetType'
                    > & {
                      discountedAmount: Pick<
                        StorefrontAPI.MoneyV2,
                        'currencyCode' | 'amount'
                      >;
                    })
                  | (Pick<
                      StorefrontAPI.CartCustomDiscountAllocation,
                      'targetType'
                    > & {
                      discountedAmount: Pick<
                        StorefrontAPI.MoneyV2,
                        'currencyCode' | 'amount'
                      >;
                    })
                >;
                merchandise: Pick<
                  StorefrontAPI.ProductVariant,
                  | 'id'
                  | 'sku'
                  | 'availableForSale'
                  | 'requiresShipping'
                  | 'title'
                  | 'requiresComponents'
                > & {
                  compareAtPrice?: StorefrontAPI.Maybe<
                    Pick<StorefrontAPI.MoneyV2, 'currencyCode' | 'amount'>
                  >;
                  price: Pick<StorefrontAPI.MoneyV2, 'currencyCode' | 'amount'>;
                  image?: StorefrontAPI.Maybe<
                    Pick<
                      StorefrontAPI.Image,
                      'id' | 'url' | 'altText' | 'width' | 'height'
                    >
                  >;
                  product: Pick<
                    StorefrontAPI.Product,
                    'handle' | 'title' | 'id' | 'vendor' | 'tags'
                  > & {
                    metafields: Array<
                      StorefrontAPI.Maybe<
                        Pick<
                          StorefrontAPI.Metafield,
                          'key' | 'value' | 'namespace'
                        >
                      >
                    >;
                  };
                  selectedOptions: Array<
                    Pick<StorefrontAPI.SelectedOption, 'name' | 'value'>
                  >;
                  components: {
                    nodes: Array<
                      Pick<
                        StorefrontAPI.ProductVariantComponent,
                        'quantity'
                      > & {
                        productVariant: Pick<
                          StorefrontAPI.ProductVariant,
                          'id' | 'title'
                        > & {
                          image?: StorefrontAPI.Maybe<
                            Pick<StorefrontAPI.Image, 'url' | 'altText'>
                          >;
                          product: Pick<
                            StorefrontAPI.Product,
                            'handle' | 'title'
                          >;
                        };
                      }
                    >;
                  };
                };
              })
            | (Pick<
                StorefrontAPI.ComponentizableCartLine,
                'id' | 'quantity'
              > & {
                lineComponents: Array<
                  Pick<StorefrontAPI.CartLine, 'id' | 'quantity'> & {
                    merchandise: Pick<
                      StorefrontAPI.ProductVariant,
                      'id' | 'title'
                    > & {
                      image?: StorefrontAPI.Maybe<
                        Pick<StorefrontAPI.Image, 'url' | 'altText'>
                      >;
                      product: Pick<StorefrontAPI.Product, 'title' | 'handle'>;
                    };
                  }
                >;
                attributes: Array<
                  Pick<StorefrontAPI.Attribute, 'key' | 'value'>
                >;
                cost: {
                  totalAmount: Pick<
                    StorefrontAPI.MoneyV2,
                    'currencyCode' | 'amount'
                  >;
                  amountPerQuantity: Pick<
                    StorefrontAPI.MoneyV2,
                    'currencyCode' | 'amount'
                  >;
                  compareAtAmountPerQuantity?: StorefrontAPI.Maybe<
                    Pick<StorefrontAPI.MoneyV2, 'currencyCode' | 'amount'>
                  >;
                  subtotalAmount: Pick<
                    StorefrontAPI.MoneyV2,
                    'currencyCode' | 'amount'
                  >;
                };
                discountAllocations: Array<
                  | (Pick<
                      StorefrontAPI.CartAutomaticDiscountAllocation,
                      'title' | 'targetType'
                    > & {
                      discountedAmount: Pick<
                        StorefrontAPI.MoneyV2,
                        'currencyCode' | 'amount'
                      >;
                    })
                  | (Pick<
                      StorefrontAPI.CartCodeDiscountAllocation,
                      'code' | 'targetType'
                    > & {
                      discountedAmount: Pick<
                        StorefrontAPI.MoneyV2,
                        'currencyCode' | 'amount'
                      >;
                    })
                  | (Pick<
                      StorefrontAPI.CartCustomDiscountAllocation,
                      'targetType'
                    > & {
                      discountedAmount: Pick<
                        StorefrontAPI.MoneyV2,
                        'currencyCode' | 'amount'
                      >;
                    })
                >;
                merchandise: Pick<
                  StorefrontAPI.ProductVariant,
                  | 'id'
                  | 'sku'
                  | 'availableForSale'
                  | 'requiresShipping'
                  | 'title'
                  | 'requiresComponents'
                > & {
                  compareAtPrice?: StorefrontAPI.Maybe<
                    Pick<StorefrontAPI.MoneyV2, 'currencyCode' | 'amount'>
                  >;
                  price: Pick<StorefrontAPI.MoneyV2, 'currencyCode' | 'amount'>;
                  image?: StorefrontAPI.Maybe<
                    Pick<
                      StorefrontAPI.Image,
                      'id' | 'url' | 'altText' | 'width' | 'height'
                    >
                  >;
                  product: Pick<
                    StorefrontAPI.Product,
                    'handle' | 'title' | 'id' | 'vendor' | 'tags'
                  > & {
                    metafields: Array<
                      StorefrontAPI.Maybe<
                        Pick<
                          StorefrontAPI.Metafield,
                          'key' | 'value' | 'namespace'
                        >
                      >
                    >;
                  };
                  selectedOptions: Array<
                    Pick<StorefrontAPI.SelectedOption, 'name' | 'value'>
                  >;
                  components: {
                    nodes: Array<
                      Pick<
                        StorefrontAPI.ProductVariantComponent,
                        'quantity'
                      > & {
                        productVariant: Pick<
                          StorefrontAPI.ProductVariant,
                          'id' | 'title'
                        > & {
                          image?: StorefrontAPI.Maybe<
                            Pick<StorefrontAPI.Image, 'url' | 'altText'>
                          >;
                          product: Pick<
                            StorefrontAPI.Product,
                            'handle' | 'title'
                          >;
                        };
                      }
                    >;
                  };
                };
              })
          >;
        };
        cost: {
          subtotalAmount: Pick<
            StorefrontAPI.MoneyV2,
            'currencyCode' | 'amount'
          >;
          totalAmount: Pick<StorefrontAPI.MoneyV2, 'currencyCode' | 'amount'>;
        };
        deliveryGroups: {
          nodes: Array<{
            selectedDeliveryOption?: StorefrontAPI.Maybe<
              Pick<StorefrontAPI.CartDeliveryOption, 'title'> & {
                estimatedCost: Pick<
                  StorefrontAPI.MoneyV2,
                  'currencyCode' | 'amount'
                >;
              }
            >;
          }>;
        };
        attributes: Array<Pick<StorefrontAPI.Attribute, 'key' | 'value'>>;
        discountCodes: Array<
          Pick<StorefrontAPI.CartDiscountCode, 'code' | 'applicable'>
        >;
        discountAllocations: Array<
          | (Pick<
              StorefrontAPI.CartAutomaticDiscountAllocation,
              'targetType'
            > & {
              discountedAmount: Pick<
                StorefrontAPI.MoneyV2,
                'currencyCode' | 'amount'
              >;
            })
          | (Pick<StorefrontAPI.CartCodeDiscountAllocation, 'targetType'> & {
              discountedAmount: Pick<
                StorefrontAPI.MoneyV2,
                'currencyCode' | 'amount'
              >;
            })
          | (Pick<StorefrontAPI.CartCustomDiscountAllocation, 'targetType'> & {
              discountedAmount: Pick<
                StorefrontAPI.MoneyV2,
                'currencyCode' | 'amount'
              >;
            })
        >;
        appliedGiftCards: Array<
          Pick<StorefrontAPI.AppliedGiftCard, 'id' | 'lastCharacters'> & {
            amountUsed: Pick<StorefrontAPI.MoneyV2, 'currencyCode' | 'amount'>;
            balance: Pick<StorefrontAPI.MoneyV2, 'currencyCode' | 'amount'>;
          }
        >;
      }
    >;
    userErrors: Array<Pick<StorefrontAPI.CartUserError, 'field' | 'message'>>;
    warnings: Array<
      Pick<StorefrontAPI.CartWarning, 'code' | 'message' | 'target'>
    >;
  }>;
};

export type CartGiftCardCodesUpdateMutationVariables = StorefrontAPI.Exact<{
  cartId: StorefrontAPI.Scalars['ID']['input'];
  giftCardCodes:
    | Array<StorefrontAPI.Scalars['String']['input']>
    | StorefrontAPI.Scalars['String']['input'];
}>;

export type CartGiftCardCodesUpdateMutation = {
  cartGiftCardCodesUpdate?: StorefrontAPI.Maybe<{
    cart?: StorefrontAPI.Maybe<
      Pick<
        StorefrontAPI.Cart,
        'updatedAt' | 'id' | 'checkoutUrl' | 'totalQuantity' | 'note'
      > & {
        buyerIdentity: Pick<
          StorefrontAPI.CartBuyerIdentity,
          'countryCode' | 'email' | 'phone'
        > & {
          customer?: StorefrontAPI.Maybe<
            Pick<
              StorefrontAPI.Customer,
              'id' | 'email' | 'firstName' | 'lastName' | 'displayName'
            >
          >;
        };
        lines: {
          nodes: Array<
            | (Pick<StorefrontAPI.CartLine, 'id' | 'quantity'> & {
                attributes: Array<
                  Pick<StorefrontAPI.Attribute, 'key' | 'value'>
                >;
                cost: {
                  totalAmount: Pick<
                    StorefrontAPI.MoneyV2,
                    'currencyCode' | 'amount'
                  >;
                  amountPerQuantity: Pick<
                    StorefrontAPI.MoneyV2,
                    'currencyCode' | 'amount'
                  >;
                  compareAtAmountPerQuantity?: StorefrontAPI.Maybe<
                    Pick<StorefrontAPI.MoneyV2, 'currencyCode' | 'amount'>
                  >;
                  subtotalAmount: Pick<
                    StorefrontAPI.MoneyV2,
                    'currencyCode' | 'amount'
                  >;
                };
                discountAllocations: Array<
                  | (Pick<
                      StorefrontAPI.CartAutomaticDiscountAllocation,
                      'title' | 'targetType'
                    > & {
                      discountedAmount: Pick<
                        StorefrontAPI.MoneyV2,
                        'currencyCode' | 'amount'
                      >;
                    })
                  | (Pick<
                      StorefrontAPI.CartCodeDiscountAllocation,
                      'code' | 'targetType'
                    > & {
                      discountedAmount: Pick<
                        StorefrontAPI.MoneyV2,
                        'currencyCode' | 'amount'
                      >;
                    })
                  | (Pick<
                      StorefrontAPI.CartCustomDiscountAllocation,
                      'targetType'
                    > & {
                      discountedAmount: Pick<
                        StorefrontAPI.MoneyV2,
                        'currencyCode' | 'amount'
                      >;
                    })
                >;
                merchandise: Pick<
                  StorefrontAPI.ProductVariant,
                  | 'id'
                  | 'sku'
                  | 'availableForSale'
                  | 'requiresShipping'
                  | 'title'
                  | 'requiresComponents'
                > & {
                  compareAtPrice?: StorefrontAPI.Maybe<
                    Pick<StorefrontAPI.MoneyV2, 'currencyCode' | 'amount'>
                  >;
                  price: Pick<StorefrontAPI.MoneyV2, 'currencyCode' | 'amount'>;
                  image?: StorefrontAPI.Maybe<
                    Pick<
                      StorefrontAPI.Image,
                      'id' | 'url' | 'altText' | 'width' | 'height'
                    >
                  >;
                  product: Pick<
                    StorefrontAPI.Product,
                    'handle' | 'title' | 'id' | 'vendor' | 'tags'
                  > & {
                    metafields: Array<
                      StorefrontAPI.Maybe<
                        Pick<
                          StorefrontAPI.Metafield,
                          'key' | 'value' | 'namespace'
                        >
                      >
                    >;
                  };
                  selectedOptions: Array<
                    Pick<StorefrontAPI.SelectedOption, 'name' | 'value'>
                  >;
                  components: {
                    nodes: Array<
                      Pick<
                        StorefrontAPI.ProductVariantComponent,
                        'quantity'
                      > & {
                        productVariant: Pick<
                          StorefrontAPI.ProductVariant,
                          'id' | 'title'
                        > & {
                          image?: StorefrontAPI.Maybe<
                            Pick<StorefrontAPI.Image, 'url' | 'altText'>
                          >;
                          product: Pick<
                            StorefrontAPI.Product,
                            'handle' | 'title'
                          >;
                        };
                      }
                    >;
                  };
                };
              })
            | (Pick<
                StorefrontAPI.ComponentizableCartLine,
                'id' | 'quantity'
              > & {
                lineComponents: Array<
                  Pick<StorefrontAPI.CartLine, 'id' | 'quantity'> & {
                    merchandise: Pick<
                      StorefrontAPI.ProductVariant,
                      'id' | 'title'
                    > & {
                      image?: StorefrontAPI.Maybe<
                        Pick<StorefrontAPI.Image, 'url' | 'altText'>
                      >;
                      product: Pick<StorefrontAPI.Product, 'title' | 'handle'>;
                    };
                  }
                >;
                attributes: Array<
                  Pick<StorefrontAPI.Attribute, 'key' | 'value'>
                >;
                cost: {
                  totalAmount: Pick<
                    StorefrontAPI.MoneyV2,
                    'currencyCode' | 'amount'
                  >;
                  amountPerQuantity: Pick<
                    StorefrontAPI.MoneyV2,
                    'currencyCode' | 'amount'
                  >;
                  compareAtAmountPerQuantity?: StorefrontAPI.Maybe<
                    Pick<StorefrontAPI.MoneyV2, 'currencyCode' | 'amount'>
                  >;
                  subtotalAmount: Pick<
                    StorefrontAPI.MoneyV2,
                    'currencyCode' | 'amount'
                  >;
                };
                discountAllocations: Array<
                  | (Pick<
                      StorefrontAPI.CartAutomaticDiscountAllocation,
                      'title' | 'targetType'
                    > & {
                      discountedAmount: Pick<
                        StorefrontAPI.MoneyV2,
                        'currencyCode' | 'amount'
                      >;
                    })
                  | (Pick<
                      StorefrontAPI.CartCodeDiscountAllocation,
                      'code' | 'targetType'
                    > & {
                      discountedAmount: Pick<
                        StorefrontAPI.MoneyV2,
                        'currencyCode' | 'amount'
                      >;
                    })
                  | (Pick<
                      StorefrontAPI.CartCustomDiscountAllocation,
                      'targetType'
                    > & {
                      discountedAmount: Pick<
                        StorefrontAPI.MoneyV2,
                        'currencyCode' | 'amount'
                      >;
                    })
                >;
                merchandise: Pick<
                  StorefrontAPI.ProductVariant,
                  | 'id'
                  | 'sku'
                  | 'availableForSale'
                  | 'requiresShipping'
                  | 'title'
                  | 'requiresComponents'
                > & {
                  compareAtPrice?: StorefrontAPI.Maybe<
                    Pick<StorefrontAPI.MoneyV2, 'currencyCode' | 'amount'>
                  >;
                  price: Pick<StorefrontAPI.MoneyV2, 'currencyCode' | 'amount'>;
                  image?: StorefrontAPI.Maybe<
                    Pick<
                      StorefrontAPI.Image,
                      'id' | 'url' | 'altText' | 'width' | 'height'
                    >
                  >;
                  product: Pick<
                    StorefrontAPI.Product,
                    'handle' | 'title' | 'id' | 'vendor' | 'tags'
                  > & {
                    metafields: Array<
                      StorefrontAPI.Maybe<
                        Pick<
                          StorefrontAPI.Metafield,
                          'key' | 'value' | 'namespace'
                        >
                      >
                    >;
                  };
                  selectedOptions: Array<
                    Pick<StorefrontAPI.SelectedOption, 'name' | 'value'>
                  >;
                  components: {
                    nodes: Array<
                      Pick<
                        StorefrontAPI.ProductVariantComponent,
                        'quantity'
                      > & {
                        productVariant: Pick<
                          StorefrontAPI.ProductVariant,
                          'id' | 'title'
                        > & {
                          image?: StorefrontAPI.Maybe<
                            Pick<StorefrontAPI.Image, 'url' | 'altText'>
                          >;
                          product: Pick<
                            StorefrontAPI.Product,
                            'handle' | 'title'
                          >;
                        };
                      }
                    >;
                  };
                };
              })
          >;
        };
        cost: {
          subtotalAmount: Pick<
            StorefrontAPI.MoneyV2,
            'currencyCode' | 'amount'
          >;
          totalAmount: Pick<StorefrontAPI.MoneyV2, 'currencyCode' | 'amount'>;
        };
        deliveryGroups: {
          nodes: Array<{
            selectedDeliveryOption?: StorefrontAPI.Maybe<
              Pick<StorefrontAPI.CartDeliveryOption, 'title'> & {
                estimatedCost: Pick<
                  StorefrontAPI.MoneyV2,
                  'currencyCode' | 'amount'
                >;
              }
            >;
          }>;
        };
        attributes: Array<Pick<StorefrontAPI.Attribute, 'key' | 'value'>>;
        discountCodes: Array<
          Pick<StorefrontAPI.CartDiscountCode, 'code' | 'applicable'>
        >;
        discountAllocations: Array<
          | (Pick<
              StorefrontAPI.CartAutomaticDiscountAllocation,
              'targetType'
            > & {
              discountedAmount: Pick<
                StorefrontAPI.MoneyV2,
                'currencyCode' | 'amount'
              >;
            })
          | (Pick<StorefrontAPI.CartCodeDiscountAllocation, 'targetType'> & {
              discountedAmount: Pick<
                StorefrontAPI.MoneyV2,
                'currencyCode' | 'amount'
              >;
            })
          | (Pick<StorefrontAPI.CartCustomDiscountAllocation, 'targetType'> & {
              discountedAmount: Pick<
                StorefrontAPI.MoneyV2,
                'currencyCode' | 'amount'
              >;
            })
        >;
        appliedGiftCards: Array<
          Pick<StorefrontAPI.AppliedGiftCard, 'id' | 'lastCharacters'> & {
            amountUsed: Pick<StorefrontAPI.MoneyV2, 'currencyCode' | 'amount'>;
            balance: Pick<StorefrontAPI.MoneyV2, 'currencyCode' | 'amount'>;
          }
        >;
      }
    >;
    userErrors: Array<
      Pick<StorefrontAPI.CartUserError, 'field' | 'message' | 'code'>
    >;
    warnings: Array<
      Pick<StorefrontAPI.CartWarning, 'code' | 'message' | 'target'>
    >;
  }>;
};

export type CartGiftCardCodesRemoveMutationVariables = StorefrontAPI.Exact<{
  cartId: StorefrontAPI.Scalars['ID']['input'];
  appliedGiftCardIds:
    | Array<StorefrontAPI.Scalars['ID']['input']>
    | StorefrontAPI.Scalars['ID']['input'];
}>;

export type CartGiftCardCodesRemoveMutation = {
  cartGiftCardCodesRemove?: StorefrontAPI.Maybe<{
    cart?: StorefrontAPI.Maybe<
      Pick<
        StorefrontAPI.Cart,
        'updatedAt' | 'id' | 'checkoutUrl' | 'totalQuantity' | 'note'
      > & {
        buyerIdentity: Pick<
          StorefrontAPI.CartBuyerIdentity,
          'countryCode' | 'email' | 'phone'
        > & {
          customer?: StorefrontAPI.Maybe<
            Pick<
              StorefrontAPI.Customer,
              'id' | 'email' | 'firstName' | 'lastName' | 'displayName'
            >
          >;
        };
        lines: {
          nodes: Array<
            | (Pick<StorefrontAPI.CartLine, 'id' | 'quantity'> & {
                attributes: Array<
                  Pick<StorefrontAPI.Attribute, 'key' | 'value'>
                >;
                cost: {
                  totalAmount: Pick<
                    StorefrontAPI.MoneyV2,
                    'currencyCode' | 'amount'
                  >;
                  amountPerQuantity: Pick<
                    StorefrontAPI.MoneyV2,
                    'currencyCode' | 'amount'
                  >;
                  compareAtAmountPerQuantity?: StorefrontAPI.Maybe<
                    Pick<StorefrontAPI.MoneyV2, 'currencyCode' | 'amount'>
                  >;
                  subtotalAmount: Pick<
                    StorefrontAPI.MoneyV2,
                    'currencyCode' | 'amount'
                  >;
                };
                discountAllocations: Array<
                  | (Pick<
                      StorefrontAPI.CartAutomaticDiscountAllocation,
                      'title' | 'targetType'
                    > & {
                      discountedAmount: Pick<
                        StorefrontAPI.MoneyV2,
                        'currencyCode' | 'amount'
                      >;
                    })
                  | (Pick<
                      StorefrontAPI.CartCodeDiscountAllocation,
                      'code' | 'targetType'
                    > & {
                      discountedAmount: Pick<
                        StorefrontAPI.MoneyV2,
                        'currencyCode' | 'amount'
                      >;
                    })
                  | (Pick<
                      StorefrontAPI.CartCustomDiscountAllocation,
                      'targetType'
                    > & {
                      discountedAmount: Pick<
                        StorefrontAPI.MoneyV2,
                        'currencyCode' | 'amount'
                      >;
                    })
                >;
                merchandise: Pick<
                  StorefrontAPI.ProductVariant,
                  | 'id'
                  | 'sku'
                  | 'availableForSale'
                  | 'requiresShipping'
                  | 'title'
                  | 'requiresComponents'
                > & {
                  compareAtPrice?: StorefrontAPI.Maybe<
                    Pick<StorefrontAPI.MoneyV2, 'currencyCode' | 'amount'>
                  >;
                  price: Pick<StorefrontAPI.MoneyV2, 'currencyCode' | 'amount'>;
                  image?: StorefrontAPI.Maybe<
                    Pick<
                      StorefrontAPI.Image,
                      'id' | 'url' | 'altText' | 'width' | 'height'
                    >
                  >;
                  product: Pick<
                    StorefrontAPI.Product,
                    'handle' | 'title' | 'id' | 'vendor' | 'tags'
                  > & {
                    metafields: Array<
                      StorefrontAPI.Maybe<
                        Pick<
                          StorefrontAPI.Metafield,
                          'key' | 'value' | 'namespace'
                        >
                      >
                    >;
                  };
                  selectedOptions: Array<
                    Pick<StorefrontAPI.SelectedOption, 'name' | 'value'>
                  >;
                  components: {
                    nodes: Array<
                      Pick<
                        StorefrontAPI.ProductVariantComponent,
                        'quantity'
                      > & {
                        productVariant: Pick<
                          StorefrontAPI.ProductVariant,
                          'id' | 'title'
                        > & {
                          image?: StorefrontAPI.Maybe<
                            Pick<StorefrontAPI.Image, 'url' | 'altText'>
                          >;
                          product: Pick<
                            StorefrontAPI.Product,
                            'handle' | 'title'
                          >;
                        };
                      }
                    >;
                  };
                };
              })
            | (Pick<
                StorefrontAPI.ComponentizableCartLine,
                'id' | 'quantity'
              > & {
                lineComponents: Array<
                  Pick<StorefrontAPI.CartLine, 'id' | 'quantity'> & {
                    merchandise: Pick<
                      StorefrontAPI.ProductVariant,
                      'id' | 'title'
                    > & {
                      image?: StorefrontAPI.Maybe<
                        Pick<StorefrontAPI.Image, 'url' | 'altText'>
                      >;
                      product: Pick<StorefrontAPI.Product, 'title' | 'handle'>;
                    };
                  }
                >;
                attributes: Array<
                  Pick<StorefrontAPI.Attribute, 'key' | 'value'>
                >;
                cost: {
                  totalAmount: Pick<
                    StorefrontAPI.MoneyV2,
                    'currencyCode' | 'amount'
                  >;
                  amountPerQuantity: Pick<
                    StorefrontAPI.MoneyV2,
                    'currencyCode' | 'amount'
                  >;
                  compareAtAmountPerQuantity?: StorefrontAPI.Maybe<
                    Pick<StorefrontAPI.MoneyV2, 'currencyCode' | 'amount'>
                  >;
                  subtotalAmount: Pick<
                    StorefrontAPI.MoneyV2,
                    'currencyCode' | 'amount'
                  >;
                };
                discountAllocations: Array<
                  | (Pick<
                      StorefrontAPI.CartAutomaticDiscountAllocation,
                      'title' | 'targetType'
                    > & {
                      discountedAmount: Pick<
                        StorefrontAPI.MoneyV2,
                        'currencyCode' | 'amount'
                      >;
                    })
                  | (Pick<
                      StorefrontAPI.CartCodeDiscountAllocation,
                      'code' | 'targetType'
                    > & {
                      discountedAmount: Pick<
                        StorefrontAPI.MoneyV2,
                        'currencyCode' | 'amount'
                      >;
                    })
                  | (Pick<
                      StorefrontAPI.CartCustomDiscountAllocation,
                      'targetType'
                    > & {
                      discountedAmount: Pick<
                        StorefrontAPI.MoneyV2,
                        'currencyCode' | 'amount'
                      >;
                    })
                >;
                merchandise: Pick<
                  StorefrontAPI.ProductVariant,
                  | 'id'
                  | 'sku'
                  | 'availableForSale'
                  | 'requiresShipping'
                  | 'title'
                  | 'requiresComponents'
                > & {
                  compareAtPrice?: StorefrontAPI.Maybe<
                    Pick<StorefrontAPI.MoneyV2, 'currencyCode' | 'amount'>
                  >;
                  price: Pick<StorefrontAPI.MoneyV2, 'currencyCode' | 'amount'>;
                  image?: StorefrontAPI.Maybe<
                    Pick<
                      StorefrontAPI.Image,
                      'id' | 'url' | 'altText' | 'width' | 'height'
                    >
                  >;
                  product: Pick<
                    StorefrontAPI.Product,
                    'handle' | 'title' | 'id' | 'vendor' | 'tags'
                  > & {
                    metafields: Array<
                      StorefrontAPI.Maybe<
                        Pick<
                          StorefrontAPI.Metafield,
                          'key' | 'value' | 'namespace'
                        >
                      >
                    >;
                  };
                  selectedOptions: Array<
                    Pick<StorefrontAPI.SelectedOption, 'name' | 'value'>
                  >;
                  components: {
                    nodes: Array<
                      Pick<
                        StorefrontAPI.ProductVariantComponent,
                        'quantity'
                      > & {
                        productVariant: Pick<
                          StorefrontAPI.ProductVariant,
                          'id' | 'title'
                        > & {
                          image?: StorefrontAPI.Maybe<
                            Pick<StorefrontAPI.Image, 'url' | 'altText'>
                          >;
                          product: Pick<
                            StorefrontAPI.Product,
                            'handle' | 'title'
                          >;
                        };
                      }
                    >;
                  };
                };
              })
          >;
        };
        cost: {
          subtotalAmount: Pick<
            StorefrontAPI.MoneyV2,
            'currencyCode' | 'amount'
          >;
          totalAmount: Pick<StorefrontAPI.MoneyV2, 'currencyCode' | 'amount'>;
        };
        deliveryGroups: {
          nodes: Array<{
            selectedDeliveryOption?: StorefrontAPI.Maybe<
              Pick<StorefrontAPI.CartDeliveryOption, 'title'> & {
                estimatedCost: Pick<
                  StorefrontAPI.MoneyV2,
                  'currencyCode' | 'amount'
                >;
              }
            >;
          }>;
        };
        attributes: Array<Pick<StorefrontAPI.Attribute, 'key' | 'value'>>;
        discountCodes: Array<
          Pick<StorefrontAPI.CartDiscountCode, 'code' | 'applicable'>
        >;
        discountAllocations: Array<
          | (Pick<
              StorefrontAPI.CartAutomaticDiscountAllocation,
              'targetType'
            > & {
              discountedAmount: Pick<
                StorefrontAPI.MoneyV2,
                'currencyCode' | 'amount'
              >;
            })
          | (Pick<StorefrontAPI.CartCodeDiscountAllocation, 'targetType'> & {
              discountedAmount: Pick<
                StorefrontAPI.MoneyV2,
                'currencyCode' | 'amount'
              >;
            })
          | (Pick<StorefrontAPI.CartCustomDiscountAllocation, 'targetType'> & {
              discountedAmount: Pick<
                StorefrontAPI.MoneyV2,
                'currencyCode' | 'amount'
              >;
            })
        >;
        appliedGiftCards: Array<
          Pick<StorefrontAPI.AppliedGiftCard, 'id' | 'lastCharacters'> & {
            amountUsed: Pick<StorefrontAPI.MoneyV2, 'currencyCode' | 'amount'>;
            balance: Pick<StorefrontAPI.MoneyV2, 'currencyCode' | 'amount'>;
          }
        >;
      }
    >;
    userErrors: Array<
      Pick<StorefrontAPI.CartUserError, 'field' | 'message' | 'code'>
    >;
    warnings: Array<
      Pick<StorefrontAPI.CartWarning, 'code' | 'message' | 'target'>
    >;
  }>;
};

type CartLineFields_CartLine_Fragment = Pick<
  StorefrontAPI.CartLine,
  'id' | 'quantity'
> & {
  attributes: Array<Pick<StorefrontAPI.Attribute, 'key' | 'value'>>;
  cost: {
    totalAmount: Pick<StorefrontAPI.MoneyV2, 'currencyCode' | 'amount'>;
    amountPerQuantity: Pick<StorefrontAPI.MoneyV2, 'currencyCode' | 'amount'>;
    compareAtAmountPerQuantity?: StorefrontAPI.Maybe<
      Pick<StorefrontAPI.MoneyV2, 'currencyCode' | 'amount'>
    >;
    subtotalAmount: Pick<StorefrontAPI.MoneyV2, 'currencyCode' | 'amount'>;
  };
  discountAllocations: Array<
    | (Pick<
        StorefrontAPI.CartAutomaticDiscountAllocation,
        'title' | 'targetType'
      > & {
        discountedAmount: Pick<
          StorefrontAPI.MoneyV2,
          'currencyCode' | 'amount'
        >;
      })
    | (Pick<StorefrontAPI.CartCodeDiscountAllocation, 'code' | 'targetType'> & {
        discountedAmount: Pick<
          StorefrontAPI.MoneyV2,
          'currencyCode' | 'amount'
        >;
      })
    | (Pick<StorefrontAPI.CartCustomDiscountAllocation, 'targetType'> & {
        discountedAmount: Pick<
          StorefrontAPI.MoneyV2,
          'currencyCode' | 'amount'
        >;
      })
  >;
  merchandise: Pick<
    StorefrontAPI.ProductVariant,
    | 'id'
    | 'sku'
    | 'availableForSale'
    | 'requiresShipping'
    | 'title'
    | 'requiresComponents'
  > & {
    compareAtPrice?: StorefrontAPI.Maybe<
      Pick<StorefrontAPI.MoneyV2, 'currencyCode' | 'amount'>
    >;
    price: Pick<StorefrontAPI.MoneyV2, 'currencyCode' | 'amount'>;
    image?: StorefrontAPI.Maybe<
      Pick<StorefrontAPI.Image, 'id' | 'url' | 'altText' | 'width' | 'height'>
    >;
    product: Pick<
      StorefrontAPI.Product,
      'handle' | 'title' | 'id' | 'vendor' | 'tags'
    > & {
      metafields: Array<
        StorefrontAPI.Maybe<
          Pick<StorefrontAPI.Metafield, 'key' | 'value' | 'namespace'>
        >
      >;
    };
    selectedOptions: Array<
      Pick<StorefrontAPI.SelectedOption, 'name' | 'value'>
    >;
    components: {
      nodes: Array<
        Pick<StorefrontAPI.ProductVariantComponent, 'quantity'> & {
          productVariant: Pick<StorefrontAPI.ProductVariant, 'id' | 'title'> & {
            image?: StorefrontAPI.Maybe<
              Pick<StorefrontAPI.Image, 'url' | 'altText'>
            >;
            product: Pick<StorefrontAPI.Product, 'handle' | 'title'>;
          };
        }
      >;
    };
  };
};

type CartLineFields_ComponentizableCartLine_Fragment = Pick<
  StorefrontAPI.ComponentizableCartLine,
  'id' | 'quantity'
> & {
  lineComponents: Array<
    Pick<StorefrontAPI.CartLine, 'id' | 'quantity'> & {
      merchandise: Pick<StorefrontAPI.ProductVariant, 'id' | 'title'> & {
        image?: StorefrontAPI.Maybe<
          Pick<StorefrontAPI.Image, 'url' | 'altText'>
        >;
        product: Pick<StorefrontAPI.Product, 'title' | 'handle'>;
      };
    }
  >;
  attributes: Array<Pick<StorefrontAPI.Attribute, 'key' | 'value'>>;
  cost: {
    totalAmount: Pick<StorefrontAPI.MoneyV2, 'currencyCode' | 'amount'>;
    amountPerQuantity: Pick<StorefrontAPI.MoneyV2, 'currencyCode' | 'amount'>;
    compareAtAmountPerQuantity?: StorefrontAPI.Maybe<
      Pick<StorefrontAPI.MoneyV2, 'currencyCode' | 'amount'>
    >;
    subtotalAmount: Pick<StorefrontAPI.MoneyV2, 'currencyCode' | 'amount'>;
  };
  discountAllocations: Array<
    | (Pick<
        StorefrontAPI.CartAutomaticDiscountAllocation,
        'title' | 'targetType'
      > & {
        discountedAmount: Pick<
          StorefrontAPI.MoneyV2,
          'currencyCode' | 'amount'
        >;
      })
    | (Pick<StorefrontAPI.CartCodeDiscountAllocation, 'code' | 'targetType'> & {
        discountedAmount: Pick<
          StorefrontAPI.MoneyV2,
          'currencyCode' | 'amount'
        >;
      })
    | (Pick<StorefrontAPI.CartCustomDiscountAllocation, 'targetType'> & {
        discountedAmount: Pick<
          StorefrontAPI.MoneyV2,
          'currencyCode' | 'amount'
        >;
      })
  >;
  merchandise: Pick<
    StorefrontAPI.ProductVariant,
    | 'id'
    | 'sku'
    | 'availableForSale'
    | 'requiresShipping'
    | 'title'
    | 'requiresComponents'
  > & {
    compareAtPrice?: StorefrontAPI.Maybe<
      Pick<StorefrontAPI.MoneyV2, 'currencyCode' | 'amount'>
    >;
    price: Pick<StorefrontAPI.MoneyV2, 'currencyCode' | 'amount'>;
    image?: StorefrontAPI.Maybe<
      Pick<StorefrontAPI.Image, 'id' | 'url' | 'altText' | 'width' | 'height'>
    >;
    product: Pick<
      StorefrontAPI.Product,
      'handle' | 'title' | 'id' | 'vendor' | 'tags'
    > & {
      metafields: Array<
        StorefrontAPI.Maybe<
          Pick<StorefrontAPI.Metafield, 'key' | 'value' | 'namespace'>
        >
      >;
    };
    selectedOptions: Array<
      Pick<StorefrontAPI.SelectedOption, 'name' | 'value'>
    >;
    components: {
      nodes: Array<
        Pick<StorefrontAPI.ProductVariantComponent, 'quantity'> & {
          productVariant: Pick<StorefrontAPI.ProductVariant, 'id' | 'title'> & {
            image?: StorefrontAPI.Maybe<
              Pick<StorefrontAPI.Image, 'url' | 'altText'>
            >;
            product: Pick<StorefrontAPI.Product, 'handle' | 'title'>;
          };
        }
      >;
    };
  };
};

export type CartLineFieldsFragment =
  | CartLineFields_CartLine_Fragment
  | CartLineFields_ComponentizableCartLine_Fragment;

export type CartApiQueryFragment = Pick<
  StorefrontAPI.Cart,
  'updatedAt' | 'id' | 'checkoutUrl' | 'totalQuantity' | 'note'
> & {
  buyerIdentity: Pick<
    StorefrontAPI.CartBuyerIdentity,
    'countryCode' | 'email' | 'phone'
  > & {
    customer?: StorefrontAPI.Maybe<
      Pick<
        StorefrontAPI.Customer,
        'id' | 'email' | 'firstName' | 'lastName' | 'displayName'
      >
    >;
  };
  lines: {
    nodes: Array<
      | (Pick<StorefrontAPI.CartLine, 'id' | 'quantity'> & {
          attributes: Array<Pick<StorefrontAPI.Attribute, 'key' | 'value'>>;
          cost: {
            totalAmount: Pick<StorefrontAPI.MoneyV2, 'currencyCode' | 'amount'>;
            amountPerQuantity: Pick<
              StorefrontAPI.MoneyV2,
              'currencyCode' | 'amount'
            >;
            compareAtAmountPerQuantity?: StorefrontAPI.Maybe<
              Pick<StorefrontAPI.MoneyV2, 'currencyCode' | 'amount'>
            >;
            subtotalAmount: Pick<
              StorefrontAPI.MoneyV2,
              'currencyCode' | 'amount'
            >;
          };
          discountAllocations: Array<
            | (Pick<
                StorefrontAPI.CartAutomaticDiscountAllocation,
                'title' | 'targetType'
              > & {
                discountedAmount: Pick<
                  StorefrontAPI.MoneyV2,
                  'currencyCode' | 'amount'
                >;
              })
            | (Pick<
                StorefrontAPI.CartCodeDiscountAllocation,
                'code' | 'targetType'
              > & {
                discountedAmount: Pick<
                  StorefrontAPI.MoneyV2,
                  'currencyCode' | 'amount'
                >;
              })
            | (Pick<
                StorefrontAPI.CartCustomDiscountAllocation,
                'targetType'
              > & {
                discountedAmount: Pick<
                  StorefrontAPI.MoneyV2,
                  'currencyCode' | 'amount'
                >;
              })
          >;
          merchandise: Pick<
            StorefrontAPI.ProductVariant,
            | 'id'
            | 'sku'
            | 'availableForSale'
            | 'requiresShipping'
            | 'title'
            | 'requiresComponents'
          > & {
            compareAtPrice?: StorefrontAPI.Maybe<
              Pick<StorefrontAPI.MoneyV2, 'currencyCode' | 'amount'>
            >;
            price: Pick<StorefrontAPI.MoneyV2, 'currencyCode' | 'amount'>;
            image?: StorefrontAPI.Maybe<
              Pick<
                StorefrontAPI.Image,
                'id' | 'url' | 'altText' | 'width' | 'height'
              >
            >;
            product: Pick<
              StorefrontAPI.Product,
              'handle' | 'title' | 'id' | 'vendor' | 'tags'
            > & {
              metafields: Array<
                StorefrontAPI.Maybe<
                  Pick<StorefrontAPI.Metafield, 'key' | 'value' | 'namespace'>
                >
              >;
            };
            selectedOptions: Array<
              Pick<StorefrontAPI.SelectedOption, 'name' | 'value'>
            >;
            components: {
              nodes: Array<
                Pick<StorefrontAPI.ProductVariantComponent, 'quantity'> & {
                  productVariant: Pick<
                    StorefrontAPI.ProductVariant,
                    'id' | 'title'
                  > & {
                    image?: StorefrontAPI.Maybe<
                      Pick<StorefrontAPI.Image, 'url' | 'altText'>
                    >;
                    product: Pick<StorefrontAPI.Product, 'handle' | 'title'>;
                  };
                }
              >;
            };
          };
        })
      | (Pick<StorefrontAPI.ComponentizableCartLine, 'id' | 'quantity'> & {
          lineComponents: Array<
            Pick<StorefrontAPI.CartLine, 'id' | 'quantity'> & {
              merchandise: Pick<
                StorefrontAPI.ProductVariant,
                'id' | 'title'
              > & {
                image?: StorefrontAPI.Maybe<
                  Pick<StorefrontAPI.Image, 'url' | 'altText'>
                >;
                product: Pick<StorefrontAPI.Product, 'title' | 'handle'>;
              };
            }
          >;
          attributes: Array<Pick<StorefrontAPI.Attribute, 'key' | 'value'>>;
          cost: {
            totalAmount: Pick<StorefrontAPI.MoneyV2, 'currencyCode' | 'amount'>;
            amountPerQuantity: Pick<
              StorefrontAPI.MoneyV2,
              'currencyCode' | 'amount'
            >;
            compareAtAmountPerQuantity?: StorefrontAPI.Maybe<
              Pick<StorefrontAPI.MoneyV2, 'currencyCode' | 'amount'>
            >;
            subtotalAmount: Pick<
              StorefrontAPI.MoneyV2,
              'currencyCode' | 'amount'
            >;
          };
          discountAllocations: Array<
            | (Pick<
                StorefrontAPI.CartAutomaticDiscountAllocation,
                'title' | 'targetType'
              > & {
                discountedAmount: Pick<
                  StorefrontAPI.MoneyV2,
                  'currencyCode' | 'amount'
                >;
              })
            | (Pick<
                StorefrontAPI.CartCodeDiscountAllocation,
                'code' | 'targetType'
              > & {
                discountedAmount: Pick<
                  StorefrontAPI.MoneyV2,
                  'currencyCode' | 'amount'
                >;
              })
            | (Pick<
                StorefrontAPI.CartCustomDiscountAllocation,
                'targetType'
              > & {
                discountedAmount: Pick<
                  StorefrontAPI.MoneyV2,
                  'currencyCode' | 'amount'
                >;
              })
          >;
          merchandise: Pick<
            StorefrontAPI.ProductVariant,
            | 'id'
            | 'sku'
            | 'availableForSale'
            | 'requiresShipping'
            | 'title'
            | 'requiresComponents'
          > & {
            compareAtPrice?: StorefrontAPI.Maybe<
              Pick<StorefrontAPI.MoneyV2, 'currencyCode' | 'amount'>
            >;
            price: Pick<StorefrontAPI.MoneyV2, 'currencyCode' | 'amount'>;
            image?: StorefrontAPI.Maybe<
              Pick<
                StorefrontAPI.Image,
                'id' | 'url' | 'altText' | 'width' | 'height'
              >
            >;
            product: Pick<
              StorefrontAPI.Product,
              'handle' | 'title' | 'id' | 'vendor' | 'tags'
            > & {
              metafields: Array<
                StorefrontAPI.Maybe<
                  Pick<StorefrontAPI.Metafield, 'key' | 'value' | 'namespace'>
                >
              >;
            };
            selectedOptions: Array<
              Pick<StorefrontAPI.SelectedOption, 'name' | 'value'>
            >;
            components: {
              nodes: Array<
                Pick<StorefrontAPI.ProductVariantComponent, 'quantity'> & {
                  productVariant: Pick<
                    StorefrontAPI.ProductVariant,
                    'id' | 'title'
                  > & {
                    image?: StorefrontAPI.Maybe<
                      Pick<StorefrontAPI.Image, 'url' | 'altText'>
                    >;
                    product: Pick<StorefrontAPI.Product, 'handle' | 'title'>;
                  };
                }
              >;
            };
          };
        })
    >;
  };
  cost: {
    subtotalAmount: Pick<StorefrontAPI.MoneyV2, 'currencyCode' | 'amount'>;
    totalAmount: Pick<StorefrontAPI.MoneyV2, 'currencyCode' | 'amount'>;
  };
  deliveryGroups: {
    nodes: Array<{
      selectedDeliveryOption?: StorefrontAPI.Maybe<
        Pick<StorefrontAPI.CartDeliveryOption, 'title'> & {
          estimatedCost: Pick<StorefrontAPI.MoneyV2, 'currencyCode' | 'amount'>;
        }
      >;
    }>;
  };
  attributes: Array<Pick<StorefrontAPI.Attribute, 'key' | 'value'>>;
  discountCodes: Array<
    Pick<StorefrontAPI.CartDiscountCode, 'code' | 'applicable'>
  >;
  discountAllocations: Array<
    | (Pick<StorefrontAPI.CartAutomaticDiscountAllocation, 'targetType'> & {
        discountedAmount: Pick<
          StorefrontAPI.MoneyV2,
          'currencyCode' | 'amount'
        >;
      })
    | (Pick<StorefrontAPI.CartCodeDiscountAllocation, 'targetType'> & {
        discountedAmount: Pick<
          StorefrontAPI.MoneyV2,
          'currencyCode' | 'amount'
        >;
      })
    | (Pick<StorefrontAPI.CartCustomDiscountAllocation, 'targetType'> & {
        discountedAmount: Pick<
          StorefrontAPI.MoneyV2,
          'currencyCode' | 'amount'
        >;
      })
  >;
  appliedGiftCards: Array<
    Pick<StorefrontAPI.AppliedGiftCard, 'id' | 'lastCharacters'> & {
      amountUsed: Pick<StorefrontAPI.MoneyV2, 'currencyCode' | 'amount'>;
      balance: Pick<StorefrontAPI.MoneyV2, 'currencyCode' | 'amount'>;
    }
  >;
};

export type CartApiMutationFragment = Pick<
  StorefrontAPI.Cart,
  'updatedAt' | 'id' | 'checkoutUrl' | 'totalQuantity' | 'note'
> & {
  buyerIdentity: Pick<
    StorefrontAPI.CartBuyerIdentity,
    'countryCode' | 'email' | 'phone'
  > & {
    customer?: StorefrontAPI.Maybe<
      Pick<
        StorefrontAPI.Customer,
        'id' | 'email' | 'firstName' | 'lastName' | 'displayName'
      >
    >;
  };
  lines: {
    nodes: Array<
      | (Pick<StorefrontAPI.CartLine, 'id' | 'quantity'> & {
          attributes: Array<Pick<StorefrontAPI.Attribute, 'key' | 'value'>>;
          cost: {
            totalAmount: Pick<StorefrontAPI.MoneyV2, 'currencyCode' | 'amount'>;
            amountPerQuantity: Pick<
              StorefrontAPI.MoneyV2,
              'currencyCode' | 'amount'
            >;
            compareAtAmountPerQuantity?: StorefrontAPI.Maybe<
              Pick<StorefrontAPI.MoneyV2, 'currencyCode' | 'amount'>
            >;
            subtotalAmount: Pick<
              StorefrontAPI.MoneyV2,
              'currencyCode' | 'amount'
            >;
          };
          discountAllocations: Array<
            | (Pick<
                StorefrontAPI.CartAutomaticDiscountAllocation,
                'title' | 'targetType'
              > & {
                discountedAmount: Pick<
                  StorefrontAPI.MoneyV2,
                  'currencyCode' | 'amount'
                >;
              })
            | (Pick<
                StorefrontAPI.CartCodeDiscountAllocation,
                'code' | 'targetType'
              > & {
                discountedAmount: Pick<
                  StorefrontAPI.MoneyV2,
                  'currencyCode' | 'amount'
                >;
              })
            | (Pick<
                StorefrontAPI.CartCustomDiscountAllocation,
                'targetType'
              > & {
                discountedAmount: Pick<
                  StorefrontAPI.MoneyV2,
                  'currencyCode' | 'amount'
                >;
              })
          >;
          merchandise: Pick<
            StorefrontAPI.ProductVariant,
            | 'id'
            | 'sku'
            | 'availableForSale'
            | 'requiresShipping'
            | 'title'
            | 'requiresComponents'
          > & {
            compareAtPrice?: StorefrontAPI.Maybe<
              Pick<StorefrontAPI.MoneyV2, 'currencyCode' | 'amount'>
            >;
            price: Pick<StorefrontAPI.MoneyV2, 'currencyCode' | 'amount'>;
            image?: StorefrontAPI.Maybe<
              Pick<
                StorefrontAPI.Image,
                'id' | 'url' | 'altText' | 'width' | 'height'
              >
            >;
            product: Pick<
              StorefrontAPI.Product,
              'handle' | 'title' | 'id' | 'vendor' | 'tags'
            > & {
              metafields: Array<
                StorefrontAPI.Maybe<
                  Pick<StorefrontAPI.Metafield, 'key' | 'value' | 'namespace'>
                >
              >;
            };
            selectedOptions: Array<
              Pick<StorefrontAPI.SelectedOption, 'name' | 'value'>
            >;
            components: {
              nodes: Array<
                Pick<StorefrontAPI.ProductVariantComponent, 'quantity'> & {
                  productVariant: Pick<
                    StorefrontAPI.ProductVariant,
                    'id' | 'title'
                  > & {
                    image?: StorefrontAPI.Maybe<
                      Pick<StorefrontAPI.Image, 'url' | 'altText'>
                    >;
                    product: Pick<StorefrontAPI.Product, 'handle' | 'title'>;
                  };
                }
              >;
            };
          };
        })
      | (Pick<StorefrontAPI.ComponentizableCartLine, 'id' | 'quantity'> & {
          lineComponents: Array<
            Pick<StorefrontAPI.CartLine, 'id' | 'quantity'> & {
              merchandise: Pick<
                StorefrontAPI.ProductVariant,
                'id' | 'title'
              > & {
                image?: StorefrontAPI.Maybe<
                  Pick<StorefrontAPI.Image, 'url' | 'altText'>
                >;
                product: Pick<StorefrontAPI.Product, 'title' | 'handle'>;
              };
            }
          >;
          attributes: Array<Pick<StorefrontAPI.Attribute, 'key' | 'value'>>;
          cost: {
            totalAmount: Pick<StorefrontAPI.MoneyV2, 'currencyCode' | 'amount'>;
            amountPerQuantity: Pick<
              StorefrontAPI.MoneyV2,
              'currencyCode' | 'amount'
            >;
            compareAtAmountPerQuantity?: StorefrontAPI.Maybe<
              Pick<StorefrontAPI.MoneyV2, 'currencyCode' | 'amount'>
            >;
            subtotalAmount: Pick<
              StorefrontAPI.MoneyV2,
              'currencyCode' | 'amount'
            >;
          };
          discountAllocations: Array<
            | (Pick<
                StorefrontAPI.CartAutomaticDiscountAllocation,
                'title' | 'targetType'
              > & {
                discountedAmount: Pick<
                  StorefrontAPI.MoneyV2,
                  'currencyCode' | 'amount'
                >;
              })
            | (Pick<
                StorefrontAPI.CartCodeDiscountAllocation,
                'code' | 'targetType'
              > & {
                discountedAmount: Pick<
                  StorefrontAPI.MoneyV2,
                  'currencyCode' | 'amount'
                >;
              })
            | (Pick<
                StorefrontAPI.CartCustomDiscountAllocation,
                'targetType'
              > & {
                discountedAmount: Pick<
                  StorefrontAPI.MoneyV2,
                  'currencyCode' | 'amount'
                >;
              })
          >;
          merchandise: Pick<
            StorefrontAPI.ProductVariant,
            | 'id'
            | 'sku'
            | 'availableForSale'
            | 'requiresShipping'
            | 'title'
            | 'requiresComponents'
          > & {
            compareAtPrice?: StorefrontAPI.Maybe<
              Pick<StorefrontAPI.MoneyV2, 'currencyCode' | 'amount'>
            >;
            price: Pick<StorefrontAPI.MoneyV2, 'currencyCode' | 'amount'>;
            image?: StorefrontAPI.Maybe<
              Pick<
                StorefrontAPI.Image,
                'id' | 'url' | 'altText' | 'width' | 'height'
              >
            >;
            product: Pick<
              StorefrontAPI.Product,
              'handle' | 'title' | 'id' | 'vendor' | 'tags'
            > & {
              metafields: Array<
                StorefrontAPI.Maybe<
                  Pick<StorefrontAPI.Metafield, 'key' | 'value' | 'namespace'>
                >
              >;
            };
            selectedOptions: Array<
              Pick<StorefrontAPI.SelectedOption, 'name' | 'value'>
            >;
            components: {
              nodes: Array<
                Pick<StorefrontAPI.ProductVariantComponent, 'quantity'> & {
                  productVariant: Pick<
                    StorefrontAPI.ProductVariant,
                    'id' | 'title'
                  > & {
                    image?: StorefrontAPI.Maybe<
                      Pick<StorefrontAPI.Image, 'url' | 'altText'>
                    >;
                    product: Pick<StorefrontAPI.Product, 'handle' | 'title'>;
                  };
                }
              >;
            };
          };
        })
    >;
  };
  cost: {
    subtotalAmount: Pick<StorefrontAPI.MoneyV2, 'currencyCode' | 'amount'>;
    totalAmount: Pick<StorefrontAPI.MoneyV2, 'currencyCode' | 'amount'>;
  };
  deliveryGroups: {
    nodes: Array<{
      selectedDeliveryOption?: StorefrontAPI.Maybe<
        Pick<StorefrontAPI.CartDeliveryOption, 'title'> & {
          estimatedCost: Pick<StorefrontAPI.MoneyV2, 'currencyCode' | 'amount'>;
        }
      >;
    }>;
  };
  attributes: Array<Pick<StorefrontAPI.Attribute, 'key' | 'value'>>;
  discountCodes: Array<
    Pick<StorefrontAPI.CartDiscountCode, 'code' | 'applicable'>
  >;
  discountAllocations: Array<
    | (Pick<StorefrontAPI.CartAutomaticDiscountAllocation, 'targetType'> & {
        discountedAmount: Pick<
          StorefrontAPI.MoneyV2,
          'currencyCode' | 'amount'
        >;
      })
    | (Pick<StorefrontAPI.CartCodeDiscountAllocation, 'targetType'> & {
        discountedAmount: Pick<
          StorefrontAPI.MoneyV2,
          'currencyCode' | 'amount'
        >;
      })
    | (Pick<StorefrontAPI.CartCustomDiscountAllocation, 'targetType'> & {
        discountedAmount: Pick<
          StorefrontAPI.MoneyV2,
          'currencyCode' | 'amount'
        >;
      })
  >;
  appliedGiftCards: Array<
    Pick<StorefrontAPI.AppliedGiftCard, 'id' | 'lastCharacters'> & {
      amountUsed: Pick<StorefrontAPI.MoneyV2, 'currencyCode' | 'amount'>;
      balance: Pick<StorefrontAPI.MoneyV2, 'currencyCode' | 'amount'>;
    }
  >;
};

export type ProductMetafieldsFragment = Pick<StorefrontAPI.Product, 'tags'> & {
  metafields: Array<
    StorefrontAPI.Maybe<
      Pick<StorefrontAPI.Metafield, 'key' | 'value' | 'namespace'>
    >
  >;
};

export type MenuProductFragment = Pick<
  StorefrontAPI.Product,
  | 'id'
  | 'handle'
  | 'title'
  | 'description'
  | 'productType'
  | 'tags'
  | 'vendor'
  | 'encodedVariantExistence'
  | 'encodedVariantAvailability'
> & {
  shortDescription?: StorefrontAPI.Maybe<
    Pick<StorefrontAPI.Metafield, 'value'>
  >;
  featuredImage?: StorefrontAPI.Maybe<
    Pick<StorefrontAPI.Image, 'id' | 'url' | 'altText' | 'width' | 'height'>
  >;
  images: {
    nodes: Array<
      Pick<StorefrontAPI.Image, 'id' | 'url' | 'altText' | 'width' | 'height'>
    >;
  };
  priceRange: {
    minVariantPrice: Pick<StorefrontAPI.MoneyV2, 'amount' | 'currencyCode'>;
    maxVariantPrice: Pick<StorefrontAPI.MoneyV2, 'amount' | 'currencyCode'>;
  };
  options: Array<
    Pick<StorefrontAPI.ProductOption, 'name'> & {
      optionValues: Array<
        Pick<StorefrontAPI.ProductOptionValue, 'name'> & {
          firstSelectableVariant?: StorefrontAPI.Maybe<
            Pick<
              StorefrontAPI.ProductVariant,
              'id' | 'title' | 'availableForSale' | 'requiresComponents'
            > & {
              price: Pick<StorefrontAPI.MoneyV2, 'amount' | 'currencyCode'>;
              compareAtPrice?: StorefrontAPI.Maybe<
                Pick<StorefrontAPI.MoneyV2, 'amount' | 'currencyCode'>
              >;
              product: Pick<
                StorefrontAPI.Product,
                'id' | 'title' | 'handle' | 'vendor'
              >;
              selectedOptions: Array<
                Pick<StorefrontAPI.SelectedOption, 'name' | 'value'>
              >;
              components: {
                nodes: Array<
                  Pick<StorefrontAPI.ProductVariantComponent, 'quantity'> & {
                    productVariant: Pick<
                      StorefrontAPI.ProductVariant,
                      'id' | 'title'
                    > & {
                      image?: StorefrontAPI.Maybe<
                        Pick<StorefrontAPI.Image, 'url' | 'altText'>
                      >;
                      product: Pick<StorefrontAPI.Product, 'handle' | 'title'>;
                    };
                  }
                >;
              };
            }
          >;
        }
      >;
    }
  >;
  selectedOrFirstAvailableVariant?: StorefrontAPI.Maybe<
    Pick<
      StorefrontAPI.ProductVariant,
      'id' | 'title' | 'availableForSale' | 'requiresComponents'
    > & {
      price: Pick<StorefrontAPI.MoneyV2, 'amount' | 'currencyCode'>;
      compareAtPrice?: StorefrontAPI.Maybe<
        Pick<StorefrontAPI.MoneyV2, 'amount' | 'currencyCode'>
      >;
      product: Pick<
        StorefrontAPI.Product,
        'id' | 'title' | 'handle' | 'vendor'
      >;
      selectedOptions: Array<
        Pick<StorefrontAPI.SelectedOption, 'name' | 'value'>
      >;
      components: {
        nodes: Array<
          Pick<StorefrontAPI.ProductVariantComponent, 'quantity'> & {
            productVariant: Pick<
              StorefrontAPI.ProductVariant,
              'id' | 'title'
            > & {
              image?: StorefrontAPI.Maybe<
                Pick<StorefrontAPI.Image, 'url' | 'altText'>
              >;
              product: Pick<StorefrontAPI.Product, 'handle' | 'title'>;
            };
          }
        >;
      };
    }
  >;
  adjacentVariants: Array<
    Pick<
      StorefrontAPI.ProductVariant,
      'id' | 'title' | 'availableForSale' | 'requiresComponents'
    > & {
      price: Pick<StorefrontAPI.MoneyV2, 'amount' | 'currencyCode'>;
      compareAtPrice?: StorefrontAPI.Maybe<
        Pick<StorefrontAPI.MoneyV2, 'amount' | 'currencyCode'>
      >;
      product: Pick<
        StorefrontAPI.Product,
        'id' | 'title' | 'handle' | 'vendor'
      >;
      selectedOptions: Array<
        Pick<StorefrontAPI.SelectedOption, 'name' | 'value'>
      >;
      components: {
        nodes: Array<
          Pick<StorefrontAPI.ProductVariantComponent, 'quantity'> & {
            productVariant: Pick<
              StorefrontAPI.ProductVariant,
              'id' | 'title'
            > & {
              image?: StorefrontAPI.Maybe<
                Pick<StorefrontAPI.Image, 'url' | 'altText'>
              >;
              product: Pick<StorefrontAPI.Product, 'handle' | 'title'>;
            };
          }
        >;
      };
    }
  >;
  addonProducts?: StorefrontAPI.Maybe<{
    references?: StorefrontAPI.Maybe<{
      nodes: Array<
        Pick<
          StorefrontAPI.ProductVariant,
          'id' | 'title' | 'availableForSale'
        > & {
          price: Pick<StorefrontAPI.MoneyV2, 'amount' | 'currencyCode'>;
          product: Pick<
            StorefrontAPI.Product,
            'id' | 'title' | 'handle' | 'tags'
          >;
        }
      >;
    }>;
  }>;
  complimentaryAddons?: StorefrontAPI.Maybe<{
    references?: StorefrontAPI.Maybe<{
      nodes: Array<
        Pick<
          StorefrontAPI.ProductVariant,
          'id' | 'title' | 'availableForSale'
        > & {
          price: Pick<StorefrontAPI.MoneyV2, 'amount' | 'currencyCode'>;
          product: Pick<
            StorefrontAPI.Product,
            'id' | 'title' | 'handle' | 'tags'
          >;
        }
      >;
    }>;
  }>;
};

export type ProductVariantFragment = Pick<
  StorefrontAPI.ProductVariant,
  'availableForSale' | 'id' | 'sku' | 'title' | 'requiresComponents'
> & {
  compareAtPrice?: StorefrontAPI.Maybe<
    Pick<StorefrontAPI.MoneyV2, 'amount' | 'currencyCode'>
  >;
  image?: StorefrontAPI.Maybe<
    {__typename: 'Image'} & Pick<
      StorefrontAPI.Image,
      'id' | 'url' | 'altText' | 'width' | 'height'
    >
  >;
  price: Pick<StorefrontAPI.MoneyV2, 'amount' | 'currencyCode'>;
  product: Pick<StorefrontAPI.Product, 'id' | 'title' | 'handle' | 'vendor'>;
  selectedOptions: Array<Pick<StorefrontAPI.SelectedOption, 'name' | 'value'>>;
  unitPrice?: StorefrontAPI.Maybe<
    Pick<StorefrontAPI.MoneyV2, 'amount' | 'currencyCode'>
  >;
  components: {
    nodes: Array<
      Pick<StorefrontAPI.ProductVariantComponent, 'quantity'> & {
        productVariant: Pick<StorefrontAPI.ProductVariant, 'id' | 'title'> & {
          image?: StorefrontAPI.Maybe<
            Pick<StorefrontAPI.Image, 'url' | 'altText'>
          >;
          product: Pick<StorefrontAPI.Product, 'handle' | 'title'>;
        };
      }
    >;
  };
};

export type ProductFragment = Pick<
  StorefrontAPI.Product,
  | 'id'
  | 'title'
  | 'vendor'
  | 'handle'
  | 'descriptionHtml'
  | 'description'
  | 'encodedVariantExistence'
  | 'encodedVariantAvailability'
  | 'productType'
  | 'tags'
> & {
  featuredImage?: StorefrontAPI.Maybe<
    {__typename: 'Image'} & Pick<
      StorefrontAPI.Image,
      'id' | 'url' | 'altText' | 'width' | 'height'
    >
  >;
  images: {
    nodes: Array<
      {__typename: 'Image'} & Pick<
        StorefrontAPI.Image,
        'id' | 'url' | 'altText' | 'width' | 'height'
      >
    >;
  };
  options: Array<
    Pick<StorefrontAPI.ProductOption, 'name'> & {
      optionValues: Array<
        Pick<StorefrontAPI.ProductOptionValue, 'name'> & {
          firstSelectableVariant?: StorefrontAPI.Maybe<
            Pick<
              StorefrontAPI.ProductVariant,
              'availableForSale' | 'id' | 'sku' | 'title' | 'requiresComponents'
            > & {
              compareAtPrice?: StorefrontAPI.Maybe<
                Pick<StorefrontAPI.MoneyV2, 'amount' | 'currencyCode'>
              >;
              image?: StorefrontAPI.Maybe<
                {__typename: 'Image'} & Pick<
                  StorefrontAPI.Image,
                  'id' | 'url' | 'altText' | 'width' | 'height'
                >
              >;
              price: Pick<StorefrontAPI.MoneyV2, 'amount' | 'currencyCode'>;
              product: Pick<
                StorefrontAPI.Product,
                'id' | 'title' | 'handle' | 'vendor'
              >;
              selectedOptions: Array<
                Pick<StorefrontAPI.SelectedOption, 'name' | 'value'>
              >;
              unitPrice?: StorefrontAPI.Maybe<
                Pick<StorefrontAPI.MoneyV2, 'amount' | 'currencyCode'>
              >;
              components: {
                nodes: Array<
                  Pick<StorefrontAPI.ProductVariantComponent, 'quantity'> & {
                    productVariant: Pick<
                      StorefrontAPI.ProductVariant,
                      'id' | 'title'
                    > & {
                      image?: StorefrontAPI.Maybe<
                        Pick<StorefrontAPI.Image, 'url' | 'altText'>
                      >;
                      product: Pick<StorefrontAPI.Product, 'handle' | 'title'>;
                    };
                  }
                >;
              };
            }
          >;
          swatch?: StorefrontAPI.Maybe<
            Pick<StorefrontAPI.ProductOptionValueSwatch, 'color'> & {
              image?: StorefrontAPI.Maybe<{
                previewImage?: StorefrontAPI.Maybe<
                  Pick<StorefrontAPI.Image, 'url'>
                >;
              }>;
            }
          >;
        }
      >;
    }
  >;
  selectedOrFirstAvailableVariant?: StorefrontAPI.Maybe<
    Pick<
      StorefrontAPI.ProductVariant,
      'availableForSale' | 'id' | 'sku' | 'title' | 'requiresComponents'
    > & {
      compareAtPrice?: StorefrontAPI.Maybe<
        Pick<StorefrontAPI.MoneyV2, 'amount' | 'currencyCode'>
      >;
      image?: StorefrontAPI.Maybe<
        {__typename: 'Image'} & Pick<
          StorefrontAPI.Image,
          'id' | 'url' | 'altText' | 'width' | 'height'
        >
      >;
      price: Pick<StorefrontAPI.MoneyV2, 'amount' | 'currencyCode'>;
      product: Pick<
        StorefrontAPI.Product,
        'id' | 'title' | 'handle' | 'vendor'
      >;
      selectedOptions: Array<
        Pick<StorefrontAPI.SelectedOption, 'name' | 'value'>
      >;
      unitPrice?: StorefrontAPI.Maybe<
        Pick<StorefrontAPI.MoneyV2, 'amount' | 'currencyCode'>
      >;
      components: {
        nodes: Array<
          Pick<StorefrontAPI.ProductVariantComponent, 'quantity'> & {
            productVariant: Pick<
              StorefrontAPI.ProductVariant,
              'id' | 'title'
            > & {
              image?: StorefrontAPI.Maybe<
                Pick<StorefrontAPI.Image, 'url' | 'altText'>
              >;
              product: Pick<StorefrontAPI.Product, 'handle' | 'title'>;
            };
          }
        >;
      };
    }
  >;
  adjacentVariants: Array<
    Pick<
      StorefrontAPI.ProductVariant,
      'availableForSale' | 'id' | 'sku' | 'title' | 'requiresComponents'
    > & {
      compareAtPrice?: StorefrontAPI.Maybe<
        Pick<StorefrontAPI.MoneyV2, 'amount' | 'currencyCode'>
      >;
      image?: StorefrontAPI.Maybe<
        {__typename: 'Image'} & Pick<
          StorefrontAPI.Image,
          'id' | 'url' | 'altText' | 'width' | 'height'
        >
      >;
      price: Pick<StorefrontAPI.MoneyV2, 'amount' | 'currencyCode'>;
      product: Pick<
        StorefrontAPI.Product,
        'id' | 'title' | 'handle' | 'vendor'
      >;
      selectedOptions: Array<
        Pick<StorefrontAPI.SelectedOption, 'name' | 'value'>
      >;
      unitPrice?: StorefrontAPI.Maybe<
        Pick<StorefrontAPI.MoneyV2, 'amount' | 'currencyCode'>
      >;
      components: {
        nodes: Array<
          Pick<StorefrontAPI.ProductVariantComponent, 'quantity'> & {
            productVariant: Pick<
              StorefrontAPI.ProductVariant,
              'id' | 'title'
            > & {
              image?: StorefrontAPI.Maybe<
                Pick<StorefrontAPI.Image, 'url' | 'altText'>
              >;
              product: Pick<StorefrontAPI.Product, 'handle' | 'title'>;
            };
          }
        >;
      };
    }
  >;
  seo: Pick<StorefrontAPI.Seo, 'description' | 'title'>;
  metafields: Array<
    StorefrontAPI.Maybe<
      Pick<StorefrontAPI.Metafield, 'namespace' | 'key' | 'value'>
    >
  >;
  addonProducts?: StorefrontAPI.Maybe<{
    references?: StorefrontAPI.Maybe<{
      nodes: Array<
        Pick<
          StorefrontAPI.ProductVariant,
          'id' | 'title' | 'availableForSale'
        > & {
          price: Pick<StorefrontAPI.MoneyV2, 'amount' | 'currencyCode'>;
          product: Pick<
            StorefrontAPI.Product,
            'id' | 'title' | 'handle' | 'tags'
          >;
        }
      >;
    }>;
  }>;
  complimentaryAddons?: StorefrontAPI.Maybe<{
    references?: StorefrontAPI.Maybe<{
      nodes: Array<
        Pick<
          StorefrontAPI.ProductVariant,
          'id' | 'title' | 'availableForSale'
        > & {
          price: Pick<StorefrontAPI.MoneyV2, 'amount' | 'currencyCode'>;
          product: Pick<
            StorefrontAPI.Product,
            'id' | 'title' | 'handle' | 'tags'
          >;
        }
      >;
    }>;
  }>;
};

export type ProductQueryVariables = StorefrontAPI.Exact<{
  country?: StorefrontAPI.InputMaybe<StorefrontAPI.CountryCode>;
  handle: StorefrontAPI.Scalars['String']['input'];
  language?: StorefrontAPI.InputMaybe<StorefrontAPI.LanguageCode>;
  selectedOptions:
    | Array<StorefrontAPI.SelectedOptionInput>
    | StorefrontAPI.SelectedOptionInput;
}>;

export type ProductQuery = {
  product?: StorefrontAPI.Maybe<
    Pick<
      StorefrontAPI.Product,
      | 'id'
      | 'title'
      | 'vendor'
      | 'handle'
      | 'descriptionHtml'
      | 'description'
      | 'encodedVariantExistence'
      | 'encodedVariantAvailability'
      | 'productType'
      | 'tags'
    > & {
      featuredImage?: StorefrontAPI.Maybe<
        {__typename: 'Image'} & Pick<
          StorefrontAPI.Image,
          'id' | 'url' | 'altText' | 'width' | 'height'
        >
      >;
      images: {
        nodes: Array<
          {__typename: 'Image'} & Pick<
            StorefrontAPI.Image,
            'id' | 'url' | 'altText' | 'width' | 'height'
          >
        >;
      };
      options: Array<
        Pick<StorefrontAPI.ProductOption, 'name'> & {
          optionValues: Array<
            Pick<StorefrontAPI.ProductOptionValue, 'name'> & {
              firstSelectableVariant?: StorefrontAPI.Maybe<
                Pick<
                  StorefrontAPI.ProductVariant,
                  | 'availableForSale'
                  | 'id'
                  | 'sku'
                  | 'title'
                  | 'requiresComponents'
                > & {
                  compareAtPrice?: StorefrontAPI.Maybe<
                    Pick<StorefrontAPI.MoneyV2, 'amount' | 'currencyCode'>
                  >;
                  image?: StorefrontAPI.Maybe<
                    {__typename: 'Image'} & Pick<
                      StorefrontAPI.Image,
                      'id' | 'url' | 'altText' | 'width' | 'height'
                    >
                  >;
                  price: Pick<StorefrontAPI.MoneyV2, 'amount' | 'currencyCode'>;
                  product: Pick<
                    StorefrontAPI.Product,
                    'id' | 'title' | 'handle' | 'vendor'
                  >;
                  selectedOptions: Array<
                    Pick<StorefrontAPI.SelectedOption, 'name' | 'value'>
                  >;
                  unitPrice?: StorefrontAPI.Maybe<
                    Pick<StorefrontAPI.MoneyV2, 'amount' | 'currencyCode'>
                  >;
                  components: {
                    nodes: Array<
                      Pick<
                        StorefrontAPI.ProductVariantComponent,
                        'quantity'
                      > & {
                        productVariant: Pick<
                          StorefrontAPI.ProductVariant,
                          'id' | 'title'
                        > & {
                          image?: StorefrontAPI.Maybe<
                            Pick<StorefrontAPI.Image, 'url' | 'altText'>
                          >;
                          product: Pick<
                            StorefrontAPI.Product,
                            'handle' | 'title'
                          >;
                        };
                      }
                    >;
                  };
                }
              >;
              swatch?: StorefrontAPI.Maybe<
                Pick<StorefrontAPI.ProductOptionValueSwatch, 'color'> & {
                  image?: StorefrontAPI.Maybe<{
                    previewImage?: StorefrontAPI.Maybe<
                      Pick<StorefrontAPI.Image, 'url'>
                    >;
                  }>;
                }
              >;
            }
          >;
        }
      >;
      selectedOrFirstAvailableVariant?: StorefrontAPI.Maybe<
        Pick<
          StorefrontAPI.ProductVariant,
          'availableForSale' | 'id' | 'sku' | 'title' | 'requiresComponents'
        > & {
          compareAtPrice?: StorefrontAPI.Maybe<
            Pick<StorefrontAPI.MoneyV2, 'amount' | 'currencyCode'>
          >;
          image?: StorefrontAPI.Maybe<
            {__typename: 'Image'} & Pick<
              StorefrontAPI.Image,
              'id' | 'url' | 'altText' | 'width' | 'height'
            >
          >;
          price: Pick<StorefrontAPI.MoneyV2, 'amount' | 'currencyCode'>;
          product: Pick<
            StorefrontAPI.Product,
            'id' | 'title' | 'handle' | 'vendor'
          >;
          selectedOptions: Array<
            Pick<StorefrontAPI.SelectedOption, 'name' | 'value'>
          >;
          unitPrice?: StorefrontAPI.Maybe<
            Pick<StorefrontAPI.MoneyV2, 'amount' | 'currencyCode'>
          >;
          components: {
            nodes: Array<
              Pick<StorefrontAPI.ProductVariantComponent, 'quantity'> & {
                productVariant: Pick<
                  StorefrontAPI.ProductVariant,
                  'id' | 'title'
                > & {
                  image?: StorefrontAPI.Maybe<
                    Pick<StorefrontAPI.Image, 'url' | 'altText'>
                  >;
                  product: Pick<StorefrontAPI.Product, 'handle' | 'title'>;
                };
              }
            >;
          };
        }
      >;
      adjacentVariants: Array<
        Pick<
          StorefrontAPI.ProductVariant,
          'availableForSale' | 'id' | 'sku' | 'title' | 'requiresComponents'
        > & {
          compareAtPrice?: StorefrontAPI.Maybe<
            Pick<StorefrontAPI.MoneyV2, 'amount' | 'currencyCode'>
          >;
          image?: StorefrontAPI.Maybe<
            {__typename: 'Image'} & Pick<
              StorefrontAPI.Image,
              'id' | 'url' | 'altText' | 'width' | 'height'
            >
          >;
          price: Pick<StorefrontAPI.MoneyV2, 'amount' | 'currencyCode'>;
          product: Pick<
            StorefrontAPI.Product,
            'id' | 'title' | 'handle' | 'vendor'
          >;
          selectedOptions: Array<
            Pick<StorefrontAPI.SelectedOption, 'name' | 'value'>
          >;
          unitPrice?: StorefrontAPI.Maybe<
            Pick<StorefrontAPI.MoneyV2, 'amount' | 'currencyCode'>
          >;
          components: {
            nodes: Array<
              Pick<StorefrontAPI.ProductVariantComponent, 'quantity'> & {
                productVariant: Pick<
                  StorefrontAPI.ProductVariant,
                  'id' | 'title'
                > & {
                  image?: StorefrontAPI.Maybe<
                    Pick<StorefrontAPI.Image, 'url' | 'altText'>
                  >;
                  product: Pick<StorefrontAPI.Product, 'handle' | 'title'>;
                };
              }
            >;
          };
        }
      >;
      seo: Pick<StorefrontAPI.Seo, 'description' | 'title'>;
      metafields: Array<
        StorefrontAPI.Maybe<
          Pick<StorefrontAPI.Metafield, 'namespace' | 'key' | 'value'>
        >
      >;
      addonProducts?: StorefrontAPI.Maybe<{
        references?: StorefrontAPI.Maybe<{
          nodes: Array<
            Pick<
              StorefrontAPI.ProductVariant,
              'id' | 'title' | 'availableForSale'
            > & {
              price: Pick<StorefrontAPI.MoneyV2, 'amount' | 'currencyCode'>;
              product: Pick<
                StorefrontAPI.Product,
                'id' | 'title' | 'handle' | 'tags'
              >;
            }
          >;
        }>;
      }>;
      complimentaryAddons?: StorefrontAPI.Maybe<{
        references?: StorefrontAPI.Maybe<{
          nodes: Array<
            Pick<
              StorefrontAPI.ProductVariant,
              'id' | 'title' | 'availableForSale'
            > & {
              price: Pick<StorefrontAPI.MoneyV2, 'amount' | 'currencyCode'>;
              product: Pick<
                StorefrontAPI.Product,
                'id' | 'title' | 'handle' | 'tags'
              >;
            }
          >;
        }>;
      }>;
    }
  >;
};

export type MoneyFragment = Pick<
  StorefrontAPI.MoneyV2,
  'currencyCode' | 'amount'
>;

export type BundleComponentsFragment = Pick<
  StorefrontAPI.ProductVariant,
  'requiresComponents'
> & {
  components: {
    nodes: Array<
      Pick<StorefrontAPI.ProductVariantComponent, 'quantity'> & {
        productVariant: Pick<StorefrontAPI.ProductVariant, 'id' | 'title'> & {
          image?: StorefrontAPI.Maybe<
            Pick<StorefrontAPI.Image, 'url' | 'altText'>
          >;
          product: Pick<StorefrontAPI.Product, 'handle' | 'title'>;
        };
      }
    >;
  };
};

export type AddonVariantFragment = Pick<
  StorefrontAPI.ProductVariant,
  'id' | 'title' | 'availableForSale'
> & {
  price: Pick<StorefrontAPI.MoneyV2, 'amount' | 'currencyCode'>;
  product: Pick<StorefrontAPI.Product, 'id' | 'title' | 'handle' | 'tags'>;
};

export type MenuItemFragment = Pick<
  StorefrontAPI.MenuItem,
  'id' | 'resourceId' | 'tags' | 'title' | 'type' | 'url'
>;

export type ChildMenuItemFragment = Pick<
  StorefrontAPI.MenuItem,
  'id' | 'resourceId' | 'tags' | 'title' | 'type' | 'url'
>;

export type ParentMenuItemFragment = Pick<
  StorefrontAPI.MenuItem,
  'id' | 'resourceId' | 'tags' | 'title' | 'type' | 'url'
> & {
  items: Array<
    Pick<
      StorefrontAPI.MenuItem,
      'id' | 'resourceId' | 'tags' | 'title' | 'type' | 'url'
    >
  >;
};

export type MenuFragment = Pick<StorefrontAPI.Menu, 'id'> & {
  items: Array<
    Pick<
      StorefrontAPI.MenuItem,
      'id' | 'resourceId' | 'tags' | 'title' | 'type' | 'url'
    > & {
      items: Array<
        Pick<
          StorefrontAPI.MenuItem,
          'id' | 'resourceId' | 'tags' | 'title' | 'type' | 'url'
        >
      >;
    }
  >;
};

export type NavFeaturedArticleFragment = Pick<
  StorefrontAPI.Article,
  'handle' | 'title' | 'publishedAt' | 'tags'
>;

export type NavFeaturedHappeningsQueryVariables = StorefrontAPI.Exact<{
  blogHandle: StorefrontAPI.Scalars['String']['input'];
  first?: StorefrontAPI.InputMaybe<StorefrontAPI.Scalars['Int']['input']>;
  language?: StorefrontAPI.InputMaybe<StorefrontAPI.LanguageCode>;
}>;

export type NavFeaturedHappeningsQuery = {
  blog?: StorefrontAPI.Maybe<{
    articles: {
      nodes: Array<
        Pick<StorefrontAPI.Article, 'handle' | 'title' | 'publishedAt' | 'tags'>
      >;
    };
  }>;
};

export type ShopFragment = Pick<
  StorefrontAPI.Shop,
  'id' | 'name' | 'description'
> & {
  primaryDomain: Pick<StorefrontAPI.Domain, 'url'>;
  brand?: StorefrontAPI.Maybe<{
    logo?: StorefrontAPI.Maybe<{
      image?: StorefrontAPI.Maybe<Pick<StorefrontAPI.Image, 'url'>>;
    }>;
  }>;
  deliveryTiers?: StorefrontAPI.Maybe<Pick<StorefrontAPI.Metafield, 'value'>>;
  homepageCollection?: StorefrontAPI.Maybe<{
    reference?: StorefrontAPI.Maybe<Pick<StorefrontAPI.Collection, 'handle'>>;
  }>;
};

export type HeaderQueryVariables = StorefrontAPI.Exact<{
  country?: StorefrontAPI.InputMaybe<StorefrontAPI.CountryCode>;
  language?: StorefrontAPI.InputMaybe<StorefrontAPI.LanguageCode>;
}>;

export type HeaderQuery = {
  shop: Pick<StorefrontAPI.Shop, 'id' | 'name' | 'description'> & {
    primaryDomain: Pick<StorefrontAPI.Domain, 'url'>;
    brand?: StorefrontAPI.Maybe<{
      logo?: StorefrontAPI.Maybe<{
        image?: StorefrontAPI.Maybe<Pick<StorefrontAPI.Image, 'url'>>;
      }>;
    }>;
    deliveryTiers?: StorefrontAPI.Maybe<Pick<StorefrontAPI.Metafield, 'value'>>;
    homepageCollection?: StorefrontAPI.Maybe<{
      reference?: StorefrontAPI.Maybe<Pick<StorefrontAPI.Collection, 'handle'>>;
    }>;
  };
};

export type ShopFooterFragment = Pick<StorefrontAPI.Shop, 'name'>;

export type FooterQueryVariables = StorefrontAPI.Exact<{
  country?: StorefrontAPI.InputMaybe<StorefrontAPI.CountryCode>;
  footerMenuHandle: StorefrontAPI.Scalars['String']['input'];
  language?: StorefrontAPI.InputMaybe<StorefrontAPI.LanguageCode>;
}>;

export type FooterQuery = {
  shop: Pick<StorefrontAPI.Shop, 'name'>;
  menu?: StorefrontAPI.Maybe<
    Pick<StorefrontAPI.Menu, 'id'> & {
      items: Array<
        Pick<
          StorefrontAPI.MenuItem,
          'id' | 'resourceId' | 'tags' | 'title' | 'type' | 'url'
        > & {
          items: Array<
            Pick<
              StorefrontAPI.MenuItem,
              'id' | 'resourceId' | 'tags' | 'title' | 'type' | 'url'
            >
          >;
        }
      >;
    }
  >;
};

export type GetDateRulesQueryVariables = StorefrontAPI.Exact<{
  [key: string]: never;
}>;

export type GetDateRulesQuery = {
  metaobjects: {
    nodes: Array<
      Pick<StorefrontAPI.Metaobject, 'id'> & {
        date?: StorefrontAPI.Maybe<
          Pick<StorefrontAPI.MetaobjectField, 'value'>
        >;
        ruleType?: StorefrontAPI.Maybe<
          Pick<StorefrontAPI.MetaobjectField, 'value'>
        >;
        description?: StorefrontAPI.Maybe<
          Pick<StorefrontAPI.MetaobjectField, 'value'>
        >;
      }
    >;
  };
};

export type GetProductsInfoBannerQueryVariables = StorefrontAPI.Exact<{
  [key: string]: never;
}>;

export type GetProductsInfoBannerQuery = {
  metaobjects: {
    nodes: Array<
      Pick<StorefrontAPI.Metaobject, 'id'> & {
        content?: StorefrontAPI.Maybe<
          Pick<StorefrontAPI.MetaobjectField, 'value'>
        >;
        startDate?: StorefrontAPI.Maybe<
          Pick<StorefrontAPI.MetaobjectField, 'value'>
        >;
        endDate?: StorefrontAPI.Maybe<
          Pick<StorefrontAPI.MetaobjectField, 'value'>
        >;
      }
    >;
  };
};

export type GetSeasonalEventsQueryVariables = StorefrontAPI.Exact<{
  [key: string]: never;
}>;

export type GetSeasonalEventsQuery = {
  metaobjects: {
    nodes: Array<
      Pick<StorefrontAPI.Metaobject, 'id' | 'type'> & {
        name?: StorefrontAPI.Maybe<
          Pick<StorefrontAPI.MetaobjectField, 'value'>
        >;
        sectionTitle?: StorefrontAPI.Maybe<
          Pick<StorefrontAPI.MetaobjectField, 'value'>
        >;
        collection?: StorefrontAPI.Maybe<{
          reference?: StorefrontAPI.Maybe<
            Pick<StorefrontAPI.Collection, 'id' | 'handle'>
          >;
        }>;
        visibilityStart?: StorefrontAPI.Maybe<
          Pick<StorefrontAPI.MetaobjectField, 'value'>
        >;
        visibilityEnd?: StorefrontAPI.Maybe<
          Pick<StorefrontAPI.MetaobjectField, 'value'>
        >;
        activeDates?: StorefrontAPI.Maybe<
          Pick<StorefrontAPI.MetaobjectField, 'value'>
        >;
        seasonalOnlyDates?: StorefrontAPI.Maybe<
          Pick<StorefrontAPI.MetaobjectField, 'value'>
        >;
        description?: StorefrontAPI.Maybe<
          Pick<StorefrontAPI.MetaobjectField, 'value'>
        >;
      }
    >;
  };
};

export type CartAttributesUpdateMutationVariables = StorefrontAPI.Exact<{
  cartId: StorefrontAPI.Scalars['ID']['input'];
  attributes:
    | Array<StorefrontAPI.AttributeInput>
    | StorefrontAPI.AttributeInput;
}>;

export type CartAttributesUpdateMutation = {
  cartAttributesUpdate?: StorefrontAPI.Maybe<{
    cart?: StorefrontAPI.Maybe<
      Pick<StorefrontAPI.Cart, 'id'> & {
        attributes: Array<Pick<StorefrontAPI.Attribute, 'key' | 'value'>>;
      }
    >;
    userErrors: Array<Pick<StorefrontAPI.CartUserError, 'field' | 'message'>>;
  }>;
};

export type CartBuyerIdentityUpdateMutationVariables = StorefrontAPI.Exact<{
  cartId: StorefrontAPI.Scalars['ID']['input'];
  buyerIdentity: StorefrontAPI.CartBuyerIdentityInput;
}>;

export type CartBuyerIdentityUpdateMutation = {
  cartBuyerIdentityUpdate?: StorefrontAPI.Maybe<{
    cart?: StorefrontAPI.Maybe<
      Pick<StorefrontAPI.Cart, 'id'> & {
        buyerIdentity: {
          preferences?: StorefrontAPI.Maybe<{
            delivery?: StorefrontAPI.Maybe<
              Pick<StorefrontAPI.CartDeliveryPreference, 'deliveryMethod'>
            >;
          }>;
        };
      }
    >;
    userErrors: Array<Pick<StorefrontAPI.CartUserError, 'field' | 'message'>>;
  }>;
};

export type GetDeliveryAnchorQueryVariables = StorefrontAPI.Exact<{
  handle: StorefrontAPI.Scalars['String']['input'];
}>;

export type GetDeliveryAnchorQuery = {
  product?: StorefrontAPI.Maybe<
    Pick<StorefrontAPI.Product, 'id' | 'handle'> & {
      variants: {
        nodes: Array<
          Pick<
            StorefrontAPI.ProductVariant,
            'id' | 'sku' | 'availableForSale'
          > & {
            price: Pick<StorefrontAPI.MoneyV2, 'amount' | 'currencyCode'>;
            selectedOptions: Array<
              Pick<StorefrontAPI.SelectedOption, 'name' | 'value'>
            >;
          }
        >;
      };
    }
  >;
};

export type ProductsFeedQueryVariables = StorefrontAPI.Exact<{
  country?: StorefrontAPI.InputMaybe<StorefrontAPI.CountryCode>;
  language?: StorefrontAPI.InputMaybe<StorefrontAPI.LanguageCode>;
  first?: StorefrontAPI.InputMaybe<StorefrontAPI.Scalars['Int']['input']>;
}>;

export type ProductsFeedQuery = {
  products: {
    nodes: Array<
      Pick<
        StorefrontAPI.Product,
        'id' | 'title' | 'handle' | 'description' | 'vendor'
      > & {
        featuredImage?: StorefrontAPI.Maybe<Pick<StorefrontAPI.Image, 'url'>>;
        variants: {
          nodes: Array<
            Pick<
              StorefrontAPI.ProductVariant,
              'id' | 'sku' | 'availableForSale'
            > & {
              price: Pick<StorefrontAPI.MoneyV2, 'amount' | 'currencyCode'>;
              image?: StorefrontAPI.Maybe<Pick<StorefrontAPI.Image, 'url'>>;
            }
          >;
        };
      }
    >;
  };
};

export type StoreRobotsQueryVariables = StorefrontAPI.Exact<{
  country?: StorefrontAPI.InputMaybe<StorefrontAPI.CountryCode>;
  language?: StorefrontAPI.InputMaybe<StorefrontAPI.LanguageCode>;
}>;

export type StoreRobotsQuery = {shop: Pick<StorefrontAPI.Shop, 'id'>};

export type HomepageSettingsQueryVariables = StorefrontAPI.Exact<{
  [key: string]: never;
}>;

export type HomepageSettingsQuery = {
  shop: {
    homepageCollection?: StorefrontAPI.Maybe<{
      reference?: StorefrontAPI.Maybe<Pick<StorefrontAPI.Collection, 'handle'>>;
    }>;
  };
};

export type FeaturedProductsQueryVariables = StorefrontAPI.Exact<{
  country?: StorefrontAPI.InputMaybe<StorefrontAPI.CountryCode>;
  language?: StorefrontAPI.InputMaybe<StorefrontAPI.LanguageCode>;
  handle: StorefrontAPI.Scalars['String']['input'];
}>;

export type FeaturedProductsQuery = {
  collection?: StorefrontAPI.Maybe<
    Pick<
      StorefrontAPI.Collection,
      'title' | 'description' | 'descriptionHtml'
    > & {
      products: {
        nodes: Array<
          Pick<
            StorefrontAPI.Product,
            | 'id'
            | 'handle'
            | 'title'
            | 'description'
            | 'productType'
            | 'tags'
            | 'vendor'
            | 'encodedVariantExistence'
            | 'encodedVariantAvailability'
          > & {
            shortDescription?: StorefrontAPI.Maybe<
              Pick<StorefrontAPI.Metafield, 'value'>
            >;
            featuredImage?: StorefrontAPI.Maybe<
              Pick<
                StorefrontAPI.Image,
                'id' | 'url' | 'altText' | 'width' | 'height'
              >
            >;
            images: {
              nodes: Array<
                Pick<
                  StorefrontAPI.Image,
                  'id' | 'url' | 'altText' | 'width' | 'height'
                >
              >;
            };
            priceRange: {
              minVariantPrice: Pick<
                StorefrontAPI.MoneyV2,
                'amount' | 'currencyCode'
              >;
              maxVariantPrice: Pick<
                StorefrontAPI.MoneyV2,
                'amount' | 'currencyCode'
              >;
            };
            options: Array<
              Pick<StorefrontAPI.ProductOption, 'name'> & {
                optionValues: Array<
                  Pick<StorefrontAPI.ProductOptionValue, 'name'> & {
                    firstSelectableVariant?: StorefrontAPI.Maybe<
                      Pick<
                        StorefrontAPI.ProductVariant,
                        | 'id'
                        | 'title'
                        | 'availableForSale'
                        | 'requiresComponents'
                      > & {
                        price: Pick<
                          StorefrontAPI.MoneyV2,
                          'amount' | 'currencyCode'
                        >;
                        compareAtPrice?: StorefrontAPI.Maybe<
                          Pick<StorefrontAPI.MoneyV2, 'amount' | 'currencyCode'>
                        >;
                        product: Pick<
                          StorefrontAPI.Product,
                          'id' | 'title' | 'handle' | 'vendor'
                        >;
                        selectedOptions: Array<
                          Pick<StorefrontAPI.SelectedOption, 'name' | 'value'>
                        >;
                        components: {
                          nodes: Array<
                            Pick<
                              StorefrontAPI.ProductVariantComponent,
                              'quantity'
                            > & {
                              productVariant: Pick<
                                StorefrontAPI.ProductVariant,
                                'id' | 'title'
                              > & {
                                image?: StorefrontAPI.Maybe<
                                  Pick<StorefrontAPI.Image, 'url' | 'altText'>
                                >;
                                product: Pick<
                                  StorefrontAPI.Product,
                                  'handle' | 'title'
                                >;
                              };
                            }
                          >;
                        };
                      }
                    >;
                  }
                >;
              }
            >;
            selectedOrFirstAvailableVariant?: StorefrontAPI.Maybe<
              Pick<
                StorefrontAPI.ProductVariant,
                'id' | 'title' | 'availableForSale' | 'requiresComponents'
              > & {
                price: Pick<StorefrontAPI.MoneyV2, 'amount' | 'currencyCode'>;
                compareAtPrice?: StorefrontAPI.Maybe<
                  Pick<StorefrontAPI.MoneyV2, 'amount' | 'currencyCode'>
                >;
                product: Pick<
                  StorefrontAPI.Product,
                  'id' | 'title' | 'handle' | 'vendor'
                >;
                selectedOptions: Array<
                  Pick<StorefrontAPI.SelectedOption, 'name' | 'value'>
                >;
                components: {
                  nodes: Array<
                    Pick<StorefrontAPI.ProductVariantComponent, 'quantity'> & {
                      productVariant: Pick<
                        StorefrontAPI.ProductVariant,
                        'id' | 'title'
                      > & {
                        image?: StorefrontAPI.Maybe<
                          Pick<StorefrontAPI.Image, 'url' | 'altText'>
                        >;
                        product: Pick<
                          StorefrontAPI.Product,
                          'handle' | 'title'
                        >;
                      };
                    }
                  >;
                };
              }
            >;
            adjacentVariants: Array<
              Pick<
                StorefrontAPI.ProductVariant,
                'id' | 'title' | 'availableForSale' | 'requiresComponents'
              > & {
                price: Pick<StorefrontAPI.MoneyV2, 'amount' | 'currencyCode'>;
                compareAtPrice?: StorefrontAPI.Maybe<
                  Pick<StorefrontAPI.MoneyV2, 'amount' | 'currencyCode'>
                >;
                product: Pick<
                  StorefrontAPI.Product,
                  'id' | 'title' | 'handle' | 'vendor'
                >;
                selectedOptions: Array<
                  Pick<StorefrontAPI.SelectedOption, 'name' | 'value'>
                >;
                components: {
                  nodes: Array<
                    Pick<StorefrontAPI.ProductVariantComponent, 'quantity'> & {
                      productVariant: Pick<
                        StorefrontAPI.ProductVariant,
                        'id' | 'title'
                      > & {
                        image?: StorefrontAPI.Maybe<
                          Pick<StorefrontAPI.Image, 'url' | 'altText'>
                        >;
                        product: Pick<
                          StorefrontAPI.Product,
                          'handle' | 'title'
                        >;
                      };
                    }
                  >;
                };
              }
            >;
            addonProducts?: StorefrontAPI.Maybe<{
              references?: StorefrontAPI.Maybe<{
                nodes: Array<
                  Pick<
                    StorefrontAPI.ProductVariant,
                    'id' | 'title' | 'availableForSale'
                  > & {
                    price: Pick<
                      StorefrontAPI.MoneyV2,
                      'amount' | 'currencyCode'
                    >;
                    product: Pick<
                      StorefrontAPI.Product,
                      'id' | 'title' | 'handle' | 'tags'
                    >;
                  }
                >;
              }>;
            }>;
            complimentaryAddons?: StorefrontAPI.Maybe<{
              references?: StorefrontAPI.Maybe<{
                nodes: Array<
                  Pick<
                    StorefrontAPI.ProductVariant,
                    'id' | 'title' | 'availableForSale'
                  > & {
                    price: Pick<
                      StorefrontAPI.MoneyV2,
                      'amount' | 'currencyCode'
                    >;
                    product: Pick<
                      StorefrontAPI.Product,
                      'id' | 'title' | 'handle' | 'tags'
                    >;
                  }
                >;
              }>;
            }>;
          }
        >;
      };
    }
  >;
};

export type ArticleRedirectQueryVariables = StorefrontAPI.Exact<{
  articleHandle: StorefrontAPI.Scalars['String']['input'];
  blogHandle: StorefrontAPI.Scalars['String']['input'];
  country?: StorefrontAPI.InputMaybe<StorefrontAPI.CountryCode>;
  language?: StorefrontAPI.InputMaybe<StorefrontAPI.LanguageCode>;
}>;

export type ArticleRedirectQuery = {
  blog?: StorefrontAPI.Maybe<
    Pick<StorefrontAPI.Blog, 'handle'> & {
      articleByHandle?: StorefrontAPI.Maybe<
        Pick<StorefrontAPI.Article, 'handle'>
      >;
    }
  >;
};

export type BlogHandleRedirectQueryVariables = StorefrontAPI.Exact<{
  blogHandle: StorefrontAPI.Scalars['String']['input'];
  language?: StorefrontAPI.InputMaybe<StorefrontAPI.LanguageCode>;
}>;

export type BlogHandleRedirectQuery = {
  blog?: StorefrontAPI.Maybe<Pick<StorefrontAPI.Blog, 'handle'>>;
};

export type BlogHandlesForRedirectQueryVariables = StorefrontAPI.Exact<{
  language?: StorefrontAPI.InputMaybe<StorefrontAPI.LanguageCode>;
  first?: StorefrontAPI.InputMaybe<StorefrontAPI.Scalars['Int']['input']>;
}>;

export type BlogHandlesForRedirectQuery = {
  blogs: {nodes: Array<Pick<StorefrontAPI.Blog, 'handle'>>};
};

export type PageQueryVariables = StorefrontAPI.Exact<{
  language?: StorefrontAPI.InputMaybe<StorefrontAPI.LanguageCode>;
  country?: StorefrontAPI.InputMaybe<StorefrontAPI.CountryCode>;
  handle: StorefrontAPI.Scalars['String']['input'];
}>;

export type PageQuery = {
  page?: StorefrontAPI.Maybe<
    Pick<StorefrontAPI.Page, 'handle' | 'id' | 'title' | 'body'> & {
      seo?: StorefrontAPI.Maybe<
        Pick<StorefrontAPI.Seo, 'description' | 'title'>
      >;
    }
  >;
};

export type PolicyFragment = Pick<
  StorefrontAPI.ShopPolicy,
  'body' | 'handle' | 'id' | 'title' | 'url'
>;

export type PolicyQueryVariables = StorefrontAPI.Exact<{
  country?: StorefrontAPI.InputMaybe<StorefrontAPI.CountryCode>;
  language?: StorefrontAPI.InputMaybe<StorefrontAPI.LanguageCode>;
  privacyPolicy: StorefrontAPI.Scalars['Boolean']['input'];
  refundPolicy: StorefrontAPI.Scalars['Boolean']['input'];
  shippingPolicy: StorefrontAPI.Scalars['Boolean']['input'];
  termsOfService: StorefrontAPI.Scalars['Boolean']['input'];
}>;

export type PolicyQuery = {
  shop: {
    privacyPolicy?: StorefrontAPI.Maybe<
      Pick<StorefrontAPI.ShopPolicy, 'body' | 'handle' | 'id' | 'title' | 'url'>
    >;
    shippingPolicy?: StorefrontAPI.Maybe<
      Pick<StorefrontAPI.ShopPolicy, 'body' | 'handle' | 'id' | 'title' | 'url'>
    >;
    termsOfService?: StorefrontAPI.Maybe<
      Pick<StorefrontAPI.ShopPolicy, 'body' | 'handle' | 'id' | 'title' | 'url'>
    >;
    refundPolicy?: StorefrontAPI.Maybe<
      Pick<StorefrontAPI.ShopPolicy, 'body' | 'handle' | 'id' | 'title' | 'url'>
    >;
  };
};

export type PolicyItemFragment = Pick<
  StorefrontAPI.ShopPolicy,
  'id' | 'title' | 'handle'
>;

export type PoliciesQueryVariables = StorefrontAPI.Exact<{
  country?: StorefrontAPI.InputMaybe<StorefrontAPI.CountryCode>;
  language?: StorefrontAPI.InputMaybe<StorefrontAPI.LanguageCode>;
}>;

export type PoliciesQuery = {
  shop: {
    privacyPolicy?: StorefrontAPI.Maybe<
      Pick<StorefrontAPI.ShopPolicy, 'id' | 'title' | 'handle'>
    >;
    shippingPolicy?: StorefrontAPI.Maybe<
      Pick<StorefrontAPI.ShopPolicy, 'id' | 'title' | 'handle'>
    >;
    termsOfService?: StorefrontAPI.Maybe<
      Pick<StorefrontAPI.ShopPolicy, 'id' | 'title' | 'handle'>
    >;
    refundPolicy?: StorefrontAPI.Maybe<
      Pick<StorefrontAPI.ShopPolicy, 'id' | 'title' | 'handle'>
    >;
    subscriptionPolicy?: StorefrontAPI.Maybe<
      Pick<StorefrontAPI.ShopPolicyWithDefault, 'id' | 'title' | 'handle'>
    >;
  };
};

export type MenuProductsQueryVariables = StorefrontAPI.Exact<{
  country?: StorefrontAPI.InputMaybe<StorefrontAPI.CountryCode>;
  language?: StorefrontAPI.InputMaybe<StorefrontAPI.LanguageCode>;
  first?: StorefrontAPI.InputMaybe<StorefrontAPI.Scalars['Int']['input']>;
  sortKey?: StorefrontAPI.InputMaybe<StorefrontAPI.ProductSortKeys>;
  reverse?: StorefrontAPI.InputMaybe<StorefrontAPI.Scalars['Boolean']['input']>;
}>;

export type MenuProductsQuery = {
  products: {
    nodes: Array<
      Pick<
        StorefrontAPI.Product,
        | 'id'
        | 'handle'
        | 'title'
        | 'description'
        | 'productType'
        | 'tags'
        | 'vendor'
        | 'encodedVariantExistence'
        | 'encodedVariantAvailability'
      > & {
        shortDescription?: StorefrontAPI.Maybe<
          Pick<StorefrontAPI.Metafield, 'value'>
        >;
        featuredImage?: StorefrontAPI.Maybe<
          Pick<
            StorefrontAPI.Image,
            'id' | 'url' | 'altText' | 'width' | 'height'
          >
        >;
        images: {
          nodes: Array<
            Pick<
              StorefrontAPI.Image,
              'id' | 'url' | 'altText' | 'width' | 'height'
            >
          >;
        };
        priceRange: {
          minVariantPrice: Pick<
            StorefrontAPI.MoneyV2,
            'amount' | 'currencyCode'
          >;
          maxVariantPrice: Pick<
            StorefrontAPI.MoneyV2,
            'amount' | 'currencyCode'
          >;
        };
        options: Array<
          Pick<StorefrontAPI.ProductOption, 'name'> & {
            optionValues: Array<
              Pick<StorefrontAPI.ProductOptionValue, 'name'> & {
                firstSelectableVariant?: StorefrontAPI.Maybe<
                  Pick<
                    StorefrontAPI.ProductVariant,
                    'id' | 'title' | 'availableForSale' | 'requiresComponents'
                  > & {
                    price: Pick<
                      StorefrontAPI.MoneyV2,
                      'amount' | 'currencyCode'
                    >;
                    compareAtPrice?: StorefrontAPI.Maybe<
                      Pick<StorefrontAPI.MoneyV2, 'amount' | 'currencyCode'>
                    >;
                    product: Pick<
                      StorefrontAPI.Product,
                      'id' | 'title' | 'handle' | 'vendor'
                    >;
                    selectedOptions: Array<
                      Pick<StorefrontAPI.SelectedOption, 'name' | 'value'>
                    >;
                    components: {
                      nodes: Array<
                        Pick<
                          StorefrontAPI.ProductVariantComponent,
                          'quantity'
                        > & {
                          productVariant: Pick<
                            StorefrontAPI.ProductVariant,
                            'id' | 'title'
                          > & {
                            image?: StorefrontAPI.Maybe<
                              Pick<StorefrontAPI.Image, 'url' | 'altText'>
                            >;
                            product: Pick<
                              StorefrontAPI.Product,
                              'handle' | 'title'
                            >;
                          };
                        }
                      >;
                    };
                  }
                >;
              }
            >;
          }
        >;
        selectedOrFirstAvailableVariant?: StorefrontAPI.Maybe<
          Pick<
            StorefrontAPI.ProductVariant,
            'id' | 'title' | 'availableForSale' | 'requiresComponents'
          > & {
            price: Pick<StorefrontAPI.MoneyV2, 'amount' | 'currencyCode'>;
            compareAtPrice?: StorefrontAPI.Maybe<
              Pick<StorefrontAPI.MoneyV2, 'amount' | 'currencyCode'>
            >;
            product: Pick<
              StorefrontAPI.Product,
              'id' | 'title' | 'handle' | 'vendor'
            >;
            selectedOptions: Array<
              Pick<StorefrontAPI.SelectedOption, 'name' | 'value'>
            >;
            components: {
              nodes: Array<
                Pick<StorefrontAPI.ProductVariantComponent, 'quantity'> & {
                  productVariant: Pick<
                    StorefrontAPI.ProductVariant,
                    'id' | 'title'
                  > & {
                    image?: StorefrontAPI.Maybe<
                      Pick<StorefrontAPI.Image, 'url' | 'altText'>
                    >;
                    product: Pick<StorefrontAPI.Product, 'handle' | 'title'>;
                  };
                }
              >;
            };
          }
        >;
        adjacentVariants: Array<
          Pick<
            StorefrontAPI.ProductVariant,
            'id' | 'title' | 'availableForSale' | 'requiresComponents'
          > & {
            price: Pick<StorefrontAPI.MoneyV2, 'amount' | 'currencyCode'>;
            compareAtPrice?: StorefrontAPI.Maybe<
              Pick<StorefrontAPI.MoneyV2, 'amount' | 'currencyCode'>
            >;
            product: Pick<
              StorefrontAPI.Product,
              'id' | 'title' | 'handle' | 'vendor'
            >;
            selectedOptions: Array<
              Pick<StorefrontAPI.SelectedOption, 'name' | 'value'>
            >;
            components: {
              nodes: Array<
                Pick<StorefrontAPI.ProductVariantComponent, 'quantity'> & {
                  productVariant: Pick<
                    StorefrontAPI.ProductVariant,
                    'id' | 'title'
                  > & {
                    image?: StorefrontAPI.Maybe<
                      Pick<StorefrontAPI.Image, 'url' | 'altText'>
                    >;
                    product: Pick<StorefrontAPI.Product, 'handle' | 'title'>;
                  };
                }
              >;
            };
          }
        >;
        addonProducts?: StorefrontAPI.Maybe<{
          references?: StorefrontAPI.Maybe<{
            nodes: Array<
              Pick<
                StorefrontAPI.ProductVariant,
                'id' | 'title' | 'availableForSale'
              > & {
                price: Pick<StorefrontAPI.MoneyV2, 'amount' | 'currencyCode'>;
                product: Pick<
                  StorefrontAPI.Product,
                  'id' | 'title' | 'handle' | 'tags'
                >;
              }
            >;
          }>;
        }>;
        complimentaryAddons?: StorefrontAPI.Maybe<{
          references?: StorefrontAPI.Maybe<{
            nodes: Array<
              Pick<
                StorefrontAPI.ProductVariant,
                'id' | 'title' | 'availableForSale'
              > & {
                price: Pick<StorefrontAPI.MoneyV2, 'amount' | 'currencyCode'>;
                product: Pick<
                  StorefrontAPI.Product,
                  'id' | 'title' | 'handle' | 'tags'
                >;
              }
            >;
          }>;
        }>;
      }
    >;
  };
};

export type SeasonalCollectionProductIdsQueryVariables = StorefrontAPI.Exact<{
  handle: StorefrontAPI.Scalars['String']['input'];
  country?: StorefrontAPI.InputMaybe<StorefrontAPI.CountryCode>;
  language?: StorefrontAPI.InputMaybe<StorefrontAPI.LanguageCode>;
}>;

export type SeasonalCollectionProductIdsQuery = {
  collection?: StorefrontAPI.Maybe<{
    products: {nodes: Array<Pick<StorefrontAPI.Product, 'id'>>};
  }>;
};

interface GeneratedQueryTypes {
  '#graphql\n    query GetActiveBanners {\n      metaobjects(first: 10, type: "banner") {\n        nodes {\n          id\n          message: field(key: "message") {\n            value\n          }\n          startDate: field(key: "start_date") {\n            value\n          }\n          endDate: field(key: "end_date") {\n            value\n          }\n        }\n      }\n    }\n  ': {
    return: GetActiveBannersQuery;
    variables: GetActiveBannersQueryVariables;
  };
  '#graphql\n  query BlogCategory(\n    $language: LanguageCode\n    $blogHandle: String!\n    $first: Int\n    $last: Int\n    $startCursor: String\n    $endCursor: String\n  ) @inContext(language: $language) {\n    blog(handle: $blogHandle) {\n      title\n      handle\n      seo {\n        title\n        description\n      }\n      articles(\n        first: $first,\n        last: $last,\n        before: $startCursor,\n        after: $endCursor,\n        sortKey: PUBLISHED_AT,\n        reverse: true\n      ) {\n        nodes {\n          ...ArticleItem\n        }\n        pageInfo {\n          hasPreviousPage\n          hasNextPage\n          endCursor\n          startCursor\n        }\n      }\n    }\n  }\n  fragment ArticleItem on Article {\n    excerpt(truncateAt: 160)\n    handle\n    id\n    image {\n      id\n      altText\n      url\n      width\n      height\n    }\n    publishedAt\n    title\n    blog {\n      handle\n    }\n    authorV2 {\n      name\n    }\n    tags\n  }\n': {
    return: BlogCategoryQuery;
    variables: BlogCategoryQueryVariables;
  };
  '#graphql\n  query BlogArticle(\n    $articleHandle: String!\n    $blogHandle: String!\n    $country: CountryCode\n    $language: LanguageCode\n  ) @inContext(language: $language, country: $country) {\n    blog(handle: $blogHandle) {\n      handle\n      articleByHandle(handle: $articleHandle) {\n        handle\n        title\n        contentHtml\n        excerpt(truncateAt: 155)\n        excerptHtml\n        publishedAt\n        image {\n          id\n          altText\n          url\n          width\n          height\n        }\n        seo {\n          description\n          title\n        }\n        blog {\n          handle\n        }\n        authorV2 {\n          name\n          firstName\n          lastName\n        }\n        tags\n        onlineStoreUrl\n        metafields(\n          identifiers: [\n            {namespace: "custom", key: "subtitle"}\n            {namespace: "custom", key: "hero_image_caption"}\n            {namespace: "article", key: "author_bio"}\n            {namespace: "article", key: "reading_time_minutes"}\n          ]\n        ) {\n          namespace\n          key\n          value\n          type\n        }\n      }\n    }\n  }\n': {
    return: BlogArticleQuery;
    variables: BlogArticleQueryVariables;
  };
  '#graphql\n  query Product(\n    $country: CountryCode\n    $handle: String!\n    $language: LanguageCode\n    $selectedOptions: [SelectedOptionInput!]!\n  ) @inContext(country: $country, language: $language) {\n    product(handle: $handle) {\n      ...Product\n    }\n  }\n  #graphql\n  fragment Product on Product {\n    id\n    title\n    vendor\n    handle\n    descriptionHtml\n    description\n    encodedVariantExistence\n    encodedVariantAvailability\n    productType\n    tags\n    featuredImage {\n      __typename\n      id\n      url\n      altText\n      width\n      height\n    }\n    images(first: 10) {\n      nodes {\n        __typename\n        id\n        url\n        altText\n        width\n        height\n      }\n    }\n    options {\n      name\n      optionValues {\n        name\n        firstSelectableVariant {\n          ...ProductVariant\n        }\n        swatch {\n          color\n          image {\n            previewImage {\n              url\n            }\n          }\n        }\n      }\n    }\n    selectedOrFirstAvailableVariant(selectedOptions: $selectedOptions, ignoreUnknownOptions: true, caseInsensitiveMatch: true) {\n      ...ProductVariant\n    }\n    adjacentVariants (selectedOptions: $selectedOptions) {\n      ...ProductVariant\n    }\n    seo {\n      description\n      title\n    }\n    metafields(\n      identifiers: [\n        {namespace: "custom", key: "custom_type"}\n        {namespace: "custom", key: "availability_days"}\n        {namespace: "custom", key: "blackout_dates"}\n        {namespace: "custom", key: "requires_time_slot"}\n      ]\n    ) {\n      namespace\n      key\n      value\n    }\n    addonProducts: metafield(namespace: "custom", key: "add_on_products") {\n      references(first: 10) {\n        nodes {\n          ... on ProductVariant {\n            ...AddonVariant\n          }\n        }\n      }\n    }\n    complimentaryAddons: metafield(namespace: "custom", key: "complimentary_add_on") {\n      references(first: 10) {\n        nodes {\n          ... on ProductVariant {\n            ...AddonVariant\n          }\n        }\n      }\n    }\n  }\n  #graphql\n  fragment ProductVariant on ProductVariant {\n    availableForSale\n    compareAtPrice {\n      amount\n      currencyCode\n    }\n    id\n    image {\n      __typename\n      id\n      url\n      altText\n      width\n      height\n    }\n    price {\n      amount\n      currencyCode\n    }\n    product {\n      id\n      title\n      handle\n      vendor\n    }\n    selectedOptions {\n      name\n      value\n    }\n    sku\n    title\n    unitPrice {\n      amount\n      currencyCode\n    }\n    # Bundle detection (Shopify Bundles app)\n    requiresComponents\n    components(first: 100) {\n      nodes {\n        productVariant {\n          id\n          title\n          image {\n            url\n            altText\n          }\n          product {\n            handle\n            title\n          }\n        }\n        quantity\n      }\n    }\n  }\n\n  #graphql\n  fragment AddonVariant on ProductVariant {\n    id\n    title\n    availableForSale\n    price {\n      amount\n      currencyCode\n    }\n    product {\n      id\n      title\n      handle\n      tags\n    }\n  }\n\n\n': {
    return: ProductQuery;
    variables: ProductQueryVariables;
  };
  '#graphql\n  query NavFeaturedHappenings(\n    $blogHandle: String!\n    $first: Int\n    $language: LanguageCode\n  ) @inContext(language: $language) {\n    blog(handle: $blogHandle) {\n      articles(first: $first, sortKey: PUBLISHED_AT, reverse: true) {\n        nodes {\n          ...NavFeaturedArticle\n        }\n      }\n    }\n  }\n  #graphql\n  fragment NavFeaturedArticle on Article {\n    handle\n    title\n    publishedAt\n    tags\n  }\n\n': {
    return: NavFeaturedHappeningsQuery;
    variables: NavFeaturedHappeningsQueryVariables;
  };
  '#graphql\n  fragment Shop on Shop {\n    id\n    name\n    description\n    primaryDomain {\n      url\n    }\n    brand {\n      logo {\n        image {\n          url\n        }\n      }\n    }\n    deliveryTiers: metafield(namespace: "custom", key: "delivery_tiers") {\n      value\n    }\n    homepageCollection: metafield(namespace: "custom", key: "homepage_collection") {\n      reference {\n        ... on Collection {\n          handle\n        }\n      }\n    }\n  }\n  query Header(\n    $country: CountryCode\n    $language: LanguageCode\n  ) @inContext(language: $language, country: $country) {\n    shop {\n      ...Shop\n    }\n  }\n': {
    return: HeaderQuery;
    variables: HeaderQueryVariables;
  };
  '#graphql\n  fragment ShopFooter on Shop {\n    name\n  }\n  query Footer(\n    $country: CountryCode\n    $footerMenuHandle: String!\n    $language: LanguageCode\n  ) @inContext(language: $language, country: $country) {\n    shop {\n      ...ShopFooter\n    }\n    menu(handle: $footerMenuHandle) {\n      ...Menu\n    }\n  }\n  #graphql\n  fragment MenuItem on MenuItem {\n    id\n    resourceId\n    tags\n    title\n    type\n    url\n  }\n  fragment ChildMenuItem on MenuItem {\n    ...MenuItem\n  }\n  fragment ParentMenuItem on MenuItem {\n    ...MenuItem\n    items {\n      ...ChildMenuItem\n    }\n  }\n  fragment Menu on Menu {\n    id\n    items {\n      ...ParentMenuItem\n    }\n  }\n\n': {
    return: FooterQuery;
    variables: FooterQueryVariables;
  };
  '#graphql\n  query GetDateRules {\n    metaobjects(first: 100, type: "date_rule") {\n      nodes {\n        id\n        date: field(key: "date") { value }\n        ruleType: field(key: "rule_type") { value }\n        description: field(key: "description") { value }\n      }\n    }\n  }\n': {
    return: GetDateRulesQuery;
    variables: GetDateRulesQueryVariables;
  };
  '#graphql\n    query GetProductsInfoBanner {\n      metaobjects(first: 1, type: "products_info_banner") {\n        nodes {\n          id\n          content: field(key: "content") {\n            value\n          }\n          startDate: field(key: "start_date") {\n            value\n          }\n          endDate: field(key: "end_date") {\n            value\n          }\n        }\n      }\n    }\n  ': {
    return: GetProductsInfoBannerQuery;
    variables: GetProductsInfoBannerQueryVariables;
  };
  '#graphql\n  query GetSeasonalEvents {\n    metaobjects(first: 20, type: "seasonal_event") {\n      nodes {\n        id\n        type\n        name: field(key: "name") { value }\n        sectionTitle: field(key: "section_title") { value }\n        collection: field(key: "collection") {\n          reference {\n            ... on Collection {\n              id\n              handle\n            }\n          }\n        }\n        visibilityStart: field(key: "visibility_start") { value }\n        visibilityEnd: field(key: "visibility_end") { value }\n        activeDates: field(key: "active_dates") { value }\n        seasonalOnlyDates: field(key: "seasonal_only_dates") { value }\n        description: field(key: "description") { value }\n      }\n    }\n  }\n': {
    return: GetSeasonalEventsQuery;
    variables: GetSeasonalEventsQueryVariables;
  };
  '#graphql\n  query GetDeliveryAnchor($handle: String!) {\n    product(handle: $handle) {\n      id\n      handle\n      variants(first: 100) {\n        nodes {\n          id\n          sku\n          availableForSale\n          price {\n            amount\n            currencyCode\n          }\n          selectedOptions {\n            name\n            value\n          }\n        }\n      }\n    }\n  }\n': {
    return: GetDeliveryAnchorQuery;
    variables: GetDeliveryAnchorQueryVariables;
  };
  '#graphql\n  query ProductsFeed(\n    $country: CountryCode\n    $language: LanguageCode\n    $first: Int\n  ) @inContext(country: $country, language: $language) {\n    products(first: $first, sortKey: BEST_SELLING) {\n      nodes {\n        id\n        title\n        handle\n        description\n        vendor\n        featuredImage {\n          url\n        }\n        variants(first: 1) {\n          nodes {\n            id\n            sku\n            price {\n              amount\n              currencyCode\n            }\n            availableForSale\n            image {\n              url\n            }\n          }\n        }\n      }\n    }\n  }\n': {
    return: ProductsFeedQuery;
    variables: ProductsFeedQueryVariables;
  };
  '#graphql\n  query StoreRobots($country: CountryCode, $language: LanguageCode)\n   @inContext(country: $country, language: $language) {\n    shop {\n      id\n    }\n  }\n': {
    return: StoreRobotsQuery;
    variables: StoreRobotsQueryVariables;
  };
  '#graphql\n  query HomepageSettings {\n    shop {\n      homepageCollection: metafield(namespace: "custom", key: "homepage_collection") {\n        reference {\n          ... on Collection {\n            handle\n          }\n        }\n      }\n    }\n  }\n': {
    return: HomepageSettingsQuery;
    variables: HomepageSettingsQueryVariables;
  };
  '#graphql\n  query FeaturedProducts(\n    $country: CountryCode\n    $language: LanguageCode\n    $handle: String!\n  ) @inContext(country: $country, language: $language) {\n    collection(handle: $handle) {\n      title\n      description\n      descriptionHtml\n      products(first: 4) {\n        nodes {\n          ...MenuProduct\n        }\n      }\n    }\n  }\n  #graphql\n  fragment MenuProduct on Product {\n    id\n    handle\n    title\n    description\n    shortDescription: metafield(namespace: "custom", key: "short_description") {\n      value\n    }\n    productType\n    tags\n    vendor\n    encodedVariantExistence\n    encodedVariantAvailability\n    featuredImage {\n      id\n      url\n      altText\n      width\n      height\n    }\n    images(first: 5) {\n      nodes {\n        id\n        url\n        altText\n        width\n        height\n      }\n    }\n    priceRange {\n      minVariantPrice {\n        amount\n        currencyCode\n      }\n      maxVariantPrice {\n        amount\n        currencyCode\n      }\n    }\n    options {\n      name\n      optionValues {\n        name\n        firstSelectableVariant {\n          id\n          title\n          availableForSale\n          price {\n            amount\n            currencyCode\n          }\n          compareAtPrice {\n            amount\n            currencyCode\n          }\n          product {\n            id\n            title\n            handle\n            vendor\n          }\n          selectedOptions {\n            name\n            value\n          }\n          ...BundleComponents\n        }\n      }\n    }\n    selectedOrFirstAvailableVariant {\n      id\n      title\n      availableForSale\n      price {\n        amount\n        currencyCode\n      }\n      compareAtPrice {\n        amount\n        currencyCode\n      }\n      product {\n        id\n        title\n        handle\n        vendor\n      }\n      selectedOptions {\n        name\n        value\n      }\n      ...BundleComponents\n    }\n    adjacentVariants {\n      id\n      title\n      availableForSale\n      price {\n        amount\n        currencyCode\n      }\n      compareAtPrice {\n        amount\n        currencyCode\n      }\n      product {\n        id\n        title\n        handle\n        vendor\n      }\n      selectedOptions {\n        name\n        value\n      }\n      ...BundleComponents\n    }\n    addonProducts: metafield(namespace: "custom", key: "add_on_products") {\n      references(first: 10) {\n        nodes {\n          ... on ProductVariant {\n            ...AddonVariant\n          }\n        }\n      }\n    }\n    complimentaryAddons: metafield(namespace: "custom", key: "complimentary_add_on") {\n      references(first: 10) {\n        nodes {\n          ... on ProductVariant {\n            ...AddonVariant\n          }\n        }\n      }\n    }\n  }\n  #graphql\n  fragment AddonVariant on ProductVariant {\n    id\n    title\n    availableForSale\n    price {\n      amount\n      currencyCode\n    }\n    product {\n      id\n      title\n      handle\n      tags\n    }\n  }\n\n  #graphql\n  fragment BundleComponents on ProductVariant {\n    requiresComponents\n    components(first: 10) {\n      nodes {\n        productVariant {\n          id\n          title\n          image {\n            url\n            altText\n          }\n          product {\n            handle\n            title\n          }\n        }\n        quantity\n      }\n    }\n  }\n\n\n': {
    return: FeaturedProductsQuery;
    variables: FeaturedProductsQueryVariables;
  };
  '#graphql\n  query ArticleRedirect(\n    $articleHandle: String!\n    $blogHandle: String!\n    $country: CountryCode\n    $language: LanguageCode\n  ) @inContext(language: $language, country: $country) {\n    blog(handle: $blogHandle) {\n      handle\n      articleByHandle(handle: $articleHandle) {\n        handle\n      }\n    }\n  }\n': {
    return: ArticleRedirectQuery;
    variables: ArticleRedirectQueryVariables;
  };
  '#graphql\n  query BlogHandleRedirect(\n    $blogHandle: String!\n    $language: LanguageCode\n  ) @inContext(language: $language) {\n    blog(handle: $blogHandle) {\n      handle\n    }\n  }\n': {
    return: BlogHandleRedirectQuery;
    variables: BlogHandleRedirectQueryVariables;
  };
  '#graphql\n  query BlogHandlesForRedirect(\n    $language: LanguageCode\n    $first: Int = 1\n  ) @inContext(language: $language) {\n    blogs(first: $first) {\n      nodes {\n        handle\n      }\n    }\n  }\n': {
    return: BlogHandlesForRedirectQuery;
    variables: BlogHandlesForRedirectQueryVariables;
  };
  '#graphql\n  query Page(\n    $language: LanguageCode,\n    $country: CountryCode,\n    $handle: String!\n  )\n  @inContext(language: $language, country: $country) {\n    page(handle: $handle) {\n      handle\n      id\n      title\n      body\n      seo {\n        description\n        title\n      }\n    }\n  }\n': {
    return: PageQuery;
    variables: PageQueryVariables;
  };
  '#graphql\n  fragment Policy on ShopPolicy {\n    body\n    handle\n    id\n    title\n    url\n  }\n  query Policy(\n    $country: CountryCode\n    $language: LanguageCode\n    $privacyPolicy: Boolean!\n    $refundPolicy: Boolean!\n    $shippingPolicy: Boolean!\n    $termsOfService: Boolean!\n  ) @inContext(language: $language, country: $country) {\n    shop {\n      privacyPolicy @include(if: $privacyPolicy) {\n        ...Policy\n      }\n      shippingPolicy @include(if: $shippingPolicy) {\n        ...Policy\n      }\n      termsOfService @include(if: $termsOfService) {\n        ...Policy\n      }\n      refundPolicy @include(if: $refundPolicy) {\n        ...Policy\n      }\n    }\n  }\n': {
    return: PolicyQuery;
    variables: PolicyQueryVariables;
  };
  '#graphql\n  fragment PolicyItem on ShopPolicy {\n    id\n    title\n    handle\n  }\n  query Policies ($country: CountryCode, $language: LanguageCode)\n    @inContext(country: $country, language: $language) {\n    shop {\n      privacyPolicy {\n        ...PolicyItem\n      }\n      shippingPolicy {\n        ...PolicyItem\n      }\n      termsOfService {\n        ...PolicyItem\n      }\n      refundPolicy {\n        ...PolicyItem\n      }\n      subscriptionPolicy {\n        id\n        title\n        handle\n      }\n    }\n  }\n': {
    return: PoliciesQuery;
    variables: PoliciesQueryVariables;
  };
  '#graphql\n  query MenuProducts(\n    $country: CountryCode\n    $language: LanguageCode\n    $first: Int = 40\n    $sortKey: ProductSortKeys\n    $reverse: Boolean\n  ) @inContext(country: $country, language: $language) {\n    products(first: $first, sortKey: $sortKey, reverse: $reverse) {\n      nodes {\n        ...MenuProduct\n      }\n    }\n  }\n  #graphql\n  fragment MenuProduct on Product {\n    id\n    handle\n    title\n    description\n    shortDescription: metafield(namespace: "custom", key: "short_description") {\n      value\n    }\n    productType\n    tags\n    vendor\n    encodedVariantExistence\n    encodedVariantAvailability\n    featuredImage {\n      id\n      url\n      altText\n      width\n      height\n    }\n    images(first: 5) {\n      nodes {\n        id\n        url\n        altText\n        width\n        height\n      }\n    }\n    priceRange {\n      minVariantPrice {\n        amount\n        currencyCode\n      }\n      maxVariantPrice {\n        amount\n        currencyCode\n      }\n    }\n    options {\n      name\n      optionValues {\n        name\n        firstSelectableVariant {\n          id\n          title\n          availableForSale\n          price {\n            amount\n            currencyCode\n          }\n          compareAtPrice {\n            amount\n            currencyCode\n          }\n          product {\n            id\n            title\n            handle\n            vendor\n          }\n          selectedOptions {\n            name\n            value\n          }\n          ...BundleComponents\n        }\n      }\n    }\n    selectedOrFirstAvailableVariant {\n      id\n      title\n      availableForSale\n      price {\n        amount\n        currencyCode\n      }\n      compareAtPrice {\n        amount\n        currencyCode\n      }\n      product {\n        id\n        title\n        handle\n        vendor\n      }\n      selectedOptions {\n        name\n        value\n      }\n      ...BundleComponents\n    }\n    adjacentVariants {\n      id\n      title\n      availableForSale\n      price {\n        amount\n        currencyCode\n      }\n      compareAtPrice {\n        amount\n        currencyCode\n      }\n      product {\n        id\n        title\n        handle\n        vendor\n      }\n      selectedOptions {\n        name\n        value\n      }\n      ...BundleComponents\n    }\n    addonProducts: metafield(namespace: "custom", key: "add_on_products") {\n      references(first: 10) {\n        nodes {\n          ... on ProductVariant {\n            ...AddonVariant\n          }\n        }\n      }\n    }\n    complimentaryAddons: metafield(namespace: "custom", key: "complimentary_add_on") {\n      references(first: 10) {\n        nodes {\n          ... on ProductVariant {\n            ...AddonVariant\n          }\n        }\n      }\n    }\n  }\n  #graphql\n  fragment AddonVariant on ProductVariant {\n    id\n    title\n    availableForSale\n    price {\n      amount\n      currencyCode\n    }\n    product {\n      id\n      title\n      handle\n      tags\n    }\n  }\n\n  #graphql\n  fragment BundleComponents on ProductVariant {\n    requiresComponents\n    components(first: 10) {\n      nodes {\n        productVariant {\n          id\n          title\n          image {\n            url\n            altText\n          }\n          product {\n            handle\n            title\n          }\n        }\n        quantity\n      }\n    }\n  }\n\n\n': {
    return: MenuProductsQuery;
    variables: MenuProductsQueryVariables;
  };
  '#graphql\n  query SeasonalCollectionProductIds(\n    $handle: String!\n    $country: CountryCode\n    $language: LanguageCode\n  ) @inContext(country: $country, language: $language) {\n    collection(handle: $handle) {\n      products(first: 50) {\n        nodes {\n          id\n        }\n      }\n    }\n  }\n': {
    return: SeasonalCollectionProductIdsQuery;
    variables: SeasonalCollectionProductIdsQueryVariables;
  };
}

interface GeneratedMutationTypes {
  '#graphql\n  mutation CartLinesAdd(\n    $cartId: ID!\n    $lines: [CartLineInput!]!\n    $country: CountryCode = ZZ\n    $language: LanguageCode\n  ) @inContext(country: $country, language: $language) {\n    cartLinesAdd(cartId: $cartId, lines: $lines) {\n      cart {\n        ...CartApiMutation\n      }\n      userErrors {\n        field\n        message\n      }\n      warnings {\n        code\n        message\n        target\n      }\n    }\n  }\n  #graphql\n  fragment CartApiMutation on Cart {\n    updatedAt\n    id\n    checkoutUrl\n    totalQuantity\n    buyerIdentity {\n      countryCode\n      customer {\n        id\n        email\n        firstName\n        lastName\n        displayName\n      }\n      email\n      phone\n    }\n    lines(first: 100) {\n      nodes {\n        ...CartLineFields\n      }\n    }\n    cost {\n      subtotalAmount {\n        ...Money\n      }\n      totalAmount {\n        ...Money\n      }\n    }\n    deliveryGroups(first: 10) {\n      nodes {\n        selectedDeliveryOption {\n          title\n          estimatedCost {\n            ...Money\n          }\n        }\n      }\n    }\n    note\n    attributes {\n      key\n      value\n    }\n    discountCodes {\n      code\n      applicable\n    }\n    discountAllocations {\n      discountedAmount {\n        ...Money\n      }\n      targetType\n    }\n    appliedGiftCards {\n      id\n      lastCharacters\n      amountUsed {\n        ...Money\n      }\n      balance {\n        ...Money\n      }\n    }\n  }\n  #graphql\n  fragment CartLineFields on BaseCartLine {\n    id\n    quantity\n    attributes {\n      key\n      value\n    }\n    cost {\n      totalAmount {\n        ...Money\n      }\n      amountPerQuantity {\n        ...Money\n      }\n      compareAtAmountPerQuantity {\n        ...Money\n      }\n      subtotalAmount {\n        ...Money\n      }\n    }\n    discountAllocations {\n      discountedAmount {\n        ...Money\n      }\n      targetType\n      ... on CartCodeDiscountAllocation {\n        code\n      }\n      ... on CartAutomaticDiscountAllocation {\n        title\n      }\n    }\n    merchandise {\n      ... on ProductVariant {\n        id\n        sku\n        availableForSale\n        compareAtPrice {\n          ...Money\n        }\n        price {\n          ...Money\n        }\n        requiresShipping\n        title\n        image {\n          id\n          url\n          altText\n          width\n          height\n        }\n        product {\n          handle\n          title\n          id\n          vendor\n          tags\n          metafields(\n            identifiers: [\n              {namespace: "custom", key: "blackout_dates"}\n            ]\n          ) {\n            key\n            value\n            namespace\n          }\n        }\n        selectedOptions {\n          name\n          value\n        }\n        ...BundleComponents\n      }\n    }\n    ... on ComponentizableCartLine {\n      lineComponents {\n        id\n        quantity\n        merchandise {\n          ... on ProductVariant {\n            id\n            title\n            image {\n              url\n              altText\n            }\n            product {\n              title\n              handle\n            }\n          }\n        }\n      }\n    }\n  }\n  #graphql\n  fragment Money on MoneyV2 {\n    currencyCode\n    amount\n  }\n\n  #graphql\n  fragment BundleComponents on ProductVariant {\n    requiresComponents\n    components(first: 10) {\n      nodes {\n        productVariant {\n          id\n          title\n          image {\n            url\n            altText\n          }\n          product {\n            handle\n            title\n          }\n        }\n        quantity\n      }\n    }\n  }\n\n\n\n': {
    return: CartLinesAddMutation;
    variables: CartLinesAddMutationVariables;
  };
  '#graphql\n  mutation CartCreate(\n    $input: CartInput!\n    $country: CountryCode = ZZ\n    $language: LanguageCode\n  ) @inContext(country: $country, language: $language) {\n    cartCreate(input: $input) {\n      cart {\n        ...CartApiMutation\n      }\n      userErrors {\n        field\n        message\n      }\n      warnings {\n        code\n        message\n        target\n      }\n    }\n  }\n  #graphql\n  fragment CartApiMutation on Cart {\n    updatedAt\n    id\n    checkoutUrl\n    totalQuantity\n    buyerIdentity {\n      countryCode\n      customer {\n        id\n        email\n        firstName\n        lastName\n        displayName\n      }\n      email\n      phone\n    }\n    lines(first: 100) {\n      nodes {\n        ...CartLineFields\n      }\n    }\n    cost {\n      subtotalAmount {\n        ...Money\n      }\n      totalAmount {\n        ...Money\n      }\n    }\n    deliveryGroups(first: 10) {\n      nodes {\n        selectedDeliveryOption {\n          title\n          estimatedCost {\n            ...Money\n          }\n        }\n      }\n    }\n    note\n    attributes {\n      key\n      value\n    }\n    discountCodes {\n      code\n      applicable\n    }\n    discountAllocations {\n      discountedAmount {\n        ...Money\n      }\n      targetType\n    }\n    appliedGiftCards {\n      id\n      lastCharacters\n      amountUsed {\n        ...Money\n      }\n      balance {\n        ...Money\n      }\n    }\n  }\n  #graphql\n  fragment CartLineFields on BaseCartLine {\n    id\n    quantity\n    attributes {\n      key\n      value\n    }\n    cost {\n      totalAmount {\n        ...Money\n      }\n      amountPerQuantity {\n        ...Money\n      }\n      compareAtAmountPerQuantity {\n        ...Money\n      }\n      subtotalAmount {\n        ...Money\n      }\n    }\n    discountAllocations {\n      discountedAmount {\n        ...Money\n      }\n      targetType\n      ... on CartCodeDiscountAllocation {\n        code\n      }\n      ... on CartAutomaticDiscountAllocation {\n        title\n      }\n    }\n    merchandise {\n      ... on ProductVariant {\n        id\n        sku\n        availableForSale\n        compareAtPrice {\n          ...Money\n        }\n        price {\n          ...Money\n        }\n        requiresShipping\n        title\n        image {\n          id\n          url\n          altText\n          width\n          height\n        }\n        product {\n          handle\n          title\n          id\n          vendor\n          tags\n          metafields(\n            identifiers: [\n              {namespace: "custom", key: "blackout_dates"}\n            ]\n          ) {\n            key\n            value\n            namespace\n          }\n        }\n        selectedOptions {\n          name\n          value\n        }\n        ...BundleComponents\n      }\n    }\n    ... on ComponentizableCartLine {\n      lineComponents {\n        id\n        quantity\n        merchandise {\n          ... on ProductVariant {\n            id\n            title\n            image {\n              url\n              altText\n            }\n            product {\n              title\n              handle\n            }\n          }\n        }\n      }\n    }\n  }\n  #graphql\n  fragment Money on MoneyV2 {\n    currencyCode\n    amount\n  }\n\n  #graphql\n  fragment BundleComponents on ProductVariant {\n    requiresComponents\n    components(first: 10) {\n      nodes {\n        productVariant {\n          id\n          title\n          image {\n            url\n            altText\n          }\n          product {\n            handle\n            title\n          }\n        }\n        quantity\n      }\n    }\n  }\n\n\n\n': {
    return: CartCreateMutation;
    variables: CartCreateMutationVariables;
  };
  '#graphql\n  mutation cartGiftCardCodesUpdate($cartId: ID!, $giftCardCodes: [String!]!) {\n    cartGiftCardCodesUpdate(cartId: $cartId, giftCardCodes: $giftCardCodes) {\n      cart {\n        ...CartApiMutation\n      }\n      userErrors {\n        field\n        message\n        code\n      }\n      warnings {\n        code\n        message\n        target\n      }\n    }\n  }\n  #graphql\n  fragment CartApiMutation on Cart {\n    updatedAt\n    id\n    checkoutUrl\n    totalQuantity\n    buyerIdentity {\n      countryCode\n      customer {\n        id\n        email\n        firstName\n        lastName\n        displayName\n      }\n      email\n      phone\n    }\n    lines(first: 100) {\n      nodes {\n        ...CartLineFields\n      }\n    }\n    cost {\n      subtotalAmount {\n        ...Money\n      }\n      totalAmount {\n        ...Money\n      }\n    }\n    deliveryGroups(first: 10) {\n      nodes {\n        selectedDeliveryOption {\n          title\n          estimatedCost {\n            ...Money\n          }\n        }\n      }\n    }\n    note\n    attributes {\n      key\n      value\n    }\n    discountCodes {\n      code\n      applicable\n    }\n    discountAllocations {\n      discountedAmount {\n        ...Money\n      }\n      targetType\n    }\n    appliedGiftCards {\n      id\n      lastCharacters\n      amountUsed {\n        ...Money\n      }\n      balance {\n        ...Money\n      }\n    }\n  }\n  #graphql\n  fragment CartLineFields on BaseCartLine {\n    id\n    quantity\n    attributes {\n      key\n      value\n    }\n    cost {\n      totalAmount {\n        ...Money\n      }\n      amountPerQuantity {\n        ...Money\n      }\n      compareAtAmountPerQuantity {\n        ...Money\n      }\n      subtotalAmount {\n        ...Money\n      }\n    }\n    discountAllocations {\n      discountedAmount {\n        ...Money\n      }\n      targetType\n      ... on CartCodeDiscountAllocation {\n        code\n      }\n      ... on CartAutomaticDiscountAllocation {\n        title\n      }\n    }\n    merchandise {\n      ... on ProductVariant {\n        id\n        sku\n        availableForSale\n        compareAtPrice {\n          ...Money\n        }\n        price {\n          ...Money\n        }\n        requiresShipping\n        title\n        image {\n          id\n          url\n          altText\n          width\n          height\n        }\n        product {\n          handle\n          title\n          id\n          vendor\n          tags\n          metafields(\n            identifiers: [\n              {namespace: "custom", key: "blackout_dates"}\n            ]\n          ) {\n            key\n            value\n            namespace\n          }\n        }\n        selectedOptions {\n          name\n          value\n        }\n        ...BundleComponents\n      }\n    }\n    ... on ComponentizableCartLine {\n      lineComponents {\n        id\n        quantity\n        merchandise {\n          ... on ProductVariant {\n            id\n            title\n            image {\n              url\n              altText\n            }\n            product {\n              title\n              handle\n            }\n          }\n        }\n      }\n    }\n  }\n  #graphql\n  fragment Money on MoneyV2 {\n    currencyCode\n    amount\n  }\n\n  #graphql\n  fragment BundleComponents on ProductVariant {\n    requiresComponents\n    components(first: 10) {\n      nodes {\n        productVariant {\n          id\n          title\n          image {\n            url\n            altText\n          }\n          product {\n            handle\n            title\n          }\n        }\n        quantity\n      }\n    }\n  }\n\n\n\n': {
    return: CartGiftCardCodesUpdateMutation;
    variables: CartGiftCardCodesUpdateMutationVariables;
  };
  '#graphql\n  mutation cartGiftCardCodesRemove($cartId: ID!, $appliedGiftCardIds: [ID!]!) {\n    cartGiftCardCodesRemove(cartId: $cartId, appliedGiftCardIds: $appliedGiftCardIds) {\n      cart {\n        ...CartApiMutation\n      }\n      userErrors {\n        field\n        message\n        code\n      }\n      warnings {\n        code\n        message\n        target\n      }\n    }\n  }\n  #graphql\n  fragment CartApiMutation on Cart {\n    updatedAt\n    id\n    checkoutUrl\n    totalQuantity\n    buyerIdentity {\n      countryCode\n      customer {\n        id\n        email\n        firstName\n        lastName\n        displayName\n      }\n      email\n      phone\n    }\n    lines(first: 100) {\n      nodes {\n        ...CartLineFields\n      }\n    }\n    cost {\n      subtotalAmount {\n        ...Money\n      }\n      totalAmount {\n        ...Money\n      }\n    }\n    deliveryGroups(first: 10) {\n      nodes {\n        selectedDeliveryOption {\n          title\n          estimatedCost {\n            ...Money\n          }\n        }\n      }\n    }\n    note\n    attributes {\n      key\n      value\n    }\n    discountCodes {\n      code\n      applicable\n    }\n    discountAllocations {\n      discountedAmount {\n        ...Money\n      }\n      targetType\n    }\n    appliedGiftCards {\n      id\n      lastCharacters\n      amountUsed {\n        ...Money\n      }\n      balance {\n        ...Money\n      }\n    }\n  }\n  #graphql\n  fragment CartLineFields on BaseCartLine {\n    id\n    quantity\n    attributes {\n      key\n      value\n    }\n    cost {\n      totalAmount {\n        ...Money\n      }\n      amountPerQuantity {\n        ...Money\n      }\n      compareAtAmountPerQuantity {\n        ...Money\n      }\n      subtotalAmount {\n        ...Money\n      }\n    }\n    discountAllocations {\n      discountedAmount {\n        ...Money\n      }\n      targetType\n      ... on CartCodeDiscountAllocation {\n        code\n      }\n      ... on CartAutomaticDiscountAllocation {\n        title\n      }\n    }\n    merchandise {\n      ... on ProductVariant {\n        id\n        sku\n        availableForSale\n        compareAtPrice {\n          ...Money\n        }\n        price {\n          ...Money\n        }\n        requiresShipping\n        title\n        image {\n          id\n          url\n          altText\n          width\n          height\n        }\n        product {\n          handle\n          title\n          id\n          vendor\n          tags\n          metafields(\n            identifiers: [\n              {namespace: "custom", key: "blackout_dates"}\n            ]\n          ) {\n            key\n            value\n            namespace\n          }\n        }\n        selectedOptions {\n          name\n          value\n        }\n        ...BundleComponents\n      }\n    }\n    ... on ComponentizableCartLine {\n      lineComponents {\n        id\n        quantity\n        merchandise {\n          ... on ProductVariant {\n            id\n            title\n            image {\n              url\n              altText\n            }\n            product {\n              title\n              handle\n            }\n          }\n        }\n      }\n    }\n  }\n  #graphql\n  fragment Money on MoneyV2 {\n    currencyCode\n    amount\n  }\n\n  #graphql\n  fragment BundleComponents on ProductVariant {\n    requiresComponents\n    components(first: 10) {\n      nodes {\n        productVariant {\n          id\n          title\n          image {\n            url\n            altText\n          }\n          product {\n            handle\n            title\n          }\n        }\n        quantity\n      }\n    }\n  }\n\n\n\n': {
    return: CartGiftCardCodesRemoveMutation;
    variables: CartGiftCardCodesRemoveMutationVariables;
  };
  '#graphql\n  mutation CartAttributesUpdate($cartId: ID!, $attributes: [AttributeInput!]!) {\n    cartAttributesUpdate(cartId: $cartId, attributes: $attributes) {\n      cart {\n        id\n        attributes {\n          key\n          value\n        }\n      }\n      userErrors {\n        field\n        message\n      }\n    }\n  }\n': {
    return: CartAttributesUpdateMutation;
    variables: CartAttributesUpdateMutationVariables;
  };
  '#graphql\n  mutation CartBuyerIdentityUpdate($cartId: ID!, $buyerIdentity: CartBuyerIdentityInput!) {\n    cartBuyerIdentityUpdate(cartId: $cartId, buyerIdentity: $buyerIdentity) {\n      cart {\n        id\n        buyerIdentity {\n          preferences {\n            delivery {\n              deliveryMethod\n            }\n          }\n        }\n      }\n      userErrors {\n        field\n        message\n      }\n    }\n  }\n': {
    return: CartBuyerIdentityUpdateMutation;
    variables: CartBuyerIdentityUpdateMutationVariables;
  };
}

declare module '@shopify/hydrogen' {
  interface StorefrontQueries extends GeneratedQueryTypes {}
  interface StorefrontMutations extends GeneratedMutationTypes {}
}
