export function validateBinDescription(
  value: FormDataEntryValue | string | null,
) {
  const description = typeof value === "string" ? value.trim() : "";
  if (description.length > 500) {
    return {
      success: false as const,
      message: "Bin descriptions must be 500 characters or fewer.",
    };
  }
  return { success: true as const, data: { description } };
}

export function formatBinNumber(number: number) {
  return String(number).padStart(3, "0");
}
