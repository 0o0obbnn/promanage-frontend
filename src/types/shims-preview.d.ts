declare module 'docx-preview' {
  export function renderAsync(data: Blob | ArrayBuffer, container: HTMLElement, bodyContainer?: HTMLElement, options?: any): Promise<any>;
}

declare module 'vue-pdf-embed' {
  import { DefineComponent } from 'vue';
  const VuePdfEmbed: DefineComponent<{
    source: any;
    page?: number;
    scale?: number;
    width?: number;
    height?: number;
  }, object, any>;
  export default VuePdfEmbed;
}

declare module 'xlsx' {
  const XLSX: any;
  export default XLSX;
  export const read: any;
  export const utils: any;
}
