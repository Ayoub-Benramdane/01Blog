import {
  Component,
  EventEmitter,
  Output,
  Input,
  WritableSignal,
  signal,
  SimpleChanges,
  ChangeDetectorRef,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { CategoryService } from '../../services/category.service';
import { PostService } from '../../services/post.service';
import { Post } from '../../models/post.model';
import { Category } from '../../models/category.model';
import { AppDialogService } from '../../services/dialog.service';
import { MatSnackBar } from '@angular/material/snack-bar';
import { MediaFile } from '../../models/media.model';

@Component({
  selector: 'app-create-post',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './create-post.html',
  styleUrls: ['./create-post.css'],
})
export class CreatePost {
  @Input() isModalOpen: boolean = false;
  @Input() currentUser: any;
  @Input() postToEdit?: Post | null;
  @Output() postSaved = new EventEmitter<Post>();
  @Output() modalClosed = new EventEmitter<void>();

  isEditMode = false;

  @Output() postCreated = new EventEmitter<Post>();

  postForm: FormGroup;
  selectedMedia: MediaFile[] = [];
  selectedCategories: number[] = [];
  errorMessage: string = '';
  isSubmitting: boolean = false;
  oldMediaPaths: string[] = [];

  availableCategories: WritableSignal<Category[]> = signal([]);

  constructor(
    private categoryService: CategoryService,
    private postService: PostService,
    private fb: FormBuilder,
    private router: Router,
    private cdr: ChangeDetectorRef,
    private dialog: AppDialogService,
    private snackBar: MatSnackBar,
  ) {
    this.postForm = this.fb.group({
      title: ['', [Validators.required, Validators.maxLength(100)]],
      content: ['', [Validators.required, Validators.maxLength(5000)]],
      categories: [[]],
      media: [[]],
    });
  }

  ngOnInit(): void {
    if (!localStorage.getItem('token')) {
      this.router.navigate(['/login']);
    }
    this.loadCategories();
  }

  ngOnChanges(changes: SimpleChanges) {
    if (this.postToEdit) {
      this.isEditMode = true;

      this.postForm.patchValue({
        title: this.postToEdit.title,
        content: this.postToEdit.content,
      });

      this.selectedCategories = this.postToEdit.categories.map((c) => c.id);

      this.selectedMedia = this.postToEdit.media.map((m) => ({
        file: null,
        preview: m.url,
        type: m.type === 'IMAGE' ? 'image' : 'video',
      }));

      this.oldMediaPaths = this.postToEdit.media.map((m) => m.url);
    }

    if (changes['postToEdit'] && !this.postToEdit) {
      this.isEditMode = false;
      this.resetForm();
    }
  }

  closeModal() {
    this.postToEdit = null;
    this.isEditMode = false;
    this.resetForm();
    this.modalClosed.emit();
  }

  resetForm() {
    this.postForm.reset();
    this.selectedMedia = [];
    this.selectedCategories = [];
    this.errorMessage = '';
    this.isSubmitting = false;
  }

  loadCategories() {
    this.categoryService.getCategories().subscribe({
      next: (categories) => {
        this.availableCategories.set(categories);
      },
      error: (error) => {
        this.dialog
          .open({
            title: 'Error',
            message: error.message || 'Failed to load categories',
            type: 'confirmation',
            confirmText: 'OK',
          })
          .subscribe();
      },
    });
  }

  toggleCategory(category: Category) {
    const index = this.selectedCategories.indexOf(category.id);

    if (index > -1) {
      this.selectedCategories.splice(index, 1);
    } else {
      if (this.selectedCategories.length < 3) {
        this.selectedCategories.push(category.id);
      } else {
        this.errorMessage = 'You can select up to 3 categories only';
        setTimeout(() => (this.errorMessage = ''), 3000);
      }
    }

    this.postForm.patchValue({ categories: this.selectedCategories });
  }

  isCategorySelected(category: Category): boolean {
    return this.selectedCategories.includes(category.id);
  }

  onMediaSelected(event: any) {
    const files: FileList = event.target.files;

    if (!files || files.length === 0) return;

    // Check total media count
    if (this.selectedMedia.length + files.length > 10) {
      this.errorMessage = 'You can upload up to 10 media files only';
      setTimeout(() => (this.errorMessage = ''), 3000);
      return;
    }

    Array.from(files).forEach((file) => {
      // Validate file size (10MB max)
      if (file.size > 10 * 1024 * 1024) {
        this.errorMessage = `File ${file.name} is too large. Max size is 10MB`;
        setTimeout(() => (this.errorMessage = ''), 3000);
        return;
      }

      // Validate file type
      const isImage = file.type.startsWith('image/');
      const isVideo = file.type.startsWith('video/');

      if (!isImage && !isVideo) {
        this.errorMessage = `File ${file.name} is not a valid image or video`;
        setTimeout(() => (this.errorMessage = ''), 3000);
        return;
      }

      // Create preview
      const reader = new FileReader();
      reader.onload = (e: any) => {
        this.selectedMedia.push({
          file: file,
          preview: e.target.result,
          type: isImage ? 'image' : 'video',
        });
        this.cdr.detectChanges();
      };
      reader.readAsDataURL(file);
    });

    // Clear input
    event.target.value = '';
  }

  removeMedia(index: number) {
    this.selectedMedia.splice(index, 1);
    this.oldMediaPaths.splice(index, 1);
    this.cdr.detectChanges();
  }

  async submitPost() {
    if (this.isEditMode) {
      if (this.postForm.invalid) {
        this.errorMessage = 'Please fill in all required fields';
        setTimeout(() => (this.errorMessage = ''), 3000);
        return;
      }

      this.isSubmitting = true;
      this.errorMessage = '';
      try {
        const formData = new FormData();
        formData.append('id', this.postToEdit!.id);
        formData.append('title', this.postForm.get('title')?.value);
        formData.append('content', this.postForm.get('content')?.value);
        formData.append('author', this.currentUser.username);
        this.selectedCategories.forEach((id) => {
          formData.append('categories', id.toString());
        });

        this.selectedMedia.forEach((media) => {
          if (media.file) {
            formData.append('media', media.file);
          }
        });

        this.oldMediaPaths.forEach((path) => {
          formData.append('existingMediaPaths', path);
        });

        //log size of request
        let totalSize = 0;
        formData.forEach((value) => {
          if (value instanceof File) {
            totalSize += value.size;
          }
        });
        console.log('Total request size: ' + totalSize + ' bytes');

        this.postService.updatePost(formData).subscribe({
          next: (updatedPost) => {
            this.snackBar.open('Post updated successfully!', '', {
              duration: 3000,
              panelClass: ['success-snackbar'],
            });
            this.postSaved.emit(updatedPost);
            this.modalClosed.emit();
          },
          error: (error) => {
            console.log(error);
            this.isSubmitting = false;
            const errorMsg =
              error.error?.message ||
              error.error?.[0] ||
              'Failed to update post. Please try again.';
            this.dialog
              .open({
                title: 'Error',
                message: errorMsg,
                type: 'confirmation',
                confirmText: 'OK',
              })
              .subscribe();
            this.cdr.detectChanges();
          },
        });
      } catch (error: any) {
        
        this.isSubmitting = false;
        this.dialog
          .open({
            title: 'Error',
            message: error.message || 'Failed to update post. Please try again.',
            type: 'confirmation',
            confirmText: 'OK',
          })
          .subscribe();
        this.cdr.detectChanges();
      }
    } else {
      if (this.postForm.invalid) {
        this.errorMessage = 'Please fill in all required fields';
        setTimeout(() => (this.errorMessage = ''), 3000);
        return;
      }

      this.isSubmitting = true;
      this.errorMessage = '';
      try {
        const formData = new FormData();
        formData.append('title', this.postForm.get('title')?.value);
        formData.append('content', this.postForm.get('content')?.value);
        formData.append('author', this.currentUser.username);
        this.selectedCategories.forEach((id) => {
          formData.append('categories', id.toString());
        });

        this.selectedMedia.forEach((media) => {
          if (media.file) {
            formData.append('media', media.file);
          }
        });

        //log size of request
        let totalSize = 0;
        formData.forEach((value) => {
          if (value instanceof File) {
            totalSize += value.size;
          }
        });

        this.postService.createPost(formData).subscribe({
          next: (response) => {
            this.snackBar.open('Post created successfully!', '', {
              duration: 3000,
              panelClass: ['success-snackbar'],
            });
            this.postSaved.emit(response);
            this.modalClosed.emit();
          },
          error: (error) => {
            this.isSubmitting = false;
            console.log('error', error);

            const errorMsg =
              error.error?.message ||
              error.error?.error ||
              error.error?.[0] ||
              'Failed to create post. Please try again.';
            this.dialog
              .open({
                title: 'Error',
                message: errorMsg,
                type: 'confirmation',
                confirmText: 'OK',
              })
              .subscribe();
            this.cdr.detectChanges();
          },
        });
      } catch (error: any) {
        this.isSubmitting = false;
        this.dialog
          .open({
            title: 'Error',
            message: error.message || 'Failed to create post. Please try again.',
            type: 'confirmation',
            confirmText: 'OK',
          })
          .subscribe();
        this.cdr.detectChanges();
      }
    }
  }
}
