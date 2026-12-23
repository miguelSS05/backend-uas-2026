/** Representa los metadatos detallados de un archivo del sistema */
export interface IFileInfo {
  name: string;
  isDirectory: boolean;
  sizeBytes: number;
  formattedSize: string;
  modifiedAt: Date;
  permissions: string;
}

export type SortField = 'name' | 'size' | 'date';

export interface ICliOptions {
  targetPath: string;
  showHidden: boolean;
  sortBy: SortField;
}
