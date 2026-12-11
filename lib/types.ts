export type MediaItem = {
  _id: string; title: string; description: string; category: string; album?: string;
  kind: "image" | "video" | "document"; url: string; publicId: string;
  format?: string; createdAt: string; thumbnail?: string;
};
