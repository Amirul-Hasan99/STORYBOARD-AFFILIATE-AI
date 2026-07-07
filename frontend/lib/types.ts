export type Platform = "tiktok" | "shopee" | "tiktok_shopee" | "instagram";
export type ShotStatus = "draft" | "prompt_ready" | "generated" | "approved";

export interface User {
  id: string;
  name: string;
  email: string;
}

export interface Project {
  id: string;
  name: string;
  platform: Platform;
  product_name: string | null;
  product_link: string | null;
  description: string | null;
  style_reference: string | null;
  created_at: string;
  updated_at: string;
  shot_count: number;
}

export interface Shot {
  id: string;
  project_id: string;
  order_index: number;
  segment: string;
  title: string;
  visual_description: string | null;
  camera_angle: string | null;
  duration_seconds: number;
  voiceover_script: string | null;
  on_screen_text: string | null;
  image_prompt: string | null;
  reference_image_path: string | null;
  generated_image_path: string | null;
  status: ShotStatus;
  notes: string | null;
}
