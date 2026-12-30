/**
 * Validates capsule creation or update payloads cleanly.
 */
export function validateCapsuleInput({ title, secretMessage, photoUrl, unlockAt }) {
  const errors = [];

  if (!title || typeof title !== "string" || title.trim().length < 2) {
    errors.push("Title must be at least 2 characters.");
  } else if (title.trim().length > 100) {
    errors.push("Title cannot exceed 100 characters.");
  }

  if (
    !secretMessage ||
    typeof secretMessage !== "string" ||
    secretMessage.trim().length < 1
  ) {
    errors.push("Secret message is required.");
  } else if (secretMessage.trim().length > 2000) {
    errors.push("Secret message cannot exceed 2000 characters.");
  }

  if (photoUrl && typeof photoUrl === "string" && photoUrl.trim() !== "") {
    try {
      const parsed = new URL(photoUrl.trim());
      if (!["http:", "https:"].includes(parsed.protocol)) {
        errors.push("Photo URL must start with http:// or https://.");
      }
    } catch {
      errors.push("Photo URL must be a valid web link.");
    }
  }

  if (unlockAt !== undefined) {
    const date = new Date(unlockAt);
    if (Number.isNaN(date.getTime())) {
      errors.push("Invalid unlock date/time.");
    }
  }

  return {
    valid: errors.length === 0,
    errors,
  };
}
