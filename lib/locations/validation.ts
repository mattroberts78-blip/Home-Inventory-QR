export type LocationInput = {
  name: string;
  description: string;
};

export type ValidationResult =
  | { success: true; data: LocationInput }
  | { success: false; message: string };

export function validateLocationInput(
  nameValue: FormDataEntryValue | string | null,
  descriptionValue: FormDataEntryValue | string | null,
): ValidationResult {
  const name = typeof nameValue === "string" ? nameValue.trim().replace(/\s+/g, " ") : "";
  const description = typeof descriptionValue === "string" ? descriptionValue.trim() : "";

  if (!name) return { success: false, message: "Enter a location name." };
  if (name.length > 80) {
    return { success: false, message: "Location names must be 80 characters or fewer." };
  }
  if (description.length > 500) {
    return { success: false, message: "Descriptions must be 500 characters or fewer." };
  }

  return { success: true, data: { name, description } };
}
