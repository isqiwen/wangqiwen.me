export function canPreviewDrafts(): boolean {
  return process.env.NODE_ENV !== "production";
}
