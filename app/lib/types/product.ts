import type {MenuProductFragment} from 'storefrontapi.generated';
import type {ProductExperiencePreset} from '~/lib/productExperience';
import type {ProductCategoryKey} from '~/lib/config/productCategories';

export type MenuProduct = MenuProductFragment;

export type MenuProductVariant = NonNullable<
  MenuProduct['selectedOrFirstAvailableVariant']
>;

export type EnrichedProduct = MenuProduct & {
  preset: ProductExperiencePreset;
  filterCategories?: string[];
};

export type GroupedProducts = Array<{
  key: ProductCategoryKey;
  title: string;
  subtitle: string;
  products: EnrichedProduct[];
}>;
