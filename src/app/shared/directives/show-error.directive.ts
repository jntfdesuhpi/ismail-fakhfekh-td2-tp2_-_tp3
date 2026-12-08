import { Directive, HostBinding, inject } from '@angular/core';
import { NgControl } from '@angular/forms';

@Directive({
  selector: '[appShowError]',
  standalone: true,
})
export class ShowErrorDirective {
  private readonly ngControl = inject(NgControl, { optional: true, self: true });

  @HostBinding('class.border-red-500')
  get invalidAndTouched(): boolean {
    const control = this.ngControl?.control;
    return !!control && control.invalid && (control.touched || control.dirty);
  }

  @HostBinding('class.border-emerald-500')
  get validAndTouched(): boolean {
    const control = this.ngControl?.control;
    return !!control && control.valid && (control.touched || control.dirty);
  }

  @HostBinding('attr.aria-invalid')
  get ariaInvalid(): string | null {
    return this.invalidAndTouched ? 'true' : null;
  }
}
