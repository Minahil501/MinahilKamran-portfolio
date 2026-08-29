/**
 * The admin CRUD registry — one ResourceConfig per content type drives the
 * generic list/create/edit screens under /admin/[resource]. See
 * docs/ADMIN_CMS.md#generic-crud-pattern. Adding a new backend resource
 * later means adding one entry here, not a bespoke screen.
 */
import type { ResourceConfig } from "@/types/admin";

const DOMAIN_OPTIONS = [
  { value: "ai_ml", label: "AI/ML" },
  { value: "genai_llm_rag", label: "GenAI / LLM / RAG" },
  { value: "computer_vision", label: "Computer Vision" },
  { value: "data_science", label: "Data Science" },
  { value: "cloud_ai", label: "Cloud / AI Deployment" },
  { value: "full_stack", label: "Full-Stack" },
  { value: "other", label: "Other" },
];

const PROJECT_TYPE_OPTIONS = [
  { value: "professional", label: "Professional" },
  { value: "course", label: "Course" },
  { value: "experiment", label: "Experiment" },
];

const TIER_OPTIONS = [
  { value: "featured", label: "Featured" },
  { value: "supporting", label: "Supporting" },
  { value: "archive", label: "Archive" },
];

export const RESOURCES: Record<string, ResourceConfig> = {
  projects: {
    key: "projects",
    label: "Project",
    pluralLabel: "Projects",
    apiPath: "/projects",
    useSlug: true,
    hasPublishToggle: true,
    hasFeaturedToggle: true,
    titleField: "name",
    subtitleField: "tagline",
    columns: [
      { key: "name", label: "Name" },
      { key: "domain", label: "Domain", type: "badge" },
      { key: "tier", label: "Tier", type: "badge" },
      { key: "is_published", label: "Published", type: "boolean" },
    ],
    sections: [
      {
        title: "Basics",
        fields: [
          { key: "name", label: "Name", type: "text", required: true },
          { key: "tagline", label: "Tagline", type: "text", helpText: "Short one-line summary shown on cards." },
          { key: "domain", label: "Domain", type: "select", options: DOMAIN_OPTIONS },
          { key: "project_type", label: "Project Type", type: "select", options: PROJECT_TYPE_OPTIONS },
          { key: "course_name", label: "Course Name", type: "text", helpText: "Only relevant for course projects." },
          { key: "semester_year", label: "Semester / Year", type: "text" },
          { key: "year_start", label: "Year Start", type: "number" },
          { key: "year_end", label: "Year End", type: "number" },
        ],
      },
      {
        title: "Story",
        fields: [
          { key: "problem_statement", label: "Problem Statement", type: "textarea" },
          { key: "solution", label: "Solution", type: "textarea" },
          { key: "description_markdown", label: "Full Description", type: "markdown", required: true },
          {
            key: "features",
            label: "Key Features",
            type: "objectList",
            itemFields: [{ key: "text", label: "Feature", type: "text" }],
          },
          {
            key: "results",
            label: "Results / Metrics",
            type: "objectList",
            itemFields: [
              { key: "label", label: "Label", type: "text" },
              { key: "value", label: "Value", type: "text" },
            ],
          },
        ],
      },
      {
        title: "Links",
        fields: [
          { key: "github_url", label: "GitHub URL", type: "url" },
          { key: "live_demo_url", label: "Live Demo URL", type: "url" },
          { key: "documentation_url", label: "Documentation URL", type: "url" },
          { key: "video_url", label: "Video URL", type: "url" },
        ],
      },
      {
        title: "Media",
        fields: [{ key: "cover_image_media_id", label: "Cover Image", type: "media" }],
      },
      {
        title: "Relations",
        fields: [
          { key: "technology_ids", label: "Technologies", type: "relationMulti", optionsEndpoint: "/technologies", relatedKey: "technologies" },
          { key: "tag_ids", label: "Tags", type: "relationMulti", optionsEndpoint: "/tags", relatedKey: "tags" },
          {
            key: "team_members",
            label: "Team Members",
            type: "objectList",
            itemFields: [
              { key: "name", label: "Name", type: "text" },
              { key: "role", label: "Role", type: "text" },
              { key: "profile_url", label: "Profile URL", type: "url" },
            ],
          },
        ],
      },
      {
        title: "Visibility",
        fields: [
          { key: "is_domain_project", label: "Domain Project", type: "boolean" },
          { key: "is_featured", label: "Featured", type: "boolean" },
          { key: "tier", label: "Tier", type: "select", options: TIER_OPTIONS },
          { key: "display_order", label: "Display Order", type: "number" },
          { key: "is_published", label: "Published", type: "boolean" },
        ],
      },
    ],
  },

  experiences: {
    key: "experiences",
    label: "Experience",
    pluralLabel: "Experience",
    apiPath: "/experiences",
    useSlug: true,
    hasPublishToggle: true,
    hasFeaturedToggle: true,
    titleField: "position",
    subtitleField: "organization",
    columns: [
      { key: "position", label: "Position" },
      { key: "organization", label: "Organization" },
      { key: "employment_type", label: "Type", type: "badge" },
      { key: "is_published", label: "Published", type: "boolean" },
    ],
    sections: [
      {
        title: "Basics",
        fields: [
          { key: "organization", label: "Organization", type: "text", required: true },
          { key: "position", label: "Position", type: "text", required: true },
          {
            key: "employment_type",
            label: "Employment Type",
            type: "select",
            options: ["full_time", "part_time", "internship", "contract", "research", "other"].map((v) => ({ value: v, label: v.replace(/_/g, " ") })),
          },
          { key: "location", label: "Location", type: "text" },
          { key: "is_remote", label: "Remote", type: "boolean" },
          { key: "start_date", label: "Start Date", type: "date", required: true },
          { key: "end_date", label: "End Date", type: "date" },
          { key: "is_current", label: "Current Role", type: "boolean" },
        ],
      },
      {
        title: "Details",
        fields: [
          { key: "description_markdown", label: "Description", type: "markdown" },
          {
            key: "responsibilities",
            label: "Responsibilities",
            type: "objectList",
            itemFields: [{ key: "text", label: "Responsibility", type: "text" }],
          },
          {
            key: "achievements",
            label: "Achievements",
            type: "objectList",
            itemFields: [{ key: "text", label: "Achievement", type: "text" }],
          },
        ],
      },
      {
        title: "Links & Relations",
        fields: [
          { key: "external_url", label: "External URL", type: "url" },
          { key: "technology_ids", label: "Technologies", type: "relationMulti", optionsEndpoint: "/technologies", relatedKey: "technologies" },
        ],
      },
      {
        title: "Visibility",
        fields: [
          { key: "is_featured", label: "Featured", type: "boolean" },
          { key: "display_order", label: "Display Order", type: "number" },
          { key: "is_published", label: "Published", type: "boolean" },
        ],
      },
    ],
  },

  publications: {
    key: "publications",
    label: "Publication",
    pluralLabel: "Research",
    apiPath: "/publications",
    useSlug: true,
    hasPublishToggle: true,
    hasFeaturedToggle: true,
    titleField: "title",
    subtitleField: "venue",
    columns: [
      { key: "title", label: "Title" },
      { key: "venue", label: "Venue" },
      { key: "publication_date", label: "Date", type: "date" },
      { key: "is_published", label: "Published", type: "boolean" },
    ],
    sections: [
      {
        title: "Basics",
        fields: [
          { key: "title", label: "Title", type: "text", required: true },
          { key: "venue", label: "Venue", type: "text" },
          {
            key: "venue_type",
            label: "Venue Type",
            type: "select",
            options: ["conference", "journal", "workshop", "preprint", "other"].map((v) => ({ value: v, label: v })),
          },
          { key: "publication_date", label: "Publication Date", type: "date" },
          { key: "research_area", label: "Research Area", type: "text" },
        ],
      },
      {
        title: "Content",
        fields: [
          { key: "abstract", label: "Abstract", type: "textarea" },
          { key: "my_contribution", label: "My Contribution", type: "markdown" },
          { key: "keywords", label: "Keywords", type: "stringList" },
          {
            key: "authors",
            label: "Authors",
            type: "objectList",
            itemFields: [
              { key: "name", label: "Name", type: "text" },
              { key: "is_owner", label: "Is Me", type: "boolean" },
            ],
          },
        ],
      },
      {
        title: "Links",
        fields: [
          { key: "doi", label: "DOI", type: "text" },
          { key: "paper_url", label: "Paper URL", type: "url" },
          { key: "repository_url", label: "Repository URL", type: "url" },
          { key: "technology_ids", label: "Technologies", type: "relationMulti", optionsEndpoint: "/technologies", relatedKey: "technologies" },
        ],
      },
      {
        title: "Media",
        fields: [{ key: "cover_image_media_id", label: "Cover Image", type: "media" }],
      },
      {
        title: "Visibility",
        fields: [
          { key: "is_featured", label: "Featured", type: "boolean" },
          { key: "display_order", label: "Display Order", type: "number" },
          { key: "is_published", label: "Published", type: "boolean" },
        ],
      },
    ],
  },

  certifications: {
    key: "certifications",
    label: "Certification",
    pluralLabel: "Certifications",
    apiPath: "/certifications",
    useSlug: true,
    hasPublishToggle: true,
    hasFeaturedToggle: true,
    titleField: "name",
    subtitleField: "issuing_organization",
    columns: [
      { key: "name", label: "Name" },
      { key: "issuing_organization", label: "Issuer" },
      { key: "category", label: "Category", type: "badge" },
      { key: "is_published", label: "Published", type: "boolean" },
    ],
    sections: [
      {
        title: "Basics",
        fields: [
          { key: "name", label: "Name", type: "text", required: true },
          { key: "issuing_organization", label: "Issuing Organization", type: "text", required: true },
          {
            key: "category",
            label: "Category",
            type: "select",
            options: ["cloud", "ai_ml", "data", "dev", "other"].map((v) => ({ value: v, label: v })),
          },
          { key: "issue_date", label: "Issue Date", type: "date" },
          { key: "expiry_date", label: "Expiry Date", type: "date" },
        ],
      },
      {
        title: "Credential",
        fields: [
          { key: "credential_id", label: "Credential ID", type: "text" },
          { key: "credential_url", label: "Credential URL", type: "url" },
          { key: "skill_ids", label: "Related Skills", type: "relationMulti", optionsEndpoint: "/skills", relatedKey: "skills" },
        ],
      },
      {
        title: "Visibility",
        fields: [
          { key: "is_featured", label: "Featured", type: "boolean" },
          { key: "display_order", label: "Display Order", type: "number" },
          { key: "is_published", label: "Published", type: "boolean" },
        ],
      },
    ],
  },

  achievements: {
    key: "achievements",
    label: "Achievement",
    pluralLabel: "Achievements",
    apiPath: "/achievements",
    useSlug: true,
    hasPublishToggle: true,
    hasFeaturedToggle: true,
    titleField: "title",
    subtitleField: "organization",
    columns: [
      { key: "title", label: "Title" },
      { key: "category", label: "Category", type: "badge" },
      { key: "date", label: "Date", type: "date" },
      { key: "is_published", label: "Published", type: "boolean" },
    ],
    sections: [
      {
        title: "Basics",
        fields: [
          { key: "title", label: "Title", type: "text", required: true },
          { key: "organization", label: "Organization", type: "text" },
          { key: "date", label: "Date", type: "date" },
          {
            key: "category",
            label: "Category",
            type: "select",
            options: [
              "award",
              "funding",
              "competition",
              "publication_milestone",
              "mentoring_milestone",
              "cloud_badge_milestone",
              "other",
            ].map((v) => ({ value: v, label: v.replace(/_/g, " ") })),
          },
        ],
      },
      {
        title: "Details",
        fields: [
          { key: "description_markdown", label: "Description", type: "markdown" },
          { key: "proof_url", label: "Proof / Link", type: "url" },
          {
            key: "metrics",
            label: "Metrics",
            type: "objectList",
            itemFields: [
              { key: "label", label: "Label", type: "text" },
              { key: "value", label: "Value", type: "text" },
            ],
          },
        ],
      },
      {
        title: "Visibility",
        fields: [
          { key: "is_featured", label: "Featured", type: "boolean" },
          { key: "display_order", label: "Display Order", type: "number" },
          { key: "is_published", label: "Published", type: "boolean" },
        ],
      },
    ],
  },

  education: {
    key: "education",
    label: "Education",
    pluralLabel: "Education",
    apiPath: "/education",
    useSlug: false,
    hasPublishToggle: true,
    hasFeaturedToggle: false,
    titleField: "institution",
    subtitleField: "degree",
    columns: [
      { key: "institution", label: "Institution" },
      { key: "degree", label: "Degree" },
      { key: "is_published", label: "Published", type: "boolean" },
    ],
    sections: [
      {
        title: "Basics",
        fields: [
          { key: "institution", label: "Institution", type: "text", required: true },
          { key: "degree", label: "Degree", type: "text", required: true },
          { key: "field_of_study", label: "Field of Study", type: "text" },
          { key: "start_date", label: "Start Date", type: "date" },
          { key: "end_date", label: "End Date", type: "date" },
        ],
      },
      {
        title: "Details",
        fields: [
          { key: "grade_display", label: "Grade", type: "text" },
          { key: "show_grade", label: "Show Grade Publicly", type: "boolean" },
          { key: "description_markdown", label: "Description", type: "textarea" },
          { key: "relevant_coursework", label: "Relevant Coursework", type: "stringList" },
          { key: "external_url", label: "External URL", type: "url" },
        ],
      },
      {
        title: "Visibility",
        fields: [
          { key: "display_order", label: "Display Order", type: "number" },
          { key: "is_published", label: "Published", type: "boolean" },
        ],
      },
    ],
  },

  skills: {
    key: "skills",
    label: "Skill",
    pluralLabel: "Skills",
    apiPath: "/skills",
    useSlug: false,
    hasPublishToggle: false,
    // "Featured" here doubles as the on/off switch for the public Skills
    // section — the homepage only fetches ?featured_only=true.
    hasFeaturedToggle: true,
    titleField: "name",
    subtitleField: "category",
    columns: [
      { key: "name", label: "Name" },
      { key: "category", label: "Category", type: "badge" },
      { key: "proficiency_level", label: "Level" },
    ],
    sections: [
      {
        title: "Basics",
        fields: [
          { key: "name", label: "Name", type: "text", required: true },
          {
            key: "category",
            label: "Category",
            type: "select",
            options: [
              { value: "languages", label: "Languages" },
              { value: "frontend", label: "Frontend" },
              { value: "backend_db", label: "Backend & DB" },
              { value: "data_ai_ml", label: "Data Science & AI/ML" },
              { value: "deployment_tools", label: "Deployment & Tools" },
              { value: "other", label: "Other" },
            ],
          },
          {
            key: "proficiency_level",
            label: "Proficiency (optional, no fabricated %)",
            type: "select",
            options: ["familiar", "proficient", "advanced", "expert"].map((v) => ({ value: v, label: v })),
          },
          { key: "years_experience", label: "Years of Experience", type: "number" },
        ],
      },
      {
        title: "Relations",
        fields: [{ key: "project_ids", label: "Projects Using This Skill", type: "relationMulti", optionsEndpoint: "/projects", relatedKey: "projects" }],
      },
      {
        title: "Visibility",
        fields: [
          { key: "is_featured", label: "Featured", type: "boolean" },
          { key: "display_order", label: "Display Order", type: "number" },
        ],
      },
    ],
  },

  timeline: {
    key: "timeline",
    label: "Timeline Event",
    pluralLabel: "Timeline",
    apiPath: "/timeline",
    useSlug: false,
    hasPublishToggle: true,
    hasFeaturedToggle: true,
    titleField: "title",
    subtitleField: "organization",
    columns: [
      { key: "title", label: "Title" },
      { key: "category", label: "Category", type: "badge" },
      { key: "start_date", label: "Date", type: "date" },
      { key: "is_published", label: "Published", type: "boolean" },
    ],
    sections: [
      {
        title: "Basics",
        fields: [
          { key: "title", label: "Title", type: "text", required: true },
          { key: "organization", label: "Organization", type: "text" },
          {
            key: "category",
            label: "Category",
            type: "select",
            options: [
              "education",
              "experience",
              "research",
              "project",
              "leadership",
              "achievement",
              "certification",
              "volunteering",
              "other",
            ].map((v) => ({ value: v, label: v })),
          },
          { key: "start_date", label: "Start Date", type: "date", required: true },
          { key: "end_date", label: "End Date", type: "date" },
        ],
      },
      {
        title: "Details",
        fields: [
          { key: "description_markdown", label: "Description", type: "textarea" },
          { key: "external_url", label: "External URL", type: "url" },
          { key: "technology_ids", label: "Technologies", type: "relationMulti", optionsEndpoint: "/technologies", relatedKey: "technologies" },
        ],
      },
      {
        title: "Visibility",
        fields: [
          { key: "is_featured", label: "Featured", type: "boolean" },
          { key: "display_order", label: "Display Order", type: "number" },
          { key: "is_published", label: "Published", type: "boolean" },
        ],
      },
    ],
  },

  leadership: {
    key: "leadership",
    label: "Leadership Role",
    pluralLabel: "Leadership & Community",
    apiPath: "/leadership",
    useSlug: true,
    hasPublishToggle: true,
    hasFeaturedToggle: true,
    titleField: "role_title",
    subtitleField: "organization",
    columns: [
      { key: "role_title", label: "Role" },
      { key: "organization", label: "Organization" },
      { key: "role_kind", label: "Kind", type: "badge" },
      { key: "is_published", label: "Published", type: "boolean" },
    ],
    sections: [
      {
        title: "Basics",
        fields: [
          {
            key: "role_kind",
            label: "Kind",
            type: "select",
            options: [
              { value: "leadership", label: "Leadership" },
              { value: "ambassadorship", label: "Ambassadorship" },
              { value: "volunteering", label: "Volunteering" },
            ],
          },
          { key: "organization", label: "Organization", type: "text", required: true },
          { key: "role_title", label: "Role Title", type: "text", required: true },
          { key: "start_date", label: "Start Date", type: "date", required: true },
          { key: "end_date", label: "End Date", type: "date" },
          { key: "is_current", label: "Current Role", type: "boolean" },
        ],
      },
      {
        title: "Details",
        fields: [
          { key: "description_markdown", label: "Description", type: "textarea" },
          {
            key: "responsibilities",
            label: "Responsibilities",
            type: "objectList",
            itemFields: [{ key: "text", label: "Responsibility", type: "text" }],
          },
          {
            key: "achievements",
            label: "Achievements",
            type: "objectList",
            itemFields: [{ key: "text", label: "Achievement", type: "text" }],
          },
          { key: "external_url", label: "External URL", type: "url" },
        ],
      },
      {
        title: "Visibility",
        fields: [
          { key: "is_featured", label: "Featured", type: "boolean" },
          { key: "display_order", label: "Display Order", type: "number" },
          { key: "is_published", label: "Published", type: "boolean" },
        ],
      },
    ],
  },

  recommendations: {
    key: "recommendations",
    label: "Recommendation",
    pluralLabel: "Recommendations",
    apiPath: "/recommendations",
    useSlug: false,
    hasPublishToggle: true,
    hasFeaturedToggle: true,
    titleField: "person_name",
    subtitleField: "person_organization",
    columns: [
      { key: "person_name", label: "Name" },
      { key: "person_organization", label: "Organization" },
      { key: "is_published", label: "Approved & Published", type: "boolean" },
    ],
    sections: [
      {
        title: "Person",
        fields: [
          { key: "person_name", label: "Name", type: "text", required: true },
          { key: "person_position", label: "Position", type: "text" },
          { key: "person_organization", label: "Organization", type: "text" },
          { key: "linkedin_url", label: "LinkedIn URL", type: "url" },
        ],
      },
      {
        title: "Recommendation",
        fields: [
          { key: "recommendation_text", label: "Recommendation Text", type: "textarea", required: true },
          { key: "relationship_context", label: "Relationship / Context", type: "text" },
          { key: "date_received", label: "Date Received", type: "date" },
        ],
      },
      {
        title: "Visibility",
        fields: [
          { key: "is_featured", label: "Featured", type: "boolean" },
          { key: "display_order", label: "Display Order", type: "number" },
          { key: "is_published", label: "Approved (Published)", type: "boolean" },
        ],
      },
    ],
  },
};

export function getResourceConfig(key: string): ResourceConfig | undefined {
  return RESOURCES[key];
}

export const RESOURCE_NAV_ORDER = [
  "projects",
  "experiences",
  "publications",
  "certifications",
  "achievements",
  "timeline",
  "skills",
  "education",
  "leadership",
  "recommendations",
];
