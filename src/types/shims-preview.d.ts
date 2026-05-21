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

declare module 'sortablejs' {
  export interface SortableEvent {
    oldIndex?: number;
    newIndex?: number;
    [key: string]: any;
  }
  export interface Options {
    animation?: number;
    draggable?: string;
    ghostClass?: string;
    chosenClass?: string;
    onEnd?: (evt: SortableEvent) => void | Promise<void>;
  }
  export default class Sortable {
    constructor(element: HTMLElement, options?: Options);
    destroy(): void;
  }
}

