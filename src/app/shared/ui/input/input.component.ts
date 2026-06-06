import { Component, Input, Output, EventEmitter, forwardRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ControlValueAccessor, NG_VALUE_ACCESSOR, FormsModule } from '@angular/forms';

@Component({
  selector: 'app-input',
  standalone: true,
  imports: [CommonModule, FormsModule],
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => InputComponent),
      multi: true
    }
  ],
  template: `
    <div [ngClass]="[noMargin ? '' : (size === 'sm' ? 'mb-2' : 'mb-4')]">
      <label *ngIf="label" 
        [ngClass]="size === 'sm' ? 'text-[12px]  font-medium tracking-wide text-surface-400 mb-1 ml-0' : 'text-sm font-medium text-surface-900 mb-3 ml-1'"
        class="block">
        {{label}} <span *ngIf="required" class="text-red-500">*</span>
      </label>
      <div class="relative" [ngSwitch]="type">
        <!-- Textarea -->
        <textarea *ngSwitchCase="'textarea'"
          [placeholder]="placeholder"
          [disabled]="isDisabled"
          [(ngModel)]="value"
          (blur)="onTouched()"
          (input)="input.emit($event)"
          rows="4"
          class="w-full rounded-lg border-surface-200 bg-white px-4 py-2.5 text-sm text-surface-800 placeholder:text-surface-400 focus:border-primary-500 focus:ring-1 focus:ring-primary-500 disabled:bg-surface-50 disabled:text-surface-800 disabled:opacity-100 transition-colors shadow-sm resize-none"
          [ngClass]="{'border-red-300 focus:border-red-500 focus:ring-red-500': error}"
        ></textarea>

        <!-- Select -->
        <select *ngSwitchCase="'select'"
          [disabled]="isDisabled"
          [(ngModel)]="value"
          (blur)="onTouched()"
          class="w-full rounded-lg border-surface-200 bg-white px-4 py-2.5 text-sm text-surface-800 focus:border-primary-500 focus:ring-1 focus:ring-primary-500 disabled:bg-surface-50 disabled:text-surface-800 disabled:opacity-100 transition-colors shadow-sm appearance-none"
          [ngClass]="{'border-red-300 focus:border-red-500 focus:ring-red-500': error}"
        >
          <option value="" disabled selected>{{placeholder || 'Select ' + label}}</option>
          <option *ngFor="let opt of options" [value]="opt.value">{{opt.label}}</option>
        </select>

        <!-- Default Input -->
        <input *ngSwitchDefault
          [type]="type"
          [placeholder]="placeholder"
          [disabled]="isDisabled"
          [(ngModel)]="value"
          (blur)="onTouched()"
          (input)="input.emit($event)"
          [attr.inputmode]="inputmode"
          [attr.maxlength]="maxlength"
          class="w-full rounded-lg border-surface-200 bg-white text-surface-800 placeholder:text-surface-400 focus:border-primary-500 focus:ring-1 focus:ring-primary-500 disabled:bg-surface-50 disabled:text-surface-800 disabled:opacity-100 transition-colors shadow-sm"
          [ngClass]="{
            'border-red-300 focus:border-red-500 focus:ring-red-500': error,
            'px-3 py-1.5 text-xs font-medium': size === 'sm',
            'px-4 py-2.5 text-sm': size === 'md'
          }"
        />

        <!-- Select Arrow -->
        <div *ngIf="type === 'select'" class="absolute inset-y-0 right-0 flex items-center pr-3 pointer-events-none text-surface-400">
          <svg class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 9l-7 7-7-7" /></svg>
        </div>

        <div *ngIf="error && type !== 'textarea'" class="absolute inset-y-0 right-0 flex items-center pr-3 pointer-events-none" [class.mr-6]="type === 'select'">
          <svg class="h-5 w-5 text-red-500" viewBox="0 0 20 20" fill="currentColor">
            <path fill-rule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clip-rule="evenodd" />
          </svg>
        </div>
      </div>
      <p *ngIf="error" class="mt-1 text-sm text-red-600">{{error}}</p>
      <p *ngIf="hint && !error" class="mt-1 text-sm text-surface-500">{{hint}}</p>
    </div>
  `
})
export class InputComponent implements ControlValueAccessor {
  @Input() label?: string;
  @Input() type = 'text';
  @Input() placeholder = '';
  @Input() required = false;
  @Input() error?: string;
  @Input() hint?: string;
  @Input() noMargin = false;
  @Input() inputmode?: string;
  @Input() maxlength?: string | number;
  @Input() size: 'sm' | 'md' | 'lg' = 'md';
  @Input() options: { label: string, value: any }[] = [];
  @Output() input = new EventEmitter<any>();

  private _value: any = '';
  isDisabled = false;

  get value(): any {
    return this._value;
  }

  set value(val: any) {
    if (val !== this._value) {
      this._value = val;
      this.onChange(val);
      this.onTouched();
    }
  }

  onChange = (_: any) => { };
  onTouched = () => { };

  writeValue(value: any): void {
    this._value = value !== undefined && value !== null ? value : '';
  }

  registerOnChange(fn: any): void {
    this.onChange = fn;
  }

  registerOnTouched(fn: any): void {
    this.onTouched = fn;
  }

  setDisabledState(isDisabled: boolean): void {
    this.isDisabled = isDisabled;
  }
}


