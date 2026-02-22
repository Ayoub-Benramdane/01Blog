import { Component, Inject } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';

import { AppDialogData } from '../../../models/dialog.model';

@Component({
  selector: 'app-app-dialog',
  standalone: true,
  imports: [
    CommonModule,
    MatDialogModule,
    MatButtonModule,
    MatFormFieldModule,
    MatInputModule,
    FormsModule
  ],
  templateUrl: './dialog.html',
  styleUrls: ['./dialog.css']
})
export class AppDialogComponent {
  value = '';

  constructor(
    private dialogRef: MatDialogRef<AppDialogComponent>,
    @Inject(MAT_DIALOG_DATA) public data: AppDialogData
  ) {}

  confirm() {
    if (this.data.type === 'confirmation') {
      this.dialogRef.close(true);
    } else {
      this.dialogRef.close(this.value);
    }
  }

  cancel() {
    this.dialogRef.close(false);
  }
}
