import { Injectable } from "@angular/core";
import { MatDialog } from "@angular/material/dialog";
import { AppDialogData } from "../models/dialog.model";
import { AppDialogComponent } from "../shared/components/dialog/dialog";

@Injectable({ providedIn: 'root' })
export class AppDialogService {
  constructor(private matDialog: MatDialog) {}

  open(config: AppDialogData) {
    return this.matDialog
      .open(AppDialogComponent, {
        width: '520px',
        data: config
      })
      .afterClosed();
  }
}
