export type DialogType = 'confirmation' | 'update';

export interface AppDialogData {
  title: string;
  message?: string;
  type: DialogType;
  inputType?: 'text' | 'email' | 'password';
  confirmText?: string;
  cancelText?: string;
}
