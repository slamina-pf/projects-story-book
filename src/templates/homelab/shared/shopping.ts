import type { ItemCategory, ShoppingItem, ShoppingList, User, Visibility } from '../apiTypes';

// The API's limits (ShoppingListCreate, ShoppingItemCreate).
export const MAX_LIST_NAME = 80;
export const MAX_ITEM_NAME = 120;
export const MAX_QUANTITY = 30;
export const MAX_NOTE = 200;

export const categoryLabels: Record<ItemCategory, string> = {
  PRODUCE: 'Fruit & vegetables',
  MEAT: 'Meat & fish',
  DAIRY: 'Dairy & eggs',
  BAKERY: 'Bakery',
  PANTRY: 'Pantry',
  FROZEN: 'Frozen',
  DRINKS: 'Drinks',
  CLEANING: 'Cleaning',
  PERSONAL_CARE: 'Personal care',
  PHARMACY: 'Pharmacy',
  HOUSEHOLD: 'Household',
  OTHER: 'Other'
};

/** Every category, in the order of the store. */
export const categories = Object.keys(categoryLabels) as ItemCategory[];

const isKnown = (category: string): category is ItemCategory => Object.hasOwn(categoryLabels, category);

/** Items by category in the store's order, without empty groups; unknown categories go to "Other". */
export const groupByCategory = (items: ShoppingItem[]) =>
  categories
    .map((category) => ({
      category,
      label: categoryLabels[category],
      items: items.filter((item) => (isKnown(item.category) ? item.category : 'OTHER') === category)
    }))
    .filter((group) => group.items.length > 0);

export const visibilityLabels: Record<Visibility, string> = {
  FAMILY: 'Family',
  PRIVATE: 'Private',
  SHARED: 'Shared'
};

/** Error messages both shopping pages show for the API's codes. */
export const shoppingMessages: Record<string, string> = {
  NOT_OWNER: 'Only the person who created the list can do that.',
  FORBIDDEN: 'You can’t change shopping lists.',
  NOT_FOUND: 'That’s not there any more. Someone may have deleted it.',
  LIST_NOT_SHARED: 'The list isn’t shared any more. Reload the page and try again.',
  INVALID_SHARE_TARGET: 'The list can’t be shared with one of those people. Choose again.',
  INVALID_CURSOR: 'The lists changed. Reload the page to see them all.',
  TOO_MANY_REQUESTS: 'Too many requests.',
  SERVICE_UNAVAILABLE: 'Shopping lists are unavailable right now. Try again in a moment.'
};

/** "Created by Mamá" when the list is someone else's and their name is known. */
export const ownerText = (list: ShoppingList, userId: string, members: User[]) => {
  const owner = members.find((member) => member.id === list.owner_id);
  return owner && owner.id !== userId ? `Created by ${owner.display_name}` : null;
};

/** Name and audience of a list, as the create and settings forms edit them. */
export interface ListValues {
  name: string;
  visibility: Visibility;
  shared_with: string[];
}

export type ListErrors = Partial<Record<keyof ListValues, string>>;

export const listFields: (keyof ListValues)[] = ['name', 'visibility', 'shared_with'];

/** The form's own checks, before calling the API. */
export const validateList = (values: ListValues): ListErrors => {
  const found: ListErrors = {};
  if (!values.name.trim()) found.name = 'Enter a name for the list.';
  if (values.visibility === 'SHARED' && values.shared_with.length === 0) found.shared_with = 'Choose at least one person.';
  return found;
};

/** Fields of the item forms, whose errors are shown next to them. */
export const itemFields = ['name', 'quantity', 'note', 'category'];
