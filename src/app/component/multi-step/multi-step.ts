import { Component, inject } from '@angular/core';
import {
  AbstractControl,
  FormBuilder,
  FormGroup,
  ReactiveFormsModule,
  ValidationErrors,
  Validators,
} from '@angular/forms';

@Component({
  selector: 'app-multi-step',
  standalone: true,
  imports: [ReactiveFormsModule],
  templateUrl: './multi-step.html',
  styleUrl: './multi-step.scss',
})
export class MultiStep {
  private fb = inject(FormBuilder);

  public form: FormGroup;
  public currentStep = 1;
  public categories: string[] = ['Hardware', 'Software', 'Process'];
  public locations: string[] = ['Mumbai', 'Delhi', 'Bangalore', 'Chennai', 'Pune'];
  public investigators: string[] = ['John', 'Alice', 'Bob'];
  public persons: string[] = ['Rahul', 'Priya', 'Amit'];
  public reviewers: string[] = ['Manager1', 'Manager2'];

  noFutureDate = (control: AbstractControl): ValidationErrors | null => {
    if (!control.value) return null;
    return new Date(control.value) > new Date() ? { futureDate: true } : null;
  };

  futureDate = (control: AbstractControl): ValidationErrors | null => {
    if (!control.value) return null;
    return new Date(control.value) <= new Date() ? { notFuture: true } : null;
  };

  positiveNumber(control: AbstractControl): ValidationErrors | null {
    const value = control.value;

    if (value === null || value === undefined || value === '') {
      return null;
    }

    const numericValue = Number(value);

    if (isNaN(numericValue) || numericValue <= 0) {
      return { notPositive: true };
    }

    return null;
  }

  investigationAfterReported = (control: AbstractControl): ValidationErrors | null => {
    const reported = this.form?.get('step1.reportedDate')?.value;
    if (!control.value || !reported) return null;

    return new Date(control.value) < new Date(reported) ? { beforeReported: true } : null;
  };

  targetAfterInvestigation = (control: AbstractControl): ValidationErrors | null => {
    const investigation = this.form?.get('step2.investigationDate')?.value;
    if (!control.value || !investigation) return null;

    return new Date(control.value) <= new Date(investigation) ? { invalidTarget: true } : null;
  };

  reviewAfterTarget = (control: AbstractControl): ValidationErrors | null => {
    const target = this.form?.get('step3.targetDate')?.value;
    if (!control.value || !target) return null;

    return new Date(control.value) < new Date(target) ? { invalidReviewDate: true } : null;
  };

  duplicateWhyValidator(group: AbstractControl): ValidationErrors | null {
    const why1 = group.get('why1')?.value?.trim().toLowerCase();
    const why2 = group.get('why2')?.value?.trim().toLowerCase();
    const why3 = group.get('why3')?.value?.trim().toLowerCase();

    const values = [why1, why2, why3].filter((v) => v); // remove empty

    const hasDuplicate = new Set(values).size !== values.length;

    return hasDuplicate ? { duplicateWhy: true } : null;
  }

  autocompleteValidator(list: string[]) {
    return (control: AbstractControl): ValidationErrors | null => {
      if (!control.value) return null;

      const isValid = list.some((item) => item.toLowerCase() === control.value.toLowerCase());

      return isValid ? null : { mustMatch: true };
    };
  }

  ngOnInit() {
    this.form = this.fb.group({
      step1: this.fb.group({
        problemTitle: [
          '',
          [Validators.required, Validators.minLength(5), Validators.maxLength(100)],
        ],
        problemDescription: ['', [Validators.required, Validators.minLength(20)]],
        category: ['', Validators.required],
        reportedDate: ['', [Validators.required, this.noFutureDate]],
        location: ['', [Validators.required, this.autocompleteValidator(this.locations)]],
      }),

      step2: this.fb.group(
        {
          why1: ['', Validators.required],
          why2: ['', Validators.required],
          why3: ['', Validators.required],
          investigationDate: ['', [Validators.required, this.investigationAfterReported]],
          investigator: ['', Validators.required],
        },
        { validators: this.duplicateWhyValidator },
      ),

      step3: this.fb.group({
        actionPlan: ['', [Validators.required, Validators.minLength(15)]],
        responsiblePerson: ['', Validators.required],
        targetDate: ['', [Validators.required, this.futureDate, this.targetAfterInvestigation]],
        budget: ['', [Validators.required, this.positiveNumber]],
      }),

      step4: this.fb.group({
        reviewer: ['', Validators.required],
        reviewDate: ['', [Validators.required, this.reviewAfterTarget]],
        approvalStatus: ['', Validators.required],
        comments: [''],
      }),
    });

    this.form.get('step4.approvalStatus')?.valueChanges.subscribe((status) => {
      const commentsControl = this.form.get('step4.comments');

      if (status === 'Rejected') {
        commentsControl?.setValidators([Validators.required]);
      } else {
        commentsControl?.clearValidators();
        commentsControl?.setValue('');
      }
      commentsControl?.updateValueAndValidity();
    });
  }

  // next() {
  //   const currentGroup = this.form.get('step' + this.currentStep);
  //   if (currentGroup?.invalid) {
  //     currentGroup.markAllAsTouched();
  //     return;
  //   }
  //   this.currentStep++;
  // }
  
  next() {
    this.currentStep++;
  }

  previous() {
    this.currentStep--;
  }

  saveDraft() {
    console.log('Draft Saved', this.form.value);
  }

  submitFinal() {
    if (this.form.valid) {
      console.log('Final Submitted', this.form.value);
    } else {
      this.form.markAllAsTouched();
    }
  }
}
