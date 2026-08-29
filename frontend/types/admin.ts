// Config-driven admin CMS types — see docs/ADMIN_CMS.md#generic-crud-pattern.
// Every resource supplies a small ResourceConfig instead of a bespoke
// list/edit screen; DataTable and CrudForm render from it generically.

export type FieldType =
  | "text"
  | "textarea"
  | "markdown"
  | "select"
  | "boolean"
  | "number"
  | "date"
  | "url"
  | "relation" // single relation id, rendered as a <select> sourced from optionsEndpoint
  | "relationMulti" // list of relation ids (e.g. technology_ids), rendered as a tag picker
  | "stringList" // list[str], e.g. keywords / relevant_coursework
  | "objectList" // list of small sub-objects, e.g. features / results / responsibilities
  | "media"; // single Cloudinary-backed media id, rendered via MediaUploader

export interface SelectOption {
  value: string;
  label: string;
}

export interface FieldConfig {
  key: string;
  label: string;
  type: FieldType;
  required?: boolean;
  placeholder?: string;
  helpText?: string;
  options?: SelectOption[]; // for "select"
  optionsEndpoint?: string; // for "relation" / "relationMulti" — public GET returning [{id,name|title}]
  optionLabelKey?: string; // property to display for relation options, defaults to "name"
  relatedKey?: string; // for "relationMulti" — the resolved-objects key on the fetched record (e.g. "technology_ids" -> "technologies"); required, since pluralizing the field key programmatically is unreliable (technology -> technologies, not "technologys")
  itemFields?: FieldConfig[]; // for "objectList" — the shape of each row
  defaultValue?: unknown;
}

export interface FormSection {
  title: string;
  fields: FieldConfig[];
}

export type ColumnType = "text" | "badge" | "boolean" | "date" | "count";

export interface ColumnConfig {
  key: string;
  label: string;
  type?: ColumnType;
}

export interface ResourceConfig {
  key: string; // slug used in the /admin/[resource] route, e.g. "projects"
  label: string;
  pluralLabel: string;
  apiPath: string; // e.g. "/projects"
  useSlug: boolean; // whether the resource has a slug (affects nothing in the UI, informational)
  hasPublishToggle: boolean;
  hasFeaturedToggle: boolean;
  titleField: string; // which field to show as the row's primary label
  subtitleField?: string;
  columns: ColumnConfig[];
  sections: FormSection[];
}
