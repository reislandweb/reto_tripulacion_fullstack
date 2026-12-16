function validateDomain(value) {
  if (typeof value !== "string") return null;

  const input = value.trim().replace(/\.$/, "");
  if (!input || input.length > 253 || /[/:?#@\\\s]/.test(input)) {
    return null;
  }

  let domain;
  try {
    domain = new URL(`http://${input}`).hostname.toLowerCase();
  } catch {
    return null;
  }

  const labels = domain.split(".");
  const validLabels = labels.every(
    (label) =>
      label.length >= 1 &&
      label.length <= 63 &&
      /^[a-z0-9](?:[a-z0-9-]*[a-z0-9])?$/.test(label),
  );

  return labels.length >= 2 && validLabels && /[a-z]/.test(labels.at(-1))
    ? domain
    : null;
}

module.exports = {
  validateDomain,
};
