export function dateDisplayFormat(date: string | undefined): string {
    if (!date) {
      return "No date available";
    }

    return new Date(date)
      .toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
      })
      .replace(",", ".");
  }