export type ItemInput = {
  name: string;
  description: string;
  quantity: number;
  tags: string[];
};

export type ItemValidationResult =
  | { success: true; data: ItemInput }
  | { success: false; message: string };

export function validateItemInput(values: {
  name: FormDataEntryValue | string | null;
  description: FormDataEntryValue | string | null;
  quantity: FormDataEntryValue | string | null;
  tags: FormDataEntryValue | string | null;
}): ItemValidationResult {
  const name = textValue(values.name).trim().replace(/\s+/g, " ");
  const description = textValue(values.description).trim();
  const quantityText = textValue(values.quantity).trim();
  const quantity = Number(quantityText);

  if (!name) return failure("Enter an item name.");
  if (name.length > 120) return failure("Item names must be 120 characters or fewer.");
  if (description.length > 1_000) return failure("Descriptions must be 1,000 characters or fewer.");
  if (!/^\d+$/.test(quantityText) || !Number.isInteger(quantity) || quantity < 1 || quantity > 9_999) {
    return failure("Quantity must be a whole number from 1 to 9,999.");
  }

  const tags = Array.from(
    new Set(
      textValue(values.tags)
        .split(",")
        .map((tag) => tag.trim().replace(/\s+/g, " ").toLowerCase())
        .filter(Boolean),
    ),
  );
  if (tags.length > 10) return failure("Use no more than 10 tags per item.");
  if (tags.some((tag) => tag.length > 30)) {
    return failure("Each tag must be 30 characters or fewer.");
  }

  return { success: true, data: { name, description, quantity, tags } };
}

export async function tagIdForName(name: string) {
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(name));
  const hex = Array.from(new Uint8Array(digest), (byte) =>
    byte.toString(16).padStart(2, "0"),
  ).join("");
  return `tag_${hex.slice(0, 32)}`;
}

function textValue(value: FormDataEntryValue | string | null) {
  return typeof value === "string" ? value : "";
}

function failure(message: string): ItemValidationResult {
  return { success: false, message };
}
