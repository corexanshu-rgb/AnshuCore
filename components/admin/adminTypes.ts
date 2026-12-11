export type AdminTabKey =
  | "overview"
  | "layout_nav"
  | "hero_copy"
  | "websites"
  | "apks"
  | "services_quote"
  | "mainpuri_about"
  | "footer_contact"
  | "seo_legal"
  | "inbox_reviews";

export type NotifyFn = (type: "success" | "error", message: string) => void;

export type ConfirmDeleteFn = (
  title: string,
  description: string,
  onConfirm: () => Promise<void>
) => void;
