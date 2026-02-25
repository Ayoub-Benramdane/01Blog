export interface ErrorMessage {
  message: string;
  statusCode: number;
  shouldNavigate?: boolean;
  navigateTo?: string;
  shouldShowSnackBar?: boolean;
}