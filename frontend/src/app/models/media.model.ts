export interface Media {
  id: string;
  url: string;
  type: string;
}


export interface MediaFile {
  file: File | null;
  preview: string;
  type: 'image' | 'video';
}